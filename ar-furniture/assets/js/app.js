// Main controller for the Mo360 Immersive Studio garden FitCheck prototype
import {
  DEFAULT_LAYOUT,
  OVERHEAD_SHAPES,
  loadRetailerDatabase,
  evaluateProductFit,
  cmToFtIn
} from './catalog.js';
import { Planner2D } from './planner2d.js';
import { Viewer3D } from './viewer3d.js';

const STORAGE_KEY = 'mo360_fitcheck_state_v2';

const SHAPE_TO_ASSET = {
  'l-sofa': { glb: 'assets/models/rattan_corner_sofa.glb', usdz: 'assets/models/rattan_corner_sofa.usdz', color2d: '#8e735b', accent2d: '#ded4c5', category: 'Seating' },
  pergola: { glb: 'assets/models/timber_pergola.glb', usdz: 'assets/models/timber_pergola.usdz', color2d: '#8c5a32', accent2d: '#c87d28', category: 'Structures' },
  firepit: { glb: 'assets/models/firepit_dining_table.glb', usdz: 'assets/models/firepit_dining_table.usdz', color2d: '#3d424b', accent2d: '#f59e0b', category: 'Dining & Fire' },
  bench: { glb: 'assets/models/teak_garden_bench.glb', usdz: 'assets/models/teak_garden_bench.usdz', color2d: '#a66d3b', accent2d: '#4b5563', category: 'Benches' },
  planter: { glb: 'assets/models/planter_box_olive.glb', usdz: 'assets/models/planter_box_olive.usdz', color2d: '#356638', accent2d: '#8c5a32', category: 'Planting' },
  egg: { glb: 'assets/models/hanging_egg_chair.glb', usdz: 'assets/models/hanging_egg_chair.usdz', color2d: '#5f6368', accent2d: '#e5e0d5', category: 'Loungers & Egg Chairs' },
  dining: { glb: 'assets/models/patio_dining_set.glb', usdz: 'assets/models/patio_dining_set.usdz', color2d: '#7a5333', accent2d: '#cbd5e1', category: 'Dining & Fire' },
  lounger: { glb: 'assets/models/garden_sun_lounger.glb', usdz: 'assets/models/garden_sun_lounger.usdz', color2d: '#4b5059', accent2d: '#d8ceb8', category: 'Loungers & Egg Chairs' },
  shed: { glb: 'assets/models/apex_shed_8x6.glb', usdz: 'assets/models/apex_shed_8x6.usdz', color2d: '#6b4a30', accent2d: '#2b2b2e', category: 'Sheds' },
  hottub: { glb: 'assets/models/hot_tub_square.glb', usdz: 'assets/models/hot_tub_square.usdz', color2d: '#3a3b40', accent2d: '#7fb3c4', category: 'Hot Tubs' },
  'hottub-round': { glb: 'assets/models/hot_tub_round.glb', usdz: 'assets/models/hot_tub_round.usdz', color2d: '#4b4d52', accent2d: '#7fb3c4', category: 'Hot Tubs' },
  parasol: { glb: 'assets/models/cantilever_parasol.glb', usdz: 'assets/models/cantilever_parasol.usdz', color2d: '#9a8f80', accent2d: '#2f3237', category: 'Structures' },
  bistro: { glb: 'assets/models/bistro_set.glb', usdz: 'assets/models/bistro_set.usdz', color2d: '#4d6152', accent2d: '#c8d3ca', category: 'Dining' }
};

function linkLabel(prod) {
  if (prod.linkType === 'affiliate') return `Buy at ${prod.retailer}`;
  if (prod.linkType === 'search') return `Search similar at ${prod.retailer}`;
  return `Visit ${prod.retailer}`;
}

function priceLabel(prod) {
  const p = `£${Number(prod.priceGbp).toLocaleString('en-GB')}`;
  return prod.dataSource === 'size-template' ? `Typical ${p}` : p;
}

