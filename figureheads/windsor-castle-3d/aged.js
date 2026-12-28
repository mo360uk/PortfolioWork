/**
 * HMS Windsor Castle (1858) — Runtime Material Aging & Close-Up Detail (Three.js r170)
 *
 * ES module, no build step. Patches MeshStandardMaterial / MeshPhysicalMaterial
 * under a loaded glTF root once each via onBeforeCompile + customProgramCacheKey.
 *
 * Features:
 *   - Dominant-axis planar detail overlay (~1 tile / 1.5 ft, fades out ~25 ft)
 *     adding view-space normal perturbation and micro-albedo detail (no vNormalMapUv).
 *   - Two-octave world-space grime overlay (~1 tile / 14 ft and 5 ft) varying
 *     brightness up to +/-14% and roughness up to +/-0.15 to break tile repetition.
 *   - Faint vertical downward streaks (B channel of grime.jpg) on vertical surfaces
 *     only; slightly stronger below outer hull gun ports.
 *   - Per-instance brightness & hue shift up to +/-8% for InstancedMesh copies
 *     (gun carriages, tables) using instanceMatrix translation as seed.
 *   - Survives material.clone() (for cutaway) and exports keepAged(from, to) with
 *     shared uniforms stored in a WeakMap (never corrupting material.userData JSON).
 *   - Exactly 3 extra texture reads per fragment (detail, grime octave 1, grime octave 2).
 */

const FT = 0.0075;
const DETAIL_FREQ = (1.0 / (1.5 * FT)).toFixed(4); // ~1 tile per 1.5 ft
const GRIME1_FREQ = (1.0 / (14.0 * FT)).toFixed(4); // ~1 tile per 14 ft
const GRIME2_FREQ = (1.0 / (5.0 * FT)).toFixed(4); // ~1 tile per 5 ft
const FADE_START = (10.0 * FT).toFixed(4); // full detail inside 10 ft
const FADE_END = (26.0 * FT).toFixed(4); // faded out beyond ~25 ft

// WeakMap keeps shared uniforms & hooks off material.userData so Material.copy()'s
// JSON.parse(JSON.stringify(userData)) never crashes on Textures or functions.
const AGED_STATE = new WeakMap();
const TEX_CACHE = new Map();

// Excluded materials (never patched under any circumstances)
const EXCLUDE_RE = /^(tripo_material|glass|lantern_glow|Mat_AgedGilt\b)/i;

// Inside material rules (name patterns -> detail texture & strengths)
const INSIDE_RULES = [
  { re: /^limewash_/i, detail: 'paint', dAlb: 0.055, dNrm: 0.38, gBright: 0.12, gRough: 0.12, streak: 0.05, outerHull: 0.0 },
  { re: /^scrubbed_deck/i, detail: 'wood', dAlb: 0.075, dNrm: 0.48, gBright: 0.13, gRough: 0.14, streak: 0.0, outerHull: 0.0 },
  { re: /^oak_dark/i, detail: 'wood', dAlb: 0.085, dNrm: 0.55, gBright: 0.14, gRough: 0.15, streak: 0.07, outerHull: 0.0 },
  { re: /^oak_carriage\b/i, detail: 'wood', dAlb: 0.07, dNrm: 0.44, gBright: 0.11, gRough: 0.12, streak: 0.04, outerHull: 0.0 },
  { re: /^iron_/i, detail: 'iron', dAlb: 0.065, dNrm: 0.46, gBright: 0.11, gRough: 0.14, streak: 0.05, outerHull: 0.0 },
  { re: /^canvas\b/i, detail: 'paint', dAlb: 0.04, dNrm: 0.16, gBright: 0.11, gRough: 0.10, streak: 0.03, outerHull: 0.0 },
  { re: /^copper/i, detail: 'iron', dAlb: 0.05, dNrm: 0.30, gBright: 0.12, gRough: 0.14, streak: 0.05, outerHull: 0.0 },
  { re: /^red_oxide\b/i, detail: 'iron', dAlb: 0.065, dNrm: 0.42, gBright: 0.12, gRough: 0.13, streak: 0.05, outerHull: 0.0 },
];

