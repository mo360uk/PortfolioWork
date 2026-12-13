// Real-Time 3D Patio Walkthrough, Sun-Shade Study & Full-Layout GLB Exporter
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { BASE_MODEL_DIMS, SURFACES } from './catalog.js';

export class Viewer3D {
  constructor(container, getState, callbacks) {
    this.container = container;
    this.getState = getState;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f1218);

    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    this.camera.position.set(5.6, 4.8, 6.2);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.04;
    this.controls.minDistance = 1.5;
    this.controls.maxDistance = 24;

    this.loader = new GLTFLoader();
    this.modelCache = new Map();
    this.furnitureGroup = new THREE.Group();
    this.furnitureGroup.name = 'Mo360_Garden_Layout';
    this.scene.add(this.furnitureGroup);

    this.patioGroup = new THREE.Group();
    this.scene.add(this.patioGroup);

    this.selectionBox = null;
    this.showDimensions = true;
    this.sunHour = 13.5;

    this._setupLights();
    this._bindPick();
    this.resize();
    this._animate();
  }

  _setupLights() {
    this.hemi = new THREE.HemisphereLight(0xdce8ff, 0x2d332a, 0.85);
    this.scene.add(this.hemi);

    this.sun = new THREE.DirectionalLight(0xfff4e0, 2.2);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.camera.near = 0.5;
    this.sun.shadow.camera.far = 35;
    const d = 9;
    this.sun.shadow.camera.left = -d;
    this.sun.shadow.camera.right = d;
    this.sun.shadow.camera.top = d;
    this.sun.shadow.camera.bottom = -d;
    this.sun.shadow.bias = -0.0005;
    this.scene.add(this.sun);

    this.setSunHour(this.sunHour);
  }

  setSunHour(hour) {
    this.sunHour = hour;
    // Map UK daylight 08:00 (East) -> 13:00 (South High) -> 21:00 (West Dusk)
    const t = Math.max(0, Math.min(1, (hour - 8) / 13));
    const azimuth = -Math.PI * 0.45 + t * Math.PI * 0.9;
    const elevation = Math.max(0.08, Math.sin(t * Math.PI) * 1.05);
    const radius = 14;

    this.sun.position.set(
      Math.sin(azimuth) * Math.cos(elevation) * radius,
      Math.sin(elevation) * radius,
      Math.cos(azimuth) * Math.cos(elevation) * radius
    );

    // Warm golden hour / dusk transition
    if (hour < 9.5 || hour > 18.0) {
      this.sun.color.setHex(0xffa45b);
      this.sun.intensity = hour > 19.8 ? 0.55 : 1.45;
      this.hemi.intensity = hour > 19.8 ? 0.35 : 0.65;
      this.scene.background.setHex(hour > 19.8 ? 0x090b12 : 0x161722);
    } else {
      this.sun.color.setHex(0xfff6e8);
      this.sun.intensity = 2.3;
      this.hemi.intensity = 0.9;
      this.scene.background.setHex(0x131720);
    }
  }

  setShowDimensions(flag) {
    this.showDimensions = flag;
    if (this.selectionBox) this.selectionBox.visible = flag;
  }

  _buildPatio(state) {
    while (this.patioGroup.children.length) {
      this.patioGroup.remove(this.patioGroup.children[0]);
    }
    const surf = SURFACES[state.surface] || SURFACES.yorkstone;
    const pw = state.patioWidth;
    const pd = state.patioDepth;

    // Surrounding garden lawn base
    const surround = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 40),
      new THREE.MeshStandardMaterial({ color: 0x182319, roughness: 0.96 })
    );
    surround.rotation.x = -Math.PI / 2;
    surround.position.y = -0.025;
    surround.receiveShadow = true;
    this.patioGroup.add(surround);

    // Exact metric patio slab
    const patioGeo = new THREE.BoxGeometry(pw, 0.05, pd);
    const patioMat = new THREE.MeshStandardMaterial({ color: surf.color3d, roughness: surf.roughness });
    const patio = new THREE.Mesh(patioGeo, patioMat);
    patio.position.y = -0.025;
    patio.receiveShadow = true;
    this.patioGroup.add(patio);

    // Subtle metric gridlines on top of patio
    const grid = new THREE.GridHelper(Math.max(pw, pd), Math.round(Math.max(pw, pd) * 2), 0xc87d28, 0x3a404d);
    grid.scale.set(pw / Math.max(pw, pd), 1, pd / Math.max(pw, pd));
    grid.position.y = 0.002;
    grid.material.opacity = 0.28;
    grid.material.transparent = true;
    this.patioGroup.add(grid);

    // Low architectural UK house back-wall strip on north edge (-pd/2)
    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(pw + 0.4, 0.35, 0.14),
      new THREE.MeshStandardMaterial({ color: 0x2a2d36, roughness: 0.85 })
    );
    wall.position.set(0, 0.175, -pd / 2 - 0.07);
    wall.castShadow = true;
    wall.receiveShadow = true;
    this.patioGroup.add(wall);
  }

  async _loadGlbTemplate(url) {
    if (this.modelCache.has(url)) {
      return this.modelCache.get(url).clone(true);
    }
    const gltf = await this.loader.loadAsync(url);
    gltf.scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    this.modelCache.set(url, gltf.scene);
    return gltf.scene.clone(true);
  }

  async syncFromState() {
    const state = this.getState();
    this._buildPatio(state);

    // Clear existing furniture meshes
    while (this.furnitureGroup.children.length) {
      this.furnitureGroup.remove(this.furnitureGroup.children[0]);
    }
    if (this.selectionBox) {
      this.scene.remove(this.selectionBox);
      this.selectionBox = null;
    }

    for (const item of state.items) {
      const prod = state.catalogMap.get(item.catalogId);
      if (!prod) continue;
      try {
        const meshGroup = await this._loadGlbTemplate(prod.glb);
        const base = BASE_MODEL_DIMS[prod.glb] || { w: prod.width, d: prod.depth, h: prod.height };
        // Scale template precisely to exact retailer SKU real-world metres
        meshGroup.scale.set(
          prod.width / base.w,
          prod.height / base.h,
          prod.depth / base.d
        );
        meshGroup.position.set(item.x, 0, item.z);
        meshGroup.rotation.y = -(item.rotDeg * Math.PI) / 180;
        meshGroup.userData = { uid: item.uid, catalogId: item.catalogId };
        this.furnitureGroup.add(meshGroup);

        if (item.uid === state.selectedUid) {
          this.selectionBox = new THREE.BoxHelper(meshGroup, 0xe0963d);
          this.selectionBox.visible = this.showDimensions;
          this.scene.add(this.selectionBox);
        }
      } catch (err) {
        console.warn('3D model load failed:', prod.glb, err);
      }
    }
  }

  _bindPick() {
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = null;

    this.renderer.domElement.addEventListener('pointerdown', (e) => {
      downPos = { x: e.clientX, y: e.clientY };
    });

    this.renderer.domElement.addEventListener('pointerup', (e) => {
      if (!downPos) return;
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      downPos = null;
      if (dist > 6) return;

      const rect = this.renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, this.camera);
      const hits = raycaster.intersectObjects(this.furnitureGroup.children, true);
      if (hits.length > 0) {
        let obj = hits[0].object;
        while (obj && !obj.userData?.uid) obj = obj.parent;
        if (obj?.userData?.uid) {
          this.callbacks.onSelect(obj.userData.uid);
        }
      }
    });
  }

  exportFullLayoutGlb() {
    return new Promise((resolve, reject) => {
      const exporter = new GLTFExporter();
      exporter.parse(
        this.furnitureGroup,
        (result) => {
          const blob = new Blob([result], { type: 'model/gltf-binary' });
          resolve(blob);
        },
        (err) => reject(err),
        { binary: true }
      );
    });
  }

  resize() {
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(200, rect.width);
    const h = Math.max(200, rect.height);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