const state = {
  mode: '2d',
  patioWidth: DEFAULT_LAYOUT.patioWidth,
  patioDepth: DEFAULT_LAYOUT.patioDepth,
  surface: DEFAULT_LAYOUT.surface,
  gateWidthCm: DEFAULT_LAYOUT.gateWidthCm,
  showDoorSwing: DEFAULT_LAYOUT.showDoorSwing,
  onlyFits: false,
  retailerFilter: 'ALL',
  categoryFilter: 'ALL',
  searchQuery: '',
  items: structuredClone(DEFAULT_LAYOUT.items),
  selectedUid: 'item-2',
  arProductId: 'the-range-sofa-standard',
  customGlbBlobUrl: null,
  catalog: [],
  catalogMap: new Map()
};

let planner2d = null;
let viewer3d = null;

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2800);
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      patioWidth: state.patioWidth,
      patioDepth: state.patioDepth,
      surface: state.surface,
      gateWidthCm: state.gateWidthCm,
      showDoorSwing: state.showDoorSwing,
      items: state.items
    }));
  } catch (_) {}
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved.patioWidth) state.patioWidth = Number(saved.patioWidth);
    if (saved.patioDepth) state.patioDepth = Number(saved.patioDepth);
    if (saved.surface) state.surface = saved.surface;
    if (saved.gateWidthCm) state.gateWidthCm = Number(saved.gateWidthCm);
    if (typeof saved.showDoorSwing === 'boolean') state.showDoorSwing = saved.showDoorSwing;
    if (Array.isArray(saved.items) && saved.items.length > 0) state.items = saved.items;
  } catch (_) {}
}

function rebuildCatalogMap() {
  state.catalogMap = new Map(state.catalog.map(p => [p.id, p]));
}

function buildFilterControls() {
  const retailers = ['ALL', ...new Set(state.catalog.map(p => p.retailer))];
  const pillWrap = document.getElementById('retailerPills');
  pillWrap.innerHTML = '';
  for (const r of retailers) {
    const btn = document.createElement('button');
    btn.className = 'retailer-pill' + (state.retailerFilter === r ? ' active' : '');
    btn.textContent = r === 'ALL' ? 'All Shops' : r;
    btn.addEventListener('click', () => {
      state.retailerFilter = r;
      buildFilterControls();
      renderCatalog();
    });
    pillWrap.appendChild(btn);
  }

  const catSel = document.getElementById('categoryFilter');
  const prev = catSel.value || 'ALL';
  const cats = ['ALL', ...new Set(state.catalog.map(p => p.category))];
  catSel.innerHTML = cats.map(c => `<option value="${c}">${c === 'ALL' ? 'All Categories' : c}</option>`).join('');
  catSel.value = cats.includes(prev) ? prev : 'ALL';
}

function renderCatalog() {
  const listEl = document.getElementById('catalogList');
  const q = state.searchQuery.trim().toLowerCase();

  const filtered = state.catalog.filter((prod) => {
    if (state.retailerFilter !== 'ALL' && prod.retailer !== state.retailerFilter) return false;
    if (state.categoryFilter !== 'ALL' && prod.category !== state.categoryFilter) return false;
    if (q && !`${prod.name} ${prod.retailer} ${prod.category}`.toLowerCase().includes(q)) return false;
    if (state.onlyFits) {
      const fit = evaluateProductFit(prod, state.patioWidth, state.patioDepth, state.gateWidthCm);
      if (fit.status === 'fail') return false;
    }
    return true;
  });

  document.getElementById('dbCount').textContent = `${filtered.length}/${state.catalog.length}`;

  if (filtered.length === 0) {
    listEl.innerHTML = `<div style="font-size:0.78rem;color:var(--muted);padding:10px;border:1px dashed var(--border);border-radius:6px;">No furniture matches your current patio size, gate width, or search filter. Try widening your gate/patio or turning off the fit filter.</div>`;
    return;
  }

  listEl.innerHTML = '';
  for (const prod of filtered) {
    const fit = evaluateProductFit(prod, state.patioWidth, state.patioDepth, state.gateWidthCm);
    const badgeClass = fit.status === 'ok' ? 'badge-ok' : (fit.status === 'tight' ? 'badge-warn' : 'badge-err');

    const card = document.createElement('div');
    card.className = 'cat-card';
    card.innerHTML = `
      <div class="cat-head">
        <div>
          <div class="retailer-tag">${prod.retailer} | ${prod.category}</div>
          <div class="cat-name">${prod.name}</div>
        </div>
        <div class="cat-price">${priceLabel(prod)}</div>
      </div>
      <div class="cat-meta">
        <span>${Math.round(prod.width * 100)}x${Math.round(prod.depth * 100)}x${Math.round(prod.height * 100)} cm</span>
        <span>Gate: ${prod.minPassCm}cm</span>
      </div>
      <div><span class="badge ${badgeClass}">${fit.label}</span></div>
      <div class="cat-actions">
        <button class="btn btn-sm btn-primary" data-act="add">+ Add</button>
        <button class="btn btn-sm" data-act="ar">1:1 AR</button>
        <a class="btn btn-sm" href="${prod.storeUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;" title="${linkLabel(prod)}">${prod.linkType === 'search' ? 'Search' : 'Shop'}</a>
      </div>
    `;

    card.querySelector('[data-act="add"]').addEventListener('click', () => addItemToPlan(prod.id));
    card.querySelector('[data-act="ar"]').addEventListener('click', () => openProductInAr(prod.id));
    listEl.appendChild(card);
  }
}