// Outside material rules
const OUTSIDE_RULES = [
  { re: /^Mat_DarkOak(?:\.\d+)?$/i, detail: 'wood', dAlb: 0.08, dNrm: 0.52, gBright: 0.14, gRough: 0.15, streak: 0.15, outerHull: 1.0 },
  { re: /^Mat_WhiteStrake(?:\.\d+)?$/i, detail: 'paint', dAlb: 0.065, dNrm: 0.40, gBright: 0.13, gRough: 0.14, streak: 0.16, outerHull: 1.0 },
  { re: /^Mat_CopperBottom(?:\.\d+)?$/i, detail: 'iron', dAlb: 0.07, dNrm: 0.38, gBright: 0.14, gRough: 0.15, streak: 0.09, outerHull: 0.0 },
  { re: /^Mat_Timber(?:\.\d+)?$/i, detail: 'wood', dAlb: 0.075, dNrm: 0.48, gBright: 0.13, gRough: 0.14, streak: 0.05, outerHull: 0.0 },
  { re: /^Mat_CastIron(?:\.\d+)?$/i, detail: 'iron', dAlb: 0.065, dNrm: 0.46, gBright: 0.11, gRough: 0.14, streak: 0.06, outerHull: 0.0 },
  { re: /^Mat_CreamTrim(?:\.\d+)?$/i, detail: 'paint', dAlb: 0.06, dNrm: 0.38, gBright: 0.12, gRough: 0.12, streak: 0.10, outerHull: 1.0 },
  { re: /^Mat_WoodSpar(?:\.\d+)?$/i, detail: 'wood', dAlb: 0.07, dNrm: 0.45, gBright: 0.12, gRough: 0.13, streak: 0.04, outerHull: 0.0 },
  { re: /^Mat_HullPhoto_/i, detail: 'paint', dAlb: 0.05, dNrm: 0.32, gBright: 0.10, gRough: 0.12, streak: 0.14, outerHull: 1.0 },
];

function matchRule(name, inside) {
  if (!name || EXCLUDE_RE.test(name) || /glass/i.test(name)) return null;
  const table = inside ? INSIDE_RULES : OUTSIDE_RULES;
  for (const rule of table) {
    if (rule.re.test(name)) return rule;
  }
  return null;
}

