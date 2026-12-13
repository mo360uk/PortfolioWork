// 2D Metric Patio & Garden Footprint Planner (HTML5 Canvas)
import { SURFACES, OVERHEAD_SHAPES } from './catalog.js';
const isOverhead = (p) => !!p && OVERHEAD_SHAPES.has(p.shape);

export class Planner2D {
  constructor(canvas, getState, callbacks) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.getState = getState;
    this.callbacks = callbacks;

    this.draggingUid = null;
    this.dragOffset = { x: 0, z: 0 };
    this.scalePxPerM = 80;
    this.originX = 0;
    this.originY = 0;

    this._bindEvents();
    this.resize();
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(300, Math.floor(rect.width * dpr));
    this.canvas.height = Math.max(300, Math.floor(rect.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.viewW = rect.width;
    this.viewH = rect.height;
    this.render();
  }

  _computeTransform(state) {
    const padX = 72;
    const padY = 86;
    const availW = Math.max(180, this.viewW - padX * 2);
    const availH = Math.max(180, this.viewH - padY * 2);
    this.scalePxPerM = Math.min(availW / state.patioWidth, availH / state.patioDepth, 130);
    this.originX = this.viewW / 2;
    this.originY = this.viewH / 2 + 12;
  }

  worldToScreen(wx, wz) {
    return {
      x: this.originX + wx * this.scalePxPerM,
      y: this.originY + wz * this.scalePxPerM
    };
  }

  screenToWorld(sx, sy) {
    return {
      x: (sx - this.originX) / this.scalePxPerM,
      z: (sy - this.originY) / this.scalePxPerM
    };
  }

  _getItemBounds(item, prod) {
    const rad = (item.rotDeg * Math.PI) / 180;
    const cos = Math.abs(Math.cos(rad));
    const sin = Math.abs(Math.sin(rad));
    const halfW = (prod.width * cos + prod.depth * sin) / 2;
    const halfD = (prod.width * sin + prod.depth * cos) / 2;
    return {
      minX: item.x - halfW,
      maxX: item.x + halfW,
      minZ: item.z - halfD,
      maxZ: item.z + halfD,
      halfW,
      halfD
    };
  }

  computeIssues(state) {
    const halfPW = state.patioWidth / 2;
    const halfPD = state.patioDepth / 2;
    const byUid = {};
    const list = [];

    for (const item of state.items) {
      const prod = state.catalogMap.get(item.catalogId);
      if (!prod) continue;
      const b = this._getItemBounds(item, prod);
      const flags = [];

      // Out of patio boundary check (with 2cm tolerance)
      if (b.minX < -halfPW - 0.02 || b.maxX > halfPW + 0.02 || b.minZ < -halfPD - 0.02 || b.maxZ > halfPD + 0.02) {
        flags.push('boundary');
        list.push(`${prod.name} extends past patio boundary`);
      }

      // Back-door swing zone check (1.6m wide x 0.85m deep at top centre of patio)
      if (state.showDoorSwing && !isOverhead(prod)) {
        const doorMinX = -0.8;
        const doorMaxX = 0.8;
        const doorMinZ = -halfPD;
        const doorMaxZ = -halfPD + 0.85;
        const hitsDoor = b.minX < doorMaxX - 0.03 && b.maxX > doorMinX + 0.03 &&
                         b.minZ < doorMaxZ - 0.03 && b.maxZ > doorMinZ + 0.03;
        if (hitsDoor) {
          flags.push('door');
          list.push(`${prod.name} blocks back-door swing zone`);
        }
      }

      byUid[item.uid] = { bounds: b, flags, prod };
    }

    // Item-to-item overlap check (pergolas are overhead structures so furniture can sit underneath!)
    for (let i = 0; i < state.items.length; i++) {
      for (let j = i + 1; j < state.items.length; j++) {
        const a = state.items[i];
        const bItem = state.items[j];
        const infoA = byUid[a.uid];
        const infoB = byUid[bItem.uid];
        if (!infoA || !infoB) continue;
        if (isOverhead(infoA.prod) || isOverhead(infoB.prod)) continue;

        const overlap =
          infoA.bounds.minX < infoB.bounds.maxX - 0.05 &&
          infoA.bounds.maxX > infoB.bounds.minX + 0.05 &&
          infoA.bounds.minZ < infoB.bounds.maxZ - 0.05 &&
          infoA.bounds.maxZ > infoB.bounds.minZ + 0.05;

        if (overlap) {
          infoA.flags.push('overlap');
          infoB.flags.push('overlap');
          list.push(`Overlap: ${infoA.prod.name} & ${infoB.prod.name}`);
        }
      }
    }

    return { byUid, list };
  }

  _hitTest(sx, sy) {
    const state = this.getState();
    const wpt = this.screenToWorld(sx, sy);
    // Test top-most non-pergola items first, then pergolas last so sofas under pergolas are easy to grab
    const ordered = [
      ...state.items.filter(it => !isOverhead(state.catalogMap.get(it.catalogId))).reverse(),
      ...state.items.filter(it => isOverhead(state.catalogMap.get(it.catalogId))).reverse()
    ];

    for (const item of ordered) {
      const prod = state.catalogMap.get(item.catalogId);
      if (!prod) continue;
      const dx = wpt.x - item.x;
      const dz = wpt.z - item.z;
      const rad = -(item.rotDeg * Math.PI) / 180;
      const lx = dx * Math.cos(rad) - dz * Math.sin(rad);
      const lz = dx * Math.sin(rad) + dz * Math.cos(rad);
      if (Math.abs(lx) <= prod.width / 2 && Math.abs(lz) <= prod.depth / 2) {
        return item;
      }
    }
    return null;
  }

  _getPointerPos(e) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  _bindEvents() {
    this.canvas.addEventListener('pointerdown', (e) => {
      const pos = this._getPointerPos(e);
      const hit = this._hitTest(pos.x, pos.y);
      if (hit) {
        this.canvas.setPointerCapture(e.pointerId);
        this.draggingUid = hit.uid;
        const wpt = this.screenToWorld(pos.x, pos.y);
        this.dragOffset = { x: hit.x - wpt.x, z: hit.z - wpt.z };
        this.callbacks.onSelect(hit.uid);
        this.canvas.style.cursor = 'grabbing';
      } else {
        this.callbacks.onSelect(null);
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      const pos = this._getPointerPos(e);
      if (this.draggingUid) {
        const wpt = this.screenToWorld(pos.x, pos.y);
        const nx = Math.round((wpt.x + this.dragOffset.x) * 10) / 10;
        const nz = Math.round((wpt.z + this.dragOffset.z) * 10) / 10;
        this.callbacks.onMove(this.draggingUid, nx, nz);
      } else {
        const hit = this._hitTest(pos.x, pos.y);
        this.canvas.style.cursor = hit ? 'grab' : 'default';
      }
    });

    const endDrag = () => {
      if (this.draggingUid) {
        this.draggingUid = null;
        this.canvas.style.cursor = 'default';
      }
    };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  }

  render() {
    const state = this.getState();
    const ctx = this.ctx;
    this._computeTransform(state);

    // Clear dark canvas
    ctx.fillStyle = '#0d0f15';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    const surface = SURFACES[state.surface] || SURFACES.yorkstone;
    const pw = state.patioWidth;
    const pd = state.patioDepth;
    const topLeft = this.worldToScreen(-pw / 2, -pd / 2);
    const pxW = pw * this.scalePxPerM;
    const pxH = pd * this.scalePxPerM;

    // Patio Fill
    ctx.fillStyle = surface.fill2d;
    ctx.fillRect(topLeft.x, topLeft.y, pxW, pxH);

    // 0.5m Metric Gridlines
    ctx.strokeStyle = surface.grid2d;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= pw + 0.001; x += 0.5) {
      const sx = topLeft.x + x * this.scalePxPerM;
      ctx.moveTo(sx, topLeft.y);
      ctx.lineTo(sx, topLeft.y + pxH);
    }
    for (let z = 0; z <= pd + 0.001; z += 0.5) {
      const sy = topLeft.y + z * this.scalePxPerM;
      ctx.moveTo(topLeft.x, sy);
      ctx.lineTo(topLeft.x + pxW, sy);
    }
    ctx.stroke();

    // Patio Border
    ctx.strokeStyle = 'rgba(200, 125, 40, 0.72)';
    ctx.lineWidth = 2;
    ctx.strokeRect(topLeft.x, topLeft.y, pxW, pxH);

    // Ruler Labels (Width & Depth)
    ctx.fillStyle = '#e5e7eb';
    ctx.font = '700 11px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`PATIO WIDTH: ${pw.toFixed(1)} m (${Math.round(pw * 100)} cm)`, this.originX, topLeft.y - 16);

    ctx.save();
    ctx.translate(topLeft.x - 18, this.originY);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(`DEPTH: ${pd.toFixed(1)} m (${Math.round(pd * 100)} cm)`, 0, 0);
    ctx.restore();

    // UK House Wall & French / Patio Back-Door Swing Zone (Top Edge)
    if (state.showDoorSwing) {
      const doorW = Math.min(1.6, pw * 0.6) * this.scalePxPerM;
      const doorDepth = 0.85 * this.scalePxPerM;
      const doorX = this.originX - doorW / 2;
      const doorY = topLeft.y;

      ctx.fillStyle = 'rgba(245, 158, 11, 0.10)';
      ctx.fillRect(doorX, doorY, doorW, doorDepth);
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(doorX, doorY, doorW, doorDepth);
      ctx.setLineDash([]);

      // Double door arcs
      ctx.beginPath();
      ctx.arc(doorX, doorY, doorW / 2, 0, Math.PI / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(doorX + doorW, doorY, doorW / 2, Math.PI / 2, Math.PI);
      ctx.stroke();

      ctx.fillStyle = '#fbbf24';
      ctx.font = '700 9px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('BACK DOOR SWING (CLEAR)', this.originX, doorY + doorDepth - 6);
    }

    // Gate Width Indicator on Left Edge
    const gatePx = (state.gateWidthCm / 100) * this.scalePxPerM;
    ctx.fillStyle = '#0d0f15';
    ctx.fillRect(topLeft.x - 3, topLeft.y + pxH - gatePx - 12, 6, gatePx);
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(topLeft.x, topLeft.y + pxH - gatePx - 12);
    ctx.lineTo(topLeft.x, topLeft.y + pxH - 12);
    ctx.stroke();

    const issues = this.computeIssues(state);

    // Draw items: non-pergola first, then pergolas semi-transparent on top so rafters frame the seating
    const drawOrder = [
      ...state.items.filter(it => !isOverhead(state.catalogMap.get(it.catalogId))),
      ...state.items.filter(it => isOverhead(state.catalogMap.get(it.catalogId)))
    ];

    for (const item of drawOrder) {
      const prod = state.catalogMap.get(item.catalogId);
      if (!prod) continue;
      const isSelected = item.uid === state.selectedUid;
      const itemFlags = issues.byUid[item.uid]?.flags || [];
      const hasError = itemFlags.length > 0;
      this._drawFurnitureItem(ctx, item, prod, isSelected, hasError);
    }

    return issues;
  }

  _drawFurnitureItem(ctx, item, prod, isSelected, hasError) {
    const pos = this.worldToScreen(item.x, item.z);
    const w = prod.width * this.scalePxPerM;
    const d = prod.depth * this.scalePxPerM;

    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate((item.rotDeg * Math.PI) / 180);

    // 60cm Walkway / Chair-pull clearance halo when selected (for non-pergola items)
    if (isSelected && !isOverhead(prod)) {
      const pad = 0.6 * this.scalePxPerM;
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.42)';
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-w / 2 - pad, -d / 2 - pad, w + pad * 2, d + pad * 2);
      ctx.setLineDash([]);
    }

    if (prod.shape === 'parasol') {
      // Overhead canopy circle with offset cantilever base
      const r = Math.min(w, d) / 2;
      ctx.fillStyle = hasError ? 'rgba(239, 68, 68, 0.14)' : 'rgba(154, 143, 128, 0.16)';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hasError ? '#ef4444' : (isSelected ? '#f59e0b' : 'rgba(200, 190, 175, 0.7)');
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = isSelected ? 2.5 : 1.4;
      ctx.stroke();
      ctx.setLineDash([]);
      const bs = 1.0 * this.scalePxPerM;
      ctx.fillStyle = prod.accent2d;
      ctx.fillRect(-r * 0.67 - bs / 2, -bs / 2, bs, bs);
    } else if (prod.shape === 'hottub-round') {
      const r = Math.min(w, d) / 2;
      ctx.fillStyle = hasError ? 'rgba(239, 68, 68, 0.45)' : prod.color2d;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hasError ? '#ef4444' : (isSelected ? '#f59e0b' : prod.accent2d);
      ctx.lineWidth = isSelected ? 2.5 : 1.4;
      ctx.stroke();
      ctx.fillStyle = 'rgba(127, 179, 196, 0.55)';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
      ctx.fill();
    } else if (prod.shape === 'pergola') {
      // Architectural overhead pergola slats
      ctx.fillStyle = hasError ? 'rgba(239, 68, 68, 0.14)' : 'rgba(200, 125, 40, 0.08)';
      ctx.fillRect(-w / 2, -d / 2, w, d);
      ctx.strokeStyle = hasError ? '#ef4444' : (isSelected ? '#f59e0b' : 'rgba(200, 125, 40, 0.72)');
      ctx.lineWidth = isSelected ? 2.5 : 1.5;
      ctx.strokeRect(-w / 2, -d / 2, w, d);
      ctx.strokeStyle = 'rgba(200, 125, 40, 0.30)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 8; i++) {
        const rx = -w / 2 + (w / 8) * i;
        ctx.beginPath();
        ctx.moveTo(rx, -d / 2);
        ctx.lineTo(rx, d / 2);
        ctx.stroke();
      }
      // 4 Corner Posts
      ctx.fillStyle = '#c87d28';
      const ps = Math.max(5, 0.14 * this.scalePxPerM);
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          ctx.fillRect(sx * (w / 2 - ps / 2) - ps / 2, sy * (d / 2 - ps / 2) - ps / 2, ps, ps);
        }
      }
    } else if (prod.shape === 'l-sofa') {
      // L-shaped corner sofa silhouette
      const wingD = d * 0.44;
      const wingW = w * 0.34;
      ctx.fillStyle = hasError ? 'rgba(239, 68, 68, 0.45)' : prod.color2d;
      ctx.beginPath();
      ctx.moveTo(-w / 2, -d / 2);
      ctx.lineTo(w / 2, -d / 2);
      ctx.lineTo(w / 2, -d / 2 + wingD);
      ctx.lineTo(-w / 2 + wingW, -d / 2 + wingD);
      ctx.lineTo(-w / 2 + wingW, d / 2);
      ctx.lineTo(-w / 2, d / 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = hasError ? '#ef4444' : (isSelected ? '#f59e0b' : prod.accent2d);
      ctx.lineWidth = isSelected ? 2.5 : 1.4;
      ctx.stroke();
    } else if (prod.shape === 'egg') {
      // Circular hanging egg chair stand
      ctx.fillStyle = hasError ? 'rgba(239, 68, 68, 0.45)' : prod.color2d;
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(w, d) / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = hasError ? '#ef4444' : (isSelected ? '#f59e0b' : prod.accent2d);
      ctx.lineWidth = isSelected ? 2.5 : 1.5;
      ctx.stroke();
      ctx.fillStyle = prod.accent2d;
      ctx.beginPath();
      ctx.arc(0, 0, Math.min(w, d) * 0.28, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Standard rectangular architectural piece (firepit, dining, bench, planter, lounger)
      ctx.fillStyle = hasError ? 'rgba(239, 68, 68, 0.45)' : prod.color2d;
      ctx.fillRect(-w / 2, -d / 2, w, d);
      ctx.strokeStyle = hasError ? '#ef4444' : (isSelected ? '#f59e0b' : prod.accent2d);
      ctx.lineWidth = isSelected ? 2.5 : 1.4;
      ctx.strokeRect(-w / 2, -d / 2, w, d);

      if (prod.shape === 'firepit') {
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(-w * 0.22, -d * 0.14, w * 0.44, d * 0.28);
      } else if (prod.shape === 'hottub') {
        ctx.fillStyle = 'rgba(127, 179, 196, 0.55)';
        ctx.fillRect(-w * 0.42, -d / 2 + w * 0.08, w * 0.84, w * 0.84);
      } else if (prod.shape === 'shed') {
        ctx.strokeStyle = prod.accent2d;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-w / 2, 0);
        ctx.lineTo(w / 2, 0);
        ctx.stroke();
      }
    }

    // Label
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 9.5px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const shortName = prod.name.split(' ').slice(0, 2).join(' ');
    const dimText = `${Math.round(prod.width * 100)}x${Math.round(prod.depth * 100)}cm`;
    const ly = isOverhead(prod) ? -d / 2 + 13 : 0;
    ctx.fillText(shortName, 0, ly - 5);
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = '400 8.5px "Space Mono", monospace';
    ctx.fillText(dimText, 0, ly + 7);

    ctx.restore();
  }
}