function addItemToPlan(catalogId) {
  const uid = `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const item = { uid, catalogId, x: 0, z: 0, rotDeg: 0 };
  state.items.push(item);

  // Find the first free spot on a 0.5 m grid (no overlap, inside patio, clear of back door)
  if (planner2d) {
    const halfW = state.patioWidth / 2;
    const halfD = state.patioDepth / 2;
    let placed = false;
    for (const rot of [0, 90]) {
      item.rotDeg = rot;
      for (let z = -halfD + 0.5; z <= halfD - 0.25 && !placed; z += 0.5) {
        for (let x = -halfW + 0.5; x <= halfW - 0.25 && !placed; x += 0.5) {
          item.x = Math.round(x * 10) / 10;
          item.z = Math.round(z * 10) / 10;
          const flags = planner2d.computeIssues(state).byUid[uid]?.flags || [];
          if (flags.length === 0) placed = true;
        }
      }
      if (placed) break;
    }
    if (!placed) {
      item.x = 0;
      item.z = 0;
      item.rotDeg = 0;
      showToast('No free space left, item placed in the middle');
    }
  }
  state.selectedUid = uid;
  saveState();
  refreshAll();
  const prod = state.catalogMap.get(catalogId);
  showToast(`Added ${prod?.name || 'item'} to patio`);
}

function openProductInAr(catalogId) {
  state.arProductId = catalogId;
  if (state.customGlbBlobUrl) {
    URL.revokeObjectURL(state.customGlbBlobUrl);
    state.customGlbBlobUrl = null;
  }
  document.getElementById('btnDownloadGlb').style.display = 'none';
  setMode('ar');
  renderArPane();
}

function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll('.mode-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
  document.getElementById('pane2d').classList.toggle('active', mode === '2d');
  document.getElementById('pane3d').classList.toggle('active', mode === '3d');
  document.getElementById('paneAr').classList.toggle('active', mode === 'ar');

  if (mode === '2d' && planner2d) {
    requestAnimationFrame(() => planner2d.resize());
  }
  if (mode === '3d' && viewer3d) {
    requestAnimationFrame(() => {
      viewer3d.resize();
      viewer3d.syncFromState();
    });
  }
  if (mode === 'ar') {
    renderArPane();
  }
}

function renderArPane() {
  const mv = document.getElementById('arModelViewer');
  const prod = state.catalogMap.get(state.arProductId) || state.catalog[0];
  if (!prod) return;

  if (!state.customGlbBlobUrl) {
    mv.src = prod.glb;
    mv.setAttribute('ios-src', prod.usdz);
    document.getElementById('arModelBadge').textContent = `1:1 True-Scale Locked | ${prod.retailer}`;
    document.getElementById('arRetailerLabel').textContent = `${prod.retailer} | ${prod.category}`;
    document.getElementById('arProductTitle').textContent = prod.name;
    document.getElementById('arPriceDims').textContent =
      `${priceLabel(prod)} | ${Math.round(prod.width * 100)} x ${Math.round(prod.depth * 100)} x ${Math.round(prod.height * 100)} cm`;
    document.getElementById('arProductDesc').textContent = `${prod.description} ${prod.passNote}.`;
    const buyLink = document.getElementById('arBuyLink');
    buyLink.href = prod.storeUrl;
    buyLink.textContent = linkLabel(prod);
  }

  // Sync fit-check calculator inputs
  const spW = Number(document.getElementById('checkSpaceW').value) / 100;
  const spD = Number(document.getElementById('checkSpaceD').value) / 100;
  const gCm = Number(document.getElementById('checkGateCm').value);

  const wCm = Math.round(prod.width * 100);
  const dCm = Math.round(prod.depth * 100);
  const hCm = Math.round(prod.height * 100);
  document.getElementById('arMetricStat').textContent = `${wCm}x${dCm}x${hCm} cm`;
  document.getElementById('arImperialStat').textContent = `${cmToFtIn(wCm)} x ${cmToFtIn(dCm)}`;

  const fit = evaluateProductFit(prod, spW, spD, gCm);
  const verdictEl = document.getElementById('arFitVerdict');
  const spareW = Math.round((spW - prod.width) * 100);
  const spareD = Math.round((spD - prod.depth) * 100);

  if (fit.status === 'fail') {
    verdictEl.className = 'fit-verdict fail';
    verdictEl.innerHTML = `<strong>FIT WARNING: ${fit.label}</strong><br/>` +
      (!fit.fitsGate
        ? `Requires at least <strong>${prod.minPassCm} cm</strong> gate/hallway clearance (yours is ${gCm} cm).`
        : `Item footprint (${wCm} x ${dCm} cm) exceeds your measured ${Math.round(spW * 100)} x ${Math.round(spD * 100)} cm patio.`);
  } else {
    verdictEl.className = 'fit-verdict';
    verdictEl.innerHTML = `<strong>${fit.label.toUpperCase()}</strong><br/>` +
      `Patio margin: <strong>+${spareW} cm</strong> width, <strong>+${spareD} cm</strong> depth.<br/>` +
      `Side gate clearance: <strong>+${fit.gateMarginCm} cm</strong> spare (${prod.minPassCm} cm needed vs ${gCm} cm gate).`;
  }
}

function renderInspectorAndSummary(issues) {
  const item = state.items.find(i => i.uid === state.selectedUid);
  const emptyEl = document.getElementById('inspectorEmpty');
  const bodyEl = document.getElementById('inspectorBody');

  if (!item || !state.catalogMap.has(item.catalogId)) {
    emptyEl.style.display = 'block';
    bodyEl.style.display = 'none';
  } else {
    const prod = state.catalogMap.get(item.catalogId);
    emptyEl.style.display = 'none';
    bodyEl.style.display = 'flex';
    document.getElementById('inspRetailer').textContent = `${prod.retailer} | ${priceLabel(prod)}`;
    document.getElementById('inspName').textContent = prod.name;
    document.getElementById('inspDims').textContent =
      `${Math.round(prod.width * 100)} x ${Math.round(prod.depth * 100)} x ${Math.round(prod.height * 100)} cm | Rot ${item.rotDeg} deg`;

    const fitsGate = prod.minPassCm <= state.gateWidthCm;
    document.getElementById('inspGateBadge').innerHTML = fitsGate
      ? `<span class="badge badge-ok">Gate Pass: OK (+${state.gateWidthCm - prod.minPassCm} cm spare)</span>`
      : `<span class="badge badge-err">Gate Blocked (-${prod.minPassCm - state.gateWidthCm} cm too narrow)</span>`;

    const sl = document.getElementById('inspStoreLink');
    sl.href = prod.storeUrl;
    sl.textContent = linkLabel(prod);
  }

  // Patio status banner
  const dot = document.getElementById('planStatusDot');
  const stxt = document.getElementById('planStatusText');
  if (issues && issues.list.length > 0) {
    dot.classList.add('err');
    stxt.textContent = `${issues.list.length} layout alert: ${issues.list[0]}`;
  } else {
    dot.classList.remove('err');
    stxt.textContent = 'All placed items clear patio bounds & back door';
  }

  // Summary metrics
  const patioArea = state.patioWidth * state.patioDepth;
  let usedArea = 0;
  let totalGbp = 0;
  let allGatesPass = true;

  const quoteEl = document.getElementById('quoteList');
  quoteEl.innerHTML = '';

  for (const it of state.items) {
    const prod = state.catalogMap.get(it.catalogId);
    if (!prod) continue;
    if (!OVERHEAD_SHAPES.has(prod.shape)) usedArea += prod.width * prod.depth;
    totalGbp += prod.priceGbp;
    if (prod.minPassCm > state.gateWidthCm) allGatesPass = false;

    const row = document.createElement('div');
    row.className = 'quote-row' + (it.uid === state.selectedUid ? ' selected' : '');
    row.innerHTML = `
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:170px;">
        <strong>${prod.retailer}:</strong> ${prod.name}
      </span>
      <span class="mono" style="color:var(--ochre-bright);font-weight:700;">£${prod.priceGbp}</span>
    `;
    row.addEventListener('click', () => {
      state.selectedUid = it.uid;
      refreshAll();
    });
    quoteEl.appendChild(row);
  }

  const freePct = Math.max(0, Math.round((1 - usedArea / Math.max(1, patioArea)) * 100));
  document.getElementById('statPatioArea').textContent = `${patioArea.toFixed(1)} m2`;
  document.getElementById('statFreeWalk').textContent = `${freePct}%`;
  const gateEl = document.getElementById('statGateOk');
  gateEl.textContent = allGatesPass ? 'PASS' : 'CHECK';
  gateEl.style.color = allGatesPass ? '#86efac' : '#fca5a5';
  document.getElementById('statItemCount').textContent = String(state.items.length);
  document.getElementById('totalPrice').textContent = `£${totalGbp.toLocaleString('en-GB')}`;
}

function refreshAll() {
  const issues = planner2d ? planner2d.render() : { list: [] };
  renderInspectorAndSummary(issues);
  if (state.mode === '3d' && viewer3d) {
    viewer3d.syncFromState();
  }
  if (state.mode === 'ar') {
    renderArPane();
  }
}

function openQrModal() {
  const selectedItem = state.items.find(i => i.uid === state.selectedUid);
  const prod = (selectedItem && state.catalogMap.get(selectedItem.catalogId))
    || state.catalogMap.get(state.arProductId)
    || state.catalog[0];
  if (!prod) return;

  document.getElementById('qrProdRetailer').textContent = `${prod.retailer} | ${prod.category}`;
  document.getElementById('qrProdTitle').textContent = prod.name;
  document.getElementById('qrProdMeta').textContent =
    `£${prod.priceGbp.toLocaleString('en-GB')} | ${Math.round(prod.width * 100)} x ${Math.round(prod.depth * 100)} x ${Math.round(prod.height * 100)} cm | Min Gate: ${prod.minPassCm} cm`;

  const shareUrl = `${window.location.origin}${window.location.pathname}?ar=${encodeURIComponent(prod.id)}`;
  const wrap = document.getElementById('qrSvgWrap');
  if (typeof window.qrcode === 'function') {
    const qr = window.qrcode(0, 'M');
    qr.addData(shareUrl);
    qr.make();
    wrap.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 2 });
  } else {
    wrap.innerHTML = `<div class="mono" style="font-size:0.72rem;padding:12px;color:#111;">QR Link: ${shareUrl}</div>`;
  }
  document.getElementById('qrModal').classList.add('open');
}

async function exportEntireLayoutToAr() {
  if (!viewer3d) return;
  showToast('Packaging full patio layout to 1:1 GLB...');
  await viewer3d.syncFromState();
  try {
    const blob = await viewer3d.exportFullLayoutGlb();
    if (state.customGlbBlobUrl) URL.revokeObjectURL(state.customGlbBlobUrl);
    state.customGlbBlobUrl = URL.createObjectURL(blob);

    const mv = document.getElementById('arModelViewer');
    mv.src = state.customGlbBlobUrl;
    mv.removeAttribute('ios-src');

    document.getElementById('arModelBadge').textContent = `Full Patio Layout (${state.items.length} items, 1:1 Scale)`;
    document.getElementById('arRetailerLabel').textContent = 'Mo360 Immersive Studio | Combined Layout';
    document.getElementById('arProductTitle').textContent = `Custom ${state.patioWidth.toFixed(1)}m x ${state.patioDepth.toFixed(1)}m Garden Arrangement`;
    document.getElementById('arProductDesc').textContent =
      `Combined 3D arrangement of all ${state.items.length} selected UK retailer pieces in exact real-world metres. Download the .glb or launch Android WebXR/Scene Viewer directly.`;

    const dlBtn = document.getElementById('btnDownloadGlb');
    dlBtn.style.display = 'inline-flex';
    dlBtn.onclick = () => {
      const a = document.createElement('a');
      a.href = state.customGlbBlobUrl;
      a.download = `mo360-immersive-garden-layout-${state.patioWidth}x${state.patioDepth}m.glb`;
      a.click();
    };

    setMode('ar');
    showToast('Combined 1:1 patio GLB ready');
  } catch (err) {
    console.error(err);
    showToast('Layout export failed');
  }
}

async function init() {
  state.catalog = await loadRetailerDatabase();
  rebuildCatalogMap();
  loadSavedState();

  // Sync UI inputs with loaded state
  document.getElementById('patioW').value = state.patioWidth;
  document.getElementById('patioD').value = state.patioDepth;
  document.getElementById('surfaceSelect').value = state.surface;
  document.getElementById('gateWidth').value = state.gateWidthCm;
  document.getElementById('toggleDoorSwing').checked = state.showDoorSwing;
  document.getElementById('checkSpaceW').value = Math.round(state.patioWidth * 100);
  document.getElementById('checkSpaceD').value = Math.round(state.patioDepth * 100);
  document.getElementById('checkGateCm').value = state.gateWidthCm;

  buildFilterControls();
  renderCatalog();

  // Init 2D Planner
  planner2d = new Planner2D(
    document.getElementById('canvas2d'),
    () => state,
    {
      onSelect: (uid) => {
        state.selectedUid = uid;
        refreshAll();
      },
      onMove: (uid, x, z) => {
        const it = state.items.find(i => i.uid === uid);
        if (it) {
          it.x = x;
          it.z = z;
          saveState();
          refreshAll();
        }
      }
    }
  );

  // Init 3D Viewer
  viewer3d = new Viewer3D(
    document.getElementById('stage3d'),
    () => state,
    {
      onSelect: (uid) => {
        state.selectedUid = uid;
        refreshAll();
      }
    }
  );

  // Mode Tabs
  document.querySelectorAll('.mode-tab').forEach(btn => {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  });

  // Patio presets
  document.querySelectorAll('.preset-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.preset-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const [w, d] = pill.dataset.preset.split(',').map(Number);
      state.patioWidth = w;
      state.patioDepth = d;
      document.getElementById('patioW').value = w;
      document.getElementById('patioD').value = d;
      document.getElementById('checkSpaceW').value = Math.round(w * 100);
      document.getElementById('checkSpaceD').value = Math.round(d * 100);
      saveState();
      renderCatalog();
      refreshAll();
    });
  });

  // Patio & Gate Inputs
  const syncPatioInputs = () => {
    state.patioWidth = Math.max(2, Math.min(15, Number(document.getElementById('patioW').value) || 6));
    state.patioDepth = Math.max(2, Math.min(12, Number(document.getElementById('patioD').value) || 4.5));
    state.surface = document.getElementById('surfaceSelect').value;
    state.gateWidthCm = Math.max(45, Math.min(150, Number(document.getElementById('gateWidth').value) || 80));
    state.showDoorSwing = document.getElementById('toggleDoorSwing').checked;
    state.onlyFits = document.getElementById('toggleOnlyFits').checked;
    document.getElementById('checkSpaceW').value = Math.round(state.patioWidth * 100);
    document.getElementById('checkSpaceD').value = Math.round(state.patioDepth * 100);
    document.getElementById('checkGateCm').value = state.gateWidthCm;
    saveState();
    renderCatalog();
    refreshAll();
  };

  ['patioW', 'patioD', 'surfaceSelect', 'gateWidth', 'toggleDoorSwing', 'toggleOnlyFits'].forEach(id => {
    document.getElementById(id).addEventListener('change', syncPatioInputs);
    document.getElementById(id).addEventListener('input', syncPatioInputs);
  });

  document.getElementById('catalogSearch').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderCatalog();
  });
  document.getElementById('categoryFilter').addEventListener('change', (e) => {
    state.categoryFilter = e.target.value;
    renderCatalog();
  });

  // 3D Sun & Dimension Controls
  document.getElementById('sunSlider').addEventListener('input', (e) => {
    const h = Number(e.target.value);
    const hrs = Math.floor(h);
    const mins = h % 1 === 0 ? '00' : '30';
    const label = h < 11 ? 'Morning' : (h < 16 ? 'Midday' : (h < 19.5 ? 'Golden Hour' : 'Evening Dusk'));
    document.getElementById('sunTimeLabel').textContent = `${String(hrs).padStart(2, '0')}:${mins} (${label})`;
    viewer3d.setSunHour(h);
  });
  document.getElementById('toggle3dDims').addEventListener('change', (e) => {
    viewer3d.setShowDimensions(e.target.checked);
  });

  // Inspector Buttons
  document.getElementById('btnRotLeft').addEventListener('click', () => {
    const it = state.items.find(i => i.uid === state.selectedUid);
    if (!it) return;
    it.rotDeg = (it.rotDeg - 15 + 360) % 360;
    saveState();
    refreshAll();
  });
  document.getElementById('btnRotRight').addEventListener('click', () => {
    const it = state.items.find(i => i.uid === state.selectedUid);
    if (!it) return;
    it.rotDeg = (it.rotDeg + 15) % 360;
    saveState();
    refreshAll();
  });
  document.getElementById('btnDuplicate').addEventListener('click', () => {
    const it = state.items.find(i => i.uid === state.selectedUid);
    if (!it) return;
    const uid = `item-${Date.now()}`;
    state.items.push({ ...it, uid, x: Math.round((it.x + 0.5) * 10) / 10, z: Math.round((it.z + 0.5) * 10) / 10 });
    state.selectedUid = uid;
    saveState();
    refreshAll();
  });
  document.getElementById('btnDelete').addEventListener('click', () => {
    state.items = state.items.filter(i => i.uid !== state.selectedUid);
    state.selectedUid = null;
    saveState();
    refreshAll();
  });
  document.getElementById('btnInspectAr').addEventListener('click', () => {
    const it = state.items.find(i => i.uid === state.selectedUid);
    if (it) openProductInAr(it.catalogId);
  });

  // AR Fit Calculator Inputs
  ['checkSpaceW', 'checkSpaceD', 'checkGateCm'].forEach(id => {
    document.getElementById(id).addEventListener('input', renderArPane);
  });

  // WebXR Tape Measure capability check
  document.getElementById('btnWebXrMeasure').addEventListener('click', async () => {
    const statusEl = document.getElementById('webxrStatus');
    if (navigator.xr && await navigator.xr.isSessionSupported('immersive-ar')) {
      statusEl.textContent = 'WebXR ARCore supported on this device. Tap "View in Your Garden (1:1 AR)" above to place and verify real-world scale directly on your patio.';
      document.getElementById('arModelViewer').activateAR();
    } else {
      statusEl.textContent = 'Desktop or non-WebXR browser detected. On iPhone/Android, tap "View in Your Garden (1:1 AR)" for native true-scale AR, or use the centimetre fit calculator above.';
    }
  });

  // Quote & Export Actions
  document.getElementById('btnCopyQuote').addEventListener('click', () => {
    const lines = [
      `Mo360 Immersive Studio FitCheck - Garden Plan (${state.patioWidth}m x ${state.patioDepth}m, Gate ${state.gateWidthCm}cm). Typical sizes and prices, check with each shop.`,
      ...state.items.map(it => {
        const p = state.catalogMap.get(it.catalogId);
        return p ? `- [${p.retailer}] ${p.name} (${Math.round(p.width * 100)}x${Math.round(p.depth * 100)}cm) - £${p.priceGbp} | ${p.storeUrl}` : '';
      }).filter(Boolean)
    ];
    navigator.clipboard?.writeText(lines.join('\n')).then(() => showToast('Shopping list copied to clipboard'));
  });

  document.getElementById('btnSaveJson').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ patioWidth: state.patioWidth, patioDepth: state.patioDepth, gateWidthCm: state.gateWidthCm, items: state.items }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mo360-immersive-garden-plan.json';
    a.click();
    showToast('Saved garden plan JSON');
  });

  document.getElementById('btnResetPlan').addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    state.patioWidth = DEFAULT_LAYOUT.patioWidth;
    state.patioDepth = DEFAULT_LAYOUT.patioDepth;
    state.surface = DEFAULT_LAYOUT.surface;
    state.gateWidthCm = DEFAULT_LAYOUT.gateWidthCm;
    state.items = structuredClone(DEFAULT_LAYOUT.items);
    state.selectedUid = 'item-2';
    document.getElementById('patioW').value = state.patioWidth;
    document.getElementById('patioD').value = state.patioDepth;
    document.getElementById('gateWidth').value = state.gateWidthCm;
    renderCatalog();
    refreshAll();
    showToast('Demo patio layout restored');
  });

  // Modals
  document.getElementById('btnQrCard').addEventListener('click', openQrModal);
  document.getElementById('btnCloseQr').addEventListener('click', () => document.getElementById('qrModal').classList.remove('open'));
  document.getElementById('btnExportLayoutAr').addEventListener('click', exportEntireLayoutToAr);

  document.getElementById('btnAddCustom').addEventListener('click', () => document.getElementById('customModal').classList.add('open'));
  document.getElementById('btnCloseCustom').addEventListener('click', () => document.getElementById('customModal').classList.remove('open'));
  document.getElementById('customForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const shape = document.getElementById('custShape').value;
    const tmpl = SHAPE_TO_ASSET[shape] || SHAPE_TO_ASSET['l-sofa'];
    const prod = {
      id: `custom-${Date.now()}`,
      retailer: document.getElementById('custRetailer').value.trim() || 'Custom UK Shop',
      name: document.getElementById('custName').value.trim(),
      category: tmpl.category,
      width: Number(document.getElementById('custW').value) / 100,
      depth: Number(document.getElementById('custD').value) / 100,
      height: Number(document.getElementById('custH').value) / 100,
      minPassCm: Number(document.getElementById('custGate').value),
      passNote: `Custom item (${document.getElementById('custGate').value} cm min clearance)`,
      priceGbp: Number(document.getElementById('custPrice').value),
      color2d: tmpl.color2d,
      accent2d: tmpl.accent2d,
      shape,
      glb: tmpl.glb,
      usdz: tmpl.usdz,
      storeUrl: document.getElementById('custUrl').value.trim() ||
        `https://www.google.co.uk/search?q=${encodeURIComponent(document.getElementById('custRetailer').value + ' ' + document.getElementById('custName').value)}`,
      linkType: document.getElementById('custUrl').value.trim() ? 'affiliate' : 'search',
      dataSource: 'custom',
      description: 'Custom retailer product added for 1:1 patio fit and AR verification.'
    };
    state.catalog.unshift(prod);
    rebuildCatalogMap();
    buildFilterControls();
    renderCatalog();
    addItemToPlan(prod.id);
    document.getElementById('customModal').classList.remove('open');
  });

  // Deep-link ?ar=<productId> support for QR shelf tags
  const params = new URLSearchParams(window.location.search);
  const arParam = params.get('ar');
  if (arParam && state.catalogMap.has(arParam)) {
    openProductInAr(arParam);
  } else {
    refreshAll();
  }

  window.addEventListener('resize', () => {
    if (planner2d) planner2d.resize();
    if (viewer3d) viewer3d.resize();
  });
}

init();