function makeNeutralTexture(THREE, r, g, b) {
  const data = new Uint8Array([r, g, b, 255]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function loadOverlayTexture(THREE, url, fallbackRGB) {
  if (TEX_CACHE.has(url)) return TEX_CACHE.get(url);
  const loader = new THREE.TextureLoader();
  const promise = loader
    .loadAsync(url)
    .then(tex => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.colorSpace = THREE.NoColorSpace;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      return tex;
    })
    .catch(() => makeNeutralTexture(THREE, fallbackRGB[0], fallbackRGB[1], fallbackRGB[2]));
  TEX_CACHE.set(url, promise);
  return promise;
}

function normalizeBasePath(basePath) {
  if (!basePath) return 'tex/';
  return basePath.endsWith('/') ? basePath : `${basePath}/`;
}

// ---------------------------------------------------------------------------
// WEBGL2 / THREE.JS r170 SHADER PATCHING
// ---------------------------------------------------------------------------
const VERT_COMMON_ADD = /* glsl */ `
varying vec3 vAgedWorldPos;
varying vec3 vAgedWorldNormal;
varying float vAgedCamDist;
varying float vAgedInstSeed;
`;

const VERT_PROJECT_ADD = /* glsl */ `
vec4 agedLocalPos = vec4( transformed, 1.0 );
#ifndef FLAT_SHADED
  vec3 agedLocalNrm = objectNormal;
#else
  vec3 agedLocalNrm = vec3( 0.0, 1.0, 0.0 );
#endif
float agedInstSeed = -1.0;
#ifdef USE_INSTANCING
  agedLocalPos = instanceMatrix * agedLocalPos;
  agedLocalNrm = mat3( instanceMatrix ) * agedLocalNrm;
  vec3 agedInstT = instanceMatrix[ 3 ].xyz;
  agedInstSeed = fract( sin( dot( agedInstT, vec3( 127.1, 311.7, 74.7 ) ) ) * 43758.5453 );
#endif
vec4 agedWorldPos4 = modelMatrix * agedLocalPos;
vAgedWorldPos = agedWorldPos4.xyz;
vec3 agedWN = mat3( modelMatrix ) * agedLocalNrm;
vAgedWorldNormal = normalize( length( agedWN ) > 1e-5 ? agedWN : vec3( 0.0, 1.0, 0.0 ) );
vAgedCamDist = length( mvPosition.xyz );
vAgedInstSeed = agedInstSeed;
`;

const FRAG_COMMON_ADD = /* glsl */ `
uniform sampler2D uAgedDetailMap;
uniform sampler2D uAgedGrimeMap;
uniform float uAgedDetailAlbedo;
uniform float uAgedDetailNormal;
uniform float uAgedGrimeBright;
uniform float uAgedGrimeRough;
uniform float uAgedStreakStr;
uniform float uAgedOuterHull;
varying vec3 vAgedWorldPos;
varying vec3 vAgedWorldNormal;
varying float vAgedCamDist;
varying float vAgedInstSeed;
`;

const FRAG_MAP_ADD = /* glsl */ `
vec3 agedWn = normalize( vAgedWorldNormal );
vec3 agedAn = abs( agedWn );
vec2 agedPlanarUv;
vec3 agedTw;
vec3 agedBw;
if ( agedAn.y >= agedAn.x && agedAn.y >= agedAn.z ) {
  // Horizontal surface (deck, ceiling, table top): grain along ship length Z
  agedPlanarUv = vec2( vAgedWorldPos.z, vAgedWorldPos.x );
  agedTw = vec3( 0.0, 0.0, 1.0 );
  agedBw = vec3( 1.0, 0.0, 0.0 );
} else if ( agedAn.x >= agedAn.z ) {
  // Hull side / longitudinal bulkhead: u along Z, v vertical up Y (streaks run down)
  agedPlanarUv = vec2( vAgedWorldPos.z, vAgedWorldPos.y );
  agedTw = vec3( 0.0, 0.0, 1.0 );
  agedBw = vec3( 0.0, 1.0, 0.0 );
} else {
  // Transverse bulkhead / bow / stern: u along X, v vertical up Y
  agedPlanarUv = vec2( vAgedWorldPos.x, vAgedWorldPos.y );
  agedTw = vec3( 1.0, 0.0, 0.0 );
  agedBw = vec3( 0.0, 1.0, 0.0 );
}

// Exactly 3 extra texture reads per pixel: detail + grime octave 1 (14 ft) + grime octave 2 (5 ft)
vec3 agedDetail = texture2D( uAgedDetailMap, agedPlanarUv * ${DETAIL_FREQ} ).rgb;
vec3 agedGrime1 = texture2D( uAgedGrimeMap, agedPlanarUv * ${GRIME1_FREQ} ).rgb;
vec3 agedGrime2 = texture2D( uAgedGrimeMap, agedPlanarUv * ${GRIME2_FREQ} + vec2( 0.37, 0.71 ) ).rgb;

float agedDetailFade = 1.0 - smoothstep( ${FADE_START}, ${FADE_END}, vAgedCamDist );

// Micro-albedo sharpness fading cleanly at distance
float agedMicro = ( agedDetail.b - 0.5 ) * 2.0 * uAgedDetailAlbedo * agedDetailFade;

// Large 14 ft + 5 ft grime brightness variation (up to +/-14%)
float agedGVar = ( agedGrime1.r - 0.5 ) * 0.65 + ( agedGrime2.r - 0.5 ) * 0.25 + ( agedGrime2.g - 0.5 ) * 0.10;
float agedBrightMul = clamp( 1.0 + agedGVar * 2.0 * uAgedGrimeBright + agedMicro, 0.78, 1.20 );

// Downward streaks on vertical surfaces only (B channel; outer hull below ports)
float agedVert = 1.0 - smoothstep( 0.35, 0.75, agedAn.y );
float agedPortBand = 1.0;
if ( uAgedOuterHull > 0.5 ) {
  float belowPorts = 1.0 - smoothstep( 0.085, 0.135, vAgedWorldPos.y );
  float aboveKeel = smoothstep( -0.16, -0.05, vAgedWorldPos.y );
  float portSpan = 1.0 - smoothstep( 0.64, 0.76, abs( vAgedWorldPos.z ) );
  agedPortBand = belowPorts * aboveKeel * portSpan;
}
float agedStreak = clamp( agedGrime1.b * 0.75 + agedGrime2.b * 0.25, 0.0, 1.0 ) * agedVert * agedPortBand * uAgedStreakStr;

diffuseColor.rgb *= agedBrightMul * ( 1.0 - agedStreak );

// Per-copy brightness and subtle warm/cool hue variation (up to +/-8%) for InstancedMesh copies
// (vAgedInstSeed is >= 0.0 only when vertex shader compiled with #ifdef USE_INSTANCING)
if ( vAgedInstSeed >= 0.0 ) {
  float agedInstB = ( vAgedInstSeed - 0.5 ) * 0.16;
  float agedInstH = ( fract( vAgedInstSeed * 17.31 + 0.19 ) - 0.5 ) * 0.12;
  diffuseColor.rgb *= vec3(
    1.0 + agedInstB + agedInstH * 0.55,
    1.0 + agedInstB,
    1.0 + agedInstB - agedInstH * 0.65
  );
}
`;

const FRAG_ROUGHNESS_ADD = /* glsl */ `
float agedRVar = ( agedGrime1.r - 0.5 ) * 0.60 + ( agedGrime2.g - 0.5 ) * 0.40;
float agedRMicro = ( agedDetail.b - 0.5 ) * 0.06 * agedDetailFade;
roughnessFactor = clamp( roughnessFactor - agedRVar * 2.0 * uAgedGrimeRough - agedRMicro + agedStreak * 0.08, 0.08, 0.98 );
`;

const FRAG_NORMAL_ADD = /* glsl */ `
if ( agedDetailFade > 0.001 && uAgedDetailNormal > 0.001 ) {
  vec3 agedTv = mat3( viewMatrix ) * agedTw;
  vec3 agedBv = mat3( viewMatrix ) * agedBw;
  agedTv = agedTv - normal * dot( normal, agedTv );
  agedBv = agedBv - normal * dot( normal, agedBv );
  float agedTlen = length( agedTv );
  float agedBlen = length( agedBv );
  if ( agedTlen > 1e-4 && agedBlen > 1e-4 ) {
    agedTv /= agedTlen;
    agedBv /= agedBlen;
    vec2 agedDn = ( agedDetail.rg * 2.0 - 1.0 ) * ( uAgedDetailNormal * agedDetailFade );
    normal = normalize( normal + agedTv * agedDn.x + agedBv * agedDn.y );
  }
}
`;

function buildOnBeforeCompile(uniforms) {
  return function agedOnBeforeCompile(shader) {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERT_COMMON_ADD}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n${VERT_PROJECT_ADD}`);

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${FRAG_COMMON_ADD}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n${FRAG_MAP_ADD}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${FRAG_ROUGHNESS_ADD}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${FRAG_NORMAL_ADD}`);
  };
}

