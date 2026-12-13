// UK Multi-Retailer Garden Furniture Catalogue & Fit-Check Engine
// Loads data/uk_garden_retailers_db.json with built-in base model dimension mapping

export const BASE_MODEL_DIMS = {
  'assets/models/rattan_corner_sofa.glb': { w: 2.40, d: 1.80, h: 0.78 },
  'assets/models/timber_pergola.glb': { w: 3.00, d: 3.00, h: 2.40 },
  'assets/models/firepit_dining_table.glb': { w: 1.50, d: 0.90, h: 0.725 },
  'assets/models/teak_garden_bench.glb': { w: 1.605, d: 0.65, h: 0.88 },
  'assets/models/planter_box_olive.glb': { w: 1.00, d: 0.45, h: 1.25 },
  'assets/models/hanging_egg_chair.glb': { w: 1.05, d: 1.05, h: 1.973 },
  'assets/models/patio_dining_set.glb': { w: 2.25, d: 1.65, h: 0.84 },
  'assets/models/garden_sun_lounger.glb': { w: 1.95, d: 0.73, h: 0.82 },
  'assets/models/apex_shed_8x6.glb': { w: 2.42, d: 1.835, h: 2.079 },
  'assets/models/hot_tub_square.glb': { w: 2.0, d: 2.4, h: 0.9 },
  'assets/models/hot_tub_round.glb': { w: 1.8, d: 1.8, h: 0.7 },
  'assets/models/cantilever_parasol.glb': { w: 3.0, d: 3.0, h: 2.59 },
  'assets/models/bistro_set.glb': { w: 1.37, d: 0.6, h: 0.85 }
};

// Overhead structures: furniture can sit underneath, so no overlap or walkway penalty
export const OVERHEAD_SHAPES = new Set(['pergola', 'parasol']);

export const SURFACES = {
  yorkstone: {
    name: 'Yorkstone Paving',
    fill2d: '#282b33',
    grid2d: 'rgba(255,255,255,0.09)',
    color3d: 0x6b6a64,
    roughness: 0.88
  },
  decking: {
    name: 'Composite Decking',
    fill2d: '#32261e',
    grid2d: 'rgba(200,125,40,0.16)',
    color3d: 0x634832,
    roughness: 0.78
  },
  lawn: {
    name: 'Natural Lawn',
    fill2d: '#1b2e20',
    grid2d: 'rgba(134,239,172,0.12)',
    color3d: 0x3a5c37,
    roughness: 0.95
  },
  gravel: {
    name: 'Gravel Terrace',
    fill2d: '#2f2e2b',
    grid2d: 'rgba(255,255,255,0.10)',
    color3d: 0x7c766c,
    roughness: 0.92
  }
};

export const DEFAULT_LAYOUT = {
  patioWidth: 6.0,
  patioDepth: 4.5,
  surface: 'yorkstone',
  gateWidthCm: 80,
  showDoorSwing: true,
  items: [
    { uid: 'item-1', catalogId: 'the-range-pergola-3x3', x: -1.3, z: 0.5, rotDeg: 0 },
    { uid: 'item-2', catalogId: 'the-range-sofa-standard', x: -1.3, z: -0.2, rotDeg: 0 },
    { uid: 'item-3', catalogId: 'the-range-firepit-table', x: -1.1, z: 1.35, rotDeg: 0 },
    { uid: 'item-4', catalogId: 'the-range-egg-single', x: 1.9, z: -0.9, rotDeg: 0 },
    { uid: 'item-5', catalogId: 'b-q-planter-trough', x: 1.9, z: 1.6, rotDeg: 0 }
  ]
};

export async function loadRetailerDatabase() {
  try {
    const res = await fetch('data/uk_garden_retailers_db.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.products || [];
  } catch (err) {
    console.warn('Database fetch fallback:', err);
    return [];
  }
}

export function cmToFtIn(cm) {
  const totalInches = cm / 2.54;
  const ft = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  if (inches === 12) return `${ft + 1}' 0"`;
  return `${ft}' ${inches}"`;
}

/**
 * Evaluates whether a single furniture piece fits the user's patio & UK side gate.
 * Checks both normal and 90-deg rotated orientation, plus 60cm walkway clearance.
 */
export function evaluateProductFit(product, patioW, patioD, gateWidthCm) {
  const fitsGate = product.minPassCm <= gateWidthCm;
  const gateMarginCm = gateWidthCm - product.minPassCm;

  const fitsNormal = product.width <= patioW && product.depth <= patioD;
  const fitsRotated = product.depth <= patioW && product.width <= patioD;
  const fitsPatio = fitsNormal || fitsRotated;

  // Check comfortable 0.60m walkway / chair-pull clearance on at least two sides
  const walkNormal = (product.width + 0.6) <= patioW && (product.depth + 0.6) <= patioD;
  const walkRotated = (product.depth + 0.6) <= patioW && (product.width + 0.6) <= patioD;
  const hasWalkway = OVERHEAD_SHAPES.has(product.shape) ? fitsPatio : (walkNormal || walkRotated);

  let status = 'ok';
  let label = 'Fits Patio & Gate';
  if (!fitsGate) {
    status = 'fail';
    label = `Gate Too Narrow (-${Math.abs(gateMarginCm)} cm)`;
  } else if (!fitsPatio) {
    status = 'fail';
    label = 'Too Large for Patio';
  } else if (!hasWalkway) {
    status = 'tight';
    label = 'Tight Fit (<60 cm walk)';
  }

  return {
    fitsGate,
    gateMarginCm,
    fitsPatio,
    hasWalkway,
    status,
    label
  };
}