function applyAgedState(mat, state) {
  if (!mat || !state) return mat;
  mat.onBeforeCompile = state.onBeforeCompile;
  mat.customProgramCacheKey = state.customProgramCacheKey;
  AGED_STATE.set(mat, state);

  // Override clone on this material instance so standard m.clone() (e.g. cutaway) keeps aging & shared uniforms
  const protoClone = Object.getPrototypeOf(mat).clone;
  mat.clone = function cloneKeepingAged() {
    const copy = protoClone.call(this);
    return keepAged(this, copy);
  };

  mat.needsUpdate = true;
  return mat;
}

/**
 * Copy aging shader hooks and shared uniforms from a patched material to its clone.
 */
export function keepAged(from, to) {
  const state = AGED_STATE.get(from);
  if (!state || !to) return to;
  return applyAgedState(to, state);
}

/**
 * Patch all eligible MeshStandard/MeshPhysical materials under `root` once each.
 * @param {THREE.Object3D} root
 * @param {typeof import('three')} THREE
 * @param {{ inside?: boolean, basePath?: string }} [opts]
 */
export async function ageMaterials(root, THREE, opts = {}) {
  const { inside = false, basePath = 'tex/' } = opts || {};
  const dir = normalizeBasePath(basePath);

  const [woodDetail, paintDetail, ironDetail, grimeMap] = await Promise.all([
    loadOverlayTexture(THREE, `${dir}wood_detail.jpg`, [128, 128, 128]),
    loadOverlayTexture(THREE, `${dir}paint_detail.jpg`, [128, 128, 128]),
    loadOverlayTexture(THREE, `${dir}iron_detail.jpg`, [128, 128, 128]),
    loadOverlayTexture(THREE, `${dir}grime.jpg`, [128, 128, 0]),
  ]);

  const detailByKey = {
    wood: woodDetail,
    paint: paintDetail,
    iron: ironDetail,
  };

  const seen = new Set();
  const patched = [];
  let skipped = 0;

  if (!root || typeof root.traverse !== 'function') {
    return { patchedCount: 0, skippedCount: 0, materials: [] };
  }

  root.traverse(obj => {
    if (!obj.isMesh || !obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of mats) {
      if (!mat || seen.has(mat)) continue;
      seen.add(mat);

      if (AGED_STATE.has(mat)) continue;
      if (!mat.isMeshStandardMaterial && !mat.isMeshPhysicalMaterial) {
        skipped++;
        continue;
      }

      const rule = matchRule(mat.name, inside);
      if (!rule) {
        skipped++;
        continue;
      }

      const uniforms = {
        uAgedDetailMap: { value: detailByKey[rule.detail] },
        uAgedGrimeMap: { value: grimeMap },
        uAgedDetailAlbedo: { value: rule.dAlb },
        uAgedDetailNormal: { value: rule.dNrm },
        uAgedGrimeBright: { value: rule.gBright },
        uAgedGrimeRough: { value: rule.gRough },
        uAgedStreakStr: { value: rule.streak },
        uAgedOuterHull: { value: rule.outerHull },
      };

      const cacheKey = `aged_r170_v1_${rule.detail}_${inside ? 'in' : 'out'}`;
      const state = {
        uniforms,
        onBeforeCompile: buildOnBeforeCompile(uniforms),
        customProgramCacheKey: () => cacheKey,
      };

      applyAgedState(mat, state);
      patched.push(mat.name);
    }
  });

  return { patchedCount: patched.length, skippedCount: skipped, materials: patched };
}
