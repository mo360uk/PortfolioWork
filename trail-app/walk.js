import * as THREE from './vendor/three.module.js';

/* Mo360 Immersive Tours
 * Illustrated walking maps and live camera guidance.
 * Plain ES module + local three.js. No CDN or external links.
 */

const $ = (id) => document.getElementById(id);

const EARTH_R = 6371000;
const WALK_SPEED_MPS = 4.5 / 3.6; // 1.25 m/s (4.5 km/h)
const DEFAULT_SIM_SPEED = 14;
const DEFAULT_PITCH_DOWN_DEG = 12;
const CAMERA_HEIGHT_M = 1.5;
const CHEVRON_RANGE_M = 45;
const CHEVRON_SPACING_M = 3.2;
const CHEVRON_POOL_SIZE = 16;

// Clear, verified stop to artwork matches only.
const STOP_ART = {
  'totnes:Totnes Bridge': 'walks/art/totnes_bridge.svg',
  'totnes:Brutus Stone': 'walks/art/brutus_stone.svg',
  'totnes:East Gate Arch': 'walks/art/east_gate_arch.svg',
  "totnes:St Mary's Church": 'walks/art/st_marys_church.svg',
  'totnes:Totnes Guildhall': 'walks/art/totnes_guildhall.svg',
  'totnes:The Butterwalk': 'walks/art/the_butterwalk.svg',
  'totnes:Totnes Castle': 'walks/art/totnes_castle.svg',
  'tavistock:Court Gate': 'walks/art/court_gate.svg',
  'tavistock:Abbey Cloister Arch': 'walks/art/abbey_cloister_arch.svg',
  'tavistock:Tavistock Canal': 'walks/art/tavistock_canal.svg',
  'tavistock:Drake Statue': 'walks/art/drake_statue.svg',
  'edgcumbe:Cremyll Ferry': 'walks/art/cremyll_ferry.svg',
  'edgcumbe:The Folly': 'walks/art/the_folly.svg',
  'edgcumbe:Mount Edgcumbe House': 'walks/art/mount_edgcumbe_house.svg',
  'batten:Mount Batten Tower': 'walks/art/mount_batten_tower.svg',
};

const reducedMotionQuery = typeof window.matchMedia === 'function'
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : { matches: false };

function prefersReducedMotion() {
  return !!reducedMotionQuery.matches;
}

/* ------------------------------------------------------------- app state */

const state = {
  walks: [],
  walk: null,
  walkData: null,
  view: 'picker', // 'picker' | 'map' | 'camera'
  started: false,
  simulated: false,
  simPaused: false,
  simSpeed: DEFAULT_SIM_SPEED,
  simDistM: 0,
  following: true,

  position: null, // { lat, lon }
  rawPosition: null,
  prevGpsPos: null,
  prevGpsTime: 0,
  speedMps: 0,
  accuracy: null,
  heading: 0,
  hasCompass: false,
  pitchDownDeg: DEFAULT_PITCH_DOWN_DEG,
  hasPhonePitch: false,

  hasLockedRoute: false,
  progressM: 0,
  maxProgressM: 0,
  offTrailM: 0,
  snappedPoint: null,
  distToStartM: null,
  distToNextStopM: null,
  nextStopIdx: 1,
  visitedStops: new Set([0]),
  arrivedStopIdx: null,
  complete: false,

  instruction: 'Finding you',
  subline: '',
  turnType: 'locating',

  cameraActive: false,
  cameraOff: false,
  cameraStream: null,
  geoWatchId: null,
  orientationBound: false,
  speaking: false,

  chevronTelemetry: [],
};

// Map camera state (main map and camera mini-map)
const mapCam = {
  tx: 0,
  ty: 0,
  scale: 1,
  targetTx: 0,
  targetTy: 0,
  targetScale: 1,
  animating: false,
};

const miniCam = {
  tx: 0,
  ty: 0,
  scale: 0.5,
};

// Pointer interaction state
const pointers = new Map();
let dragMoved = false;
let lastPinchDist = 0;
let lastPinchMid = null;
let lastTapTime = 0;
let lastTapPos = null;

// Three.js AR objects
let threeReady = false;
let threeFailed = false;
let renderer = null;
let scene = null;
let arCamera = null;
let chevronPool = [];
let stopGroundRing = null;

let lastFrameTime = 0;
let routeDirty = true;

/* ----------------------------------------------------------- math helpers */

const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const norm = (a) => ((a % 360) + 360) % 360;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function angleDelta(target, current) {
  return ((target - current + 540) % 360) - 180;
}

function smoothAngle(current, target, alpha) {
  if (current == null || Number.isNaN(current)) return norm(target);
  return norm(current + angleDelta(target, current) * alpha);
}

function haversine(a, b) {
  if (!a || !b) return 0;
  const dLat = rad(b.lat - a.lat);
  const dLon = rad(b.lon - a.lon);
  const la1 = rad(a.lat);
  const la2 = rad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function bearing(a, b) {
  if (!a || !b) return 0;
  const la1 = rad(a.lat);
  const la2 = rad(b.lat);
  const dLon = rad(b.lon - a.lon);
  const y = Math.sin(dLon) * Math.cos(la2);
  const x = Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(dLon);
  return norm(deg(Math.atan2(y, x)));
}

function toEastNorth(fromLat, fromLon, toLat, toLon) {
  const north = (toLat - fromLat) * 111320;
  const east = (toLon - fromLon) * 111320 * Math.cos(rad(fromLat));
  return { east, north };
}

function projectPoint(walk, lat, lon) {
  const g = walk.geo;
  const halfW = (walk.mapSize?.[0] || 1600) / 2;
  const halfH = (walk.mapSize?.[1] || 1300) / 2;
  const x = halfW + (lon - g.centreLon) * g.pxPerDegLon;
  const y = halfH - (lat - g.centreLat) * g.pxPerDegLat;
  return [x, y];
}

function formatDistance(m) {
  if (m == null || Number.isNaN(m)) return '';
  if (m >= 1000) return `${(m / 1000).toFixed(1)} km`;
  return `${Math.max(0, Math.round(m))} m`;
}

function formatKmAndMiles(m) {
  const km = (m / 1000).toFixed(1);
  const miles = (m / 1609.344).toFixed(1);
  return `${km} km, ${miles} miles`;
}

function formatMinutes(m) {
  const mins = Math.max(1, Math.round(m / (WALK_SPEED_MPS * 60)));
  return mins === 1 ? '1 min' : `${mins} min`;
}

function roundTurnMetres(m) {
  if (m >= 100) return Math.round(m / 10) * 10;
  if (m >= 25) return Math.round(m / 5) * 5;
  return Math.max(5, Math.round(m));
}

function getStopArt(walkId, stopName) {
  return STOP_ART[`${walkId}:${stopName}`] || null;
}

/* ----------------------------------------------------------- inline icons */

function turnSvg(type) {
  const common = 'viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  switch (type) {
    case 'left':
      return `<svg ${common}><path d="M15 20v-7a3 3 0 0 0-3-3H5"/><path d="M9 6l-4 4 4 4"/></svg>`;
    case 'right':
      return `<svg ${common}><path d="M9 20v-7a3 3 0 0 1 3-3h7"/><path d="M15 6l4 4-4 4"/></svg>`;
    case 'slight-left':
      return `<svg ${common}><path d="M15 20v-5l-7-7"/><path d="M8 13V8h5"/></svg>`;
    case 'slight-right':
      return `<svg ${common}><path d="M9 20v-5l7-7"/><path d="M11 8h5v5"/></svg>`;
    case 'uturn':
      return `<svg ${common}><path d="M17 20V9a4 4 0 0 0-8 0v8"/><path d="M5 13l4 4 4-4"/></svg>`;
    case 'off-trail':
      return `<svg ${common}><path d="M12 4l7 15-7-3.5L5 19z"/></svg>`;
    case 'locating':
      return `<svg ${common}><circle cx="12" cy="12" r="3.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg>`;
    case 'finish':
      return `<svg ${common}><path d="M5 13l4 4L19 7"/></svg>`;
    default:
      return `<svg ${common}><path d="M12 20V5"/><path d="M7 10l5-5 5 5"/></svg>`;
  }
}

function transportSvg(kind) {
  const common = 'viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  if (kind === 'train') {
    return `<svg ${common}><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 17l-2 4M15 17l2 4"/><circle cx="9" cy="14" r="0.8" fill="currentColor"/><circle cx="15" cy="14" r="0.8" fill="currentColor"/></svg>`;
  }
  if (kind === 'ferry') {
    return `<svg ${common}><path d="M3 17l2-7h14l2 7"/><path d="M7 10V6h10v4"/><path d="M2 20c2 1.2 4 1.2 6 0s4-1.2 6 0 4 1.2 6 0"/></svg>`;
  }
  return `<svg ${common}><rect x="4" y="4" width="16" height="13" rx="3"/><path d="M4 11h16M7 17v3M17 17v3"/><circle cx="8" cy="14" r="0.8" fill="currentColor"/><circle cx="16" cy="14" r="0.8" fill="currentColor"/></svg>`;
}

function curvedArrowSvg(dir) {
  const common = 'viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
  if (dir === 'left') {
    return `<svg ${common}><path d="M18 18a7 7 0 0 0-7-7H6"/><path d="M10 7l-4 4 4 4"/></svg>`;
  }
  return `<svg ${common}><path d="M6 18a7 7 0 0 1 7-7h5"/><path d="M14 7l4 4-4 4"/></svg>`;
}

function pauseIconSvg(paused) {
  if (paused) {
    return '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><polygon points="7,5 19,12 7,19"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
}

/* ----------------------------------------------------- route precomputing */

function prepareWalkData(walk) {
  const routePts = [];
  let cum = 0;
  for (let i = 0; i < walk.route.length; i += 1) {
    const [lat, lon] = walk.route[i];
    const [x, y] = projectPoint(walk, lat, lon);
    if (i > 0) {
      cum += haversine(routePts[i - 1], { lat, lon });
    }
    routePts.push({ lat, lon, x, y, cumDist: cum });
  }
  const totalDist = cum;

  const stopDists = walk.stops.map((s) => {
    const idx = clamp(s.routeIndex ?? 0, 0, routePts.length - 1);
    return routePts[idx].cumDist;
  });

  const walkData = {
    walk,
    routePts,
    totalDist,
    stopDists,
    turns: [],
  };

  walkData.turns = computeTurns(walkData);
  return walkData;
}

function sampleRoute(walkData, distM) {
  const pts = walkData.routePts;
  if (!pts.length) return { lat: 0, lon: 0, x: 800, y: 650, cumDist: 0, segIndex: 0 };
  if (distM <= 0) return { ...pts[0], segIndex: 0 };
  if (distM >= walkData.totalDist) return { ...pts[pts.length - 1], segIndex: Math.max(0, pts.length - 2) };

  // Binary search segment containing distM
  let lo = 0;
  let hi = pts.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (pts[mid].cumDist <= distM) lo = mid;
    else hi = mid;
  }
  const a = pts[lo];
  const b = pts[hi];
  const span = b.cumDist - a.cumDist || 1;
  const t = clamp((distM - a.cumDist) / span, 0, 1);
  return {
    lat: a.lat + (b.lat - a.lat) * t,
    lon: a.lon + (b.lon - a.lon) * t,
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    cumDist: distM,
    segIndex: lo,
  };
}

function computeTurns(walkData) {
  const total = walkData.totalDist;
  const candidates = [];
  for (let d = 12; d <= total - 12; d += 3) {
    const pPrev = sampleRoute(walkData, d - 12);
    const pHere = sampleRoute(walkData, d);
    const pNext = sampleRoute(walkData, d + 12);
    const bIn = bearing(pPrev, pHere);
    const bOut = bearing(pHere, pNext);
    const delta = angleDelta(bOut, bIn);
    if (Math.abs(delta) > 35) {
      candidates.push({ distM: d, delta, lat: pHere.lat, lon: pHere.lon });
    }
  }

  // Merge turns closer than 15 m into a single turn event
  const merged = [];
  let i = 0;
  while (i < candidates.length) {
    const group = [candidates[i]];
    let j = i + 1;
    while (j < candidates.length && candidates[j].distM - group[group.length - 1].distM < 15) {
      group.push(candidates[j]);
      j += 1;
    }
    let best = group[0];
    for (let k = 1; k < group.length; k += 1) {
      if (Math.abs(group[k].delta) > Math.abs(best.delta)) best = group[k];
    }
    // Refine net turn angle across the merged corner
    const pBefore = sampleRoute(walkData, Math.max(0, group[0].distM - 12));
    const pAfter = sampleRoute(walkData, Math.min(total, group[group.length - 1].distM + 12));
    const pPeak = sampleRoute(walkData, best.distM);
    const netDelta = angleDelta(bearing(pPeak, pAfter), bearing(pBefore, pPeak));
    const finalDelta = Math.abs(netDelta) > Math.abs(best.delta) ? netDelta : best.delta;

    if (Math.abs(finalDelta) > 35) {
      const absD = Math.abs(finalDelta);
      let type = 'straight';
      let label = 'Continue';
      if (absD >= 145) {
        type = 'uturn';
        label = 'Turn back';
      } else if (finalDelta > 65) {
        type = 'right';
        label = 'Turn right';
      } else if (finalDelta > 35) {
        type = 'slight-right';
        label = 'Bear right';
      } else if (finalDelta < -65) {
        type = 'left';
        label = 'Turn left';
      } else if (finalDelta < -35) {
        type = 'slight-left';
        label = 'Bear left';
      }
      merged.push({
        distM: best.distM,
        delta: finalDelta,
        type,
        label,
        lat: pPeak.lat,
        lon: pPeak.lon,
      });
    }
    i = j;
  }

  return merged;
}

/* ----------------------------------------------------- progress tracking */

function findClosestInRange(walkData, pos, minM, maxM, refM) {
  const pts = walkData.routePts;
  let best = null;
  const cosLat = Math.cos(rad(pos.lat));

  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    if (b.cumDist < minM || a.cumDist > maxM) continue;

    const ax = (a.lon - pos.lon) * 111320 * cosLat;
    const ay = (a.lat - pos.lat) * 111320;
    const bx = (b.lon - pos.lon) * 111320 * cosLat;
    const by = (b.lat - pos.lat) * 111320;
    const abx = bx - ax;
    const aby = by - ay;
    const abLenSq = abx * abx + aby * aby;
    let t = abLenSq > 1e-6 ? -(ax * abx + ay * aby) / abLenSq : 0;
    t = clamp(t, 0, 1);

    const cx = ax + abx * t;
    const cy = ay + aby * t;
    const dist = Math.hypot(cx, cy);
    const segLen = b.cumDist - a.cumDist;
    const candM = a.cumDist + t * segLen;

    if (candM < minM - 5 || candM > maxM + 5) continue;

    // Bias gently toward continuity near refM so overlapping paths keep order.
    const backPenalty = candM < refM ? (refM - candM) * 0.16 : 0;
    const jumpPenalty = candM > refM + 30 ? (candM - refM - 30) * 0.06 : 0;
    const score = dist + backPenalty + jumpPenalty;

    if (!best || score < best.score) {
      best = {
        score,
        dist,
        distM: candM,
        lat: a.lat + (b.lat - a.lat) * t,
        lon: a.lon + (b.lon - a.lon) * t,
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        segIndex: i,
      };
    }
  }
  return best;
}

function updateRouteProgress(pos, allowWideLegLookup = false) {
  const wd = state.walkData;
  if (!wd || !pos) return;

  const nextStopDist = wd.stopDists[state.nextStopIdx] ?? wd.totalDist;
  const prevStopDist = wd.stopDists[Math.max(0, state.nextStopIdx - 1)] ?? 0;

  state.distToStartM = haversine(pos, wd.routePts[0]);

  if (state.simulated) {
    const snapped = sampleRoute(wd, state.simDistM);
    state.hasLockedRoute = true;
    state.progressM = state.simDistM;
    state.maxProgressM = Math.max(state.maxProgressM, state.progressM);
    state.offTrailM = haversine(pos, snapped);
    state.snappedPoint = snapped;
    return;
  }

  let match = null;

  if (!state.hasLockedRoute) {
    // First lock: check near the start or along the first leg up to next stop
    const startWindow = findClosestInRange(wd, pos, 0, Math.min(wd.totalDist, Math.max(260, nextStopDist + 30)), 0);
    if (startWindow && startWindow.dist <= 65) {
      match = startWindow;
      state.hasLockedRoute = true;
    } else if (allowWideLegLookup) {
      const legMatch = findClosestInRange(wd, pos, Math.max(0, prevStopDist - 20), Math.min(wd.totalDist, nextStopDist + 35), state.progressM);
      if (legMatch && legMatch.dist <= 120) {
        match = legMatch;
        state.hasLockedRoute = true;
      }
    }
    if (!match) {
      state.snappedPoint = startWindow || wd.routePts[0];
      state.offTrailM = startWindow ? startWindow.dist : state.distToStartM;
      return;
    }
  } else {
    // Windowed search around last known progress, never jumping past the upcoming stop spur
    const minM = Math.max(0, state.progressM - 45);
    const maxM = Math.min(wd.totalDist, Math.min(state.progressM + 140, nextStopDist + 35));
    match = findClosestInRange(wd, pos, minM, maxM, state.progressM);

    // If testing setPosition jumped further along the current leg, recover cleanly within this leg only
    if (allowWideLegLookup && (!match || match.dist > 70)) {
      const legMatch = findClosestInRange(wd, pos, Math.max(0, prevStopDist - 25), Math.min(wd.totalDist, nextStopDist + 35), state.progressM);
      if (legMatch && (!match || legMatch.dist + 15 < match.dist)) {
        match = legMatch;
      }
    }
  }

  if (match) {
    state.offTrailM = match.dist;
    state.snappedPoint = match;
    if (match.dist <= 65 || allowWideLegLookup) {
      state.progressM = clamp(match.distM, 0, wd.totalDist);
      state.maxProgressM = Math.max(state.maxProgressM, state.progressM);
    }
  }
}

// Phone was in a pocket, a stop was missed or the walk was joined part way:
// after three good fixes away from the expected stretch, search the rest of the route.
function rejoinRouteIfLost() {
  const wd = state.walkData;
  const goodFix = state.accuracy == null || state.accuracy <= 40;
  if (state.simulated || state.complete || state.arrivedStopIdx != null || !goodFix) return;
  if (state.hasLockedRoute && state.offTrailM <= 28) {
    state.lostFixes = 0;
    return;
  }
  state.lostFixes = (state.lostFixes || 0) + 1;
  if (state.lostFixes < 3) return;

  const from = state.hasLockedRoute ? Math.max(0, state.progressM - 45) : 0;
  const match = findClosestInRange(wd, state.rawPosition, from, wd.totalDist, state.progressM);
  if (!match || match.dist > 28) return;

  state.lostFixes = 0;
  state.hasLockedRoute = true;
  state.position = { ...state.rawPosition };
  state.progressM = match.distM;
  state.maxProgressM = Math.max(state.maxProgressM, match.distM);
  state.offTrailM = match.dist;
  state.snappedPoint = match;
  const upcoming = wd.stopDists.findIndex((d, i) => i > 0 && d > match.distM - 18);
  state.nextStopIdx = upcoming < 0 ? wd.stopDists.length - 1 : upcoming;
}

/* ----------------------------------------------------------- nav & arrival */

function evaluateNavigation() {
  const wd = state.walkData;
  if (!wd) return;

  const stops = wd.walk.stops;
  const nextStop = stops[state.nextStopIdx];
  const nextStopDist = wd.stopDists[state.nextStopIdx] ?? wd.totalDist;

  if (state.complete) {
    state.distToNextStopM = 0;
    state.instruction = 'Walk complete';
    state.subline = `${formatDistance(wd.totalDist)} walked`;
    state.turnType = 'finish';
    return;
  }

  if (!state.position) {
    state.distToNextStopM = nextStopDist;
    state.instruction = 'Finding you';
    state.subline = nextStop ? `${formatDistance(nextStopDist)} to ${nextStop.name}` : '';
    state.turnType = 'locating';
    return;
  }

  const distAlongPath = Math.max(0, nextStopDist - state.progressM);
  const straightToStop = nextStop ? haversine(state.position, nextStop) : 0;
  state.distToNextStopM = state.hasLockedRoute ? distAlongPath : straightToStop;

  // Far from start check (live GPS before joining the trail)
  if (!state.simulated && !state.hasLockedRoute && state.distToStartM > 250) {
    state.instruction = `You are ${formatDistance(state.distToStartM)} from the start`;
    state.subline = stops[0] ? `Start at ${stops[0].name}` : '';
    state.turnType = 'off-trail';
    return;
  }

  // Off-trail check
  const offThreshold = clamp(Math.max(28, (state.accuracy || 0) * 0.65), 28, 45);
  if (state.offTrailM > offThreshold) {
    state.instruction = 'You are off the trail, head back this way';
    state.subline = `${formatDistance(state.offTrailM)} to the route`;
    state.turnType = 'off-trail';
    return;
  }

  // Check for upcoming turn before the next stop
  let upcomingTurn = null;
  for (let i = 0; i < wd.turns.length; i += 1) {
    const t = wd.turns[i];
    if (t.distM > state.progressM + 4 && t.distM < nextStopDist - 12) {
      upcomingTurn = t;
      break;
    }
  }

  if (upcomingTurn && (upcomingTurn.distM - state.progressM) <= 120) {
    const dTurn = upcomingTurn.distM - state.progressM;
    if (dTurn < 12) {
      state.instruction = `${upcomingTurn.label} now`;
    } else {
      state.instruction = `${upcomingTurn.label} in ${roundTurnMetres(dTurn)} m`;
    }
    state.subline = `${formatDistance(distAlongPath)} to ${nextStop.name}`;
    state.turnType = upcomingTurn.type;
  } else {
    state.instruction = `Head to ${nextStop.name}`;
    state.subline = `${formatDistance(distAlongPath)} along the path`;
    state.turnType = 'straight';
  }

  // Arrival check: within max(18 m, half of GPS accuracy, capped at 30 m)
  if (state.arrivedStopIdx == null && nextStop) {
    const arrivalRadius = Math.min(30, Math.max(18, (state.accuracy || 0) * 0.5));
    const isFinish = !!nextStop.finish || state.nextStopIdx === stops.length - 1;
    const progressNearStop = state.progressM >= nextStopDist - Math.max(65, arrivalRadius * 2.2);
    const finishReady = !isFinish || state.progressM >= wd.totalDist * 0.72;
    const reachedByStraight = straightToStop <= arrivalRadius && progressNearStop && finishReady;
    // Some landmarks stand back from the path, so allow for that distance
    const stopOffPathM = haversine(sampleRoute(wd, nextStopDist), nextStop);
    const reachedByRoute = state.hasLockedRoute && distAlongPath <= Math.min(arrivalRadius, 20) && straightToStop <= stopOffPathM + arrivalRadius + 12 && finishReady;

    if (reachedByStraight || reachedByRoute) {
      triggerArrival(state.nextStopIdx);
    }
  }
}

function triggerArrival(stopIdx) {
  const stop = state.walk?.stops?.[stopIdx];
  if (!stop) return;

  state.arrivedStopIdx = stopIdx;
  state.visitedStops.add(stopIdx);

  if (state.simulated) {
    state.simPaused = true;
    updatePracticePills();
  }

  if (navigator.userActivation?.hasBeenActive && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate([35, 30, 55]);
    } catch (_) {
      // Vibration is optional.
    }
  }

  openArrivalSheet(stopIdx);
}

/* --------------------------------------------------------------- picker UI */

function renderPicker() {
  const grid = $('picker-grid');
  grid.innerHTML = '';

  state.walks.forEach((walk) => {
    const btn = document.createElement('button');
    btn.className = 'trail-card';
    btn.type = 'button';
    btn.setAttribute('role', 'listitem');
    btn.dataset.walk = walk.id;

    btn.innerHTML = `
      <div class="trail-card-media">
        <img src="walks/${walk.id}_small.webp" alt="${walk.title} map preview">
        <div class="trail-card-scrim"></div>
        <span class="trail-transport-badge">
          ${transportSvg(walk.transport)}
          <span>${walk.transport}</span>
        </span>
      </div>
      <div class="trail-card-body">
        <h2 class="trail-card-title">${walk.title}</h2>
        <div class="trail-meta-row">
          <span class="meta-chip">${formatKmAndMiles(walk.distanceM)}</span>
          <span class="meta-chip meta-chip-soft">${walk.walkTime}</span>
        </div>
        <p class="trail-getting-there">${walk.gettingThere}</p>
      </div>
    `;

    btn.addEventListener('click', () => {
      updateUrlParams({ walk: walk.id, sim: null, speed: null, at: null });
      openWalk(walk.id, { sim: false, atM: 0, showStart: true });
    });

    grid.appendChild(btn);
  });
}

function updateUrlParams(changes) {
  try {
    const url = new URL(window.location.href);
    Object.entries(changes).forEach(([k, v]) => {
      if (v == null || v === '') url.searchParams.delete(k);
      else url.searchParams.set(k, String(v));
    });
    window.history.replaceState({}, '', url.toString());
  } catch (_) {
    // Ignore history updates on restricted origins.
  }
}

/* ------------------------------------------------------------ walk session */

function openWalk(walkId, options = {}) {
  const walk = state.walks.find((w) => w.id === walkId) || state.walks[0];
  if (!walk) return;

  stopAllSensors();
  stopSpeech();
  closeAllModals();

  state.walk = walk;
  state.walkData = prepareWalkData(walk);
  state.started = false;
  state.simulated = !!options.sim;
  state.simPaused = false;
  state.simSpeed = options.speed && Number.isFinite(options.speed) && options.speed > 0
    ? options.speed
    : DEFAULT_SIM_SPEED;
  state.following = true;

  state.position = null;
  state.rawPosition = null;
  state.prevGpsPos = null;
  state.prevGpsTime = 0;
  state.speedMps = 0;
  state.accuracy = null;
  state.heading = 0;
  state.hasCompass = false;
  state.hasPhonePitch = false;
  state.pitchDownDeg = DEFAULT_PITCH_DOWN_DEG;

  const startAt = clamp(Number(options.atM) || 0, 0, state.walkData.totalDist);
  state.simDistM = startAt;
  state.progressM = startAt;
  state.maxProgressM = startAt;
  state.hasLockedRoute = state.simulated || startAt > 0;
  state.offTrailM = 0;
  state.snappedPoint = sampleRoute(state.walkData, startAt);
  state.arrivedStopIdx = null;
  state.complete = false;

  // Pick next stop strictly along the route ahead of startAt
  state.visitedStops = new Set([0]);
  let nextIdx = 1;
  for (let i = 1; i < walk.stops.length; i += 1) {
    if (state.walkData.stopDists[i] < startAt - 2) {
      state.visitedStops.add(i);
      nextIdx = Math.min(i + 1, walk.stops.length - 1);
    } else {
      nextIdx = i;
      break;
    }
  }
  state.nextStopIdx = nextIdx;

  // Set images and titles
  $('map-image').src = walk.map;
  $('map-image').alt = `${walk.title} illustrated map`;
  $('minimap-image').src = walk.map;
  $('stops-drawer-title').textContent = walk.title;
  document.title = `${walk.title} | Mo360 Immersive Tours`;

  buildMapStopMarkers();
  buildProgressDots();
  routeDirty = true;

  setView(options.initialView === 'camera' ? 'camera' : 'map');

  if (state.simulated) {
    startPracticeMode(startAt);
  } else {
    frameEntireRoute(true);
    evaluateNavigation();
    refreshUI();
    if (options.showStart !== false) {
      openStartSheet(walk);
    }
  }
}

function openStartSheet(walk) {
  $('start-title').textContent = walk.title;
  $('start-stats').innerHTML = `
    <span class="meta-chip">${formatKmAndMiles(walk.distanceM)}</span>
    <span class="meta-chip meta-chip-soft">${walk.walkTime}</span>
  `;
  $('start-getting-there').textContent = walk.gettingThere;
  $('start-best-days').textContent = walk.bestDays || '';
  $('start-backdrop').classList.remove('hidden');
}

function closeAllModals() {
  $('start-backdrop').classList.add('hidden');
  $('arrival-backdrop').classList.add('hidden');
  $('stop-detail-backdrop').classList.add('hidden');
  $('stops-drawer-backdrop').classList.add('hidden');
}

function startPracticeMode(atMetres = 0) {
  stopLiveGpsAndCompass();
  $('start-backdrop').classList.add('hidden');
  state.started = true;
  state.simulated = true;
  state.simPaused = false;
  state.simDistM = clamp(atMetres, 0, state.walkData.totalDist);
  state.progressM = state.simDistM;
  state.maxProgressM = state.simDistM;
  state.hasLockedRoute = true;
  state.accuracy = 6;

  const pt = sampleRoute(state.walkData, state.simDistM);
  const ahead = sampleRoute(state.walkData, Math.min(state.walkData.totalDist, state.simDistM + 10));
  state.position = { lat: pt.lat, lon: pt.lon };
  state.heading = bearing(pt, ahead);
  state.snappedPoint = pt;
  state.offTrailM = 0;

  updatePracticePills();
  routeDirty = true;
  evaluateNavigation();
  if (state.view === 'camera') {
    updateMiniMap();
    syncArScene(performance.now());
  } else {
    centerMapOn(pt.x, pt.y, Math.max(getMapBounds().minScale * 1.45, 0.72), true);
  }
  refreshUI();
}

async function startRealWalk() {
  $('start-backdrop').classList.add('hidden');
  state.started = true;
  state.simulated = false;
  state.simPaused = false;
  updatePracticePills();

  // Request motion/compass permission directly on the Start walk tap (iOS)
  await requestOrientationSensors();

  // Request location on the Start walk tap
  startLiveGps();

  // Request rear camera permission only on this tap, then release until Camera view opens
  await primeCameraPermission();

  evaluateNavigation();
  refreshUI();
}

function updatePracticePills() {
  const show = state.simulated;
  $('practice-pill-map').classList.toggle('hidden', !show);
  $('practice-pill-cam').classList.toggle('hidden', !show);
  const icon = pauseIconSvg(state.simPaused);
  const label = state.simPaused ? 'Resume practice walk' : 'Pause practice walk';
  $('btn-sim-pause-map').innerHTML = icon;
  $('btn-sim-pause-map').setAttribute('aria-label', label);
  $('btn-sim-pause-cam').innerHTML = icon;
  $('btn-sim-pause-cam').setAttribute('aria-label', label);
}

/* ----------------------------------------------------------- real sensors */

function startLiveGps() {
  if (!navigator.geolocation) {
    state.instruction = 'Location is unavailable on this device';
    refreshUI();
    return;
  }
  if (state.geoWatchId != null) {
    navigator.geolocation.clearWatch(state.geoWatchId);
  }
  state.geoWatchId = navigator.geolocation.watchPosition(
    (pos) => {
      if (state.simulated) return;
      const rawLat = pos.coords.latitude;
      const rawLon = pos.coords.longitude;
      const acc = Number.isFinite(pos.coords.accuracy) ? pos.coords.accuracy : null;
      state.accuracy = acc;

      const now = performance.now();
      const raw = { lat: rawLat, lon: rawLon };
      state.rawPosition = raw;

      // Compute speed and GPS course
      let speed = Number.isFinite(pos.coords.speed) && pos.coords.speed >= 0 ? pos.coords.speed : null;
      let gpsCourse = Number.isFinite(pos.coords.heading) && pos.coords.heading >= 0 ? pos.coords.heading : null;

      if (state.prevGpsPos && now - state.prevGpsTime > 600) {
        const dt = (now - state.prevGpsTime) / 1000;
        const moved = haversine(state.prevGpsPos, raw);
        if (speed == null) speed = moved / dt;
        if (gpsCourse == null && moved > 2.2) gpsCourse = bearing(state.prevGpsPos, raw);
      }
      state.prevGpsPos = raw;
      state.prevGpsTime = now;
      state.speedMps = speed || 0;

      // Smooth GPS position (jump immediately on first fix or large shift)
      if (!state.position || haversine(state.position, raw) > 65) {
        state.position = { ...raw };
      } else {
        const alpha = acc != null && acc > 25 ? 0.22 : 0.42;
        state.position = {
          lat: state.position.lat + (raw.lat - state.position.lat) * alpha,
          lon: state.position.lon + (raw.lon - state.position.lon) * alpha,
        };
      }

      // Blend toward GPS course when walking over 0.8 m/s
      if (state.speedMps > 0.8 && gpsCourse != null) {
        state.heading = state.hasCompass
          ? smoothAngle(state.heading, gpsCourse, 0.28)
          : smoothAngle(state.heading, gpsCourse, 0.55);
      }

      updateRouteProgress(state.position, false);
      rejoinRouteIfLost();
      routeDirty = true;
      evaluateNavigation();
      if (state.following && state.walk) {
        const [x, y] = projectPoint(state.walk, state.position.lat, state.position.lon);
        centerMapOn(x, y, mapCam.scale < getMapBounds().minScale * 1.15 ? getMapBounds().minScale * 1.45 : mapCam.scale, false);
      }
      refreshUI();
    },
    () => {
      if (state.simulated) return;
      if (!state.position) {
        state.instruction = 'Finding you';
        state.subline = 'Allow location access to follow the trail';
        refreshUI();
      }
    },
    { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 },
  );
}

async function requestOrientationSensors() {
  if (typeof DeviceOrientationEvent === 'undefined') return;
  if (typeof DeviceOrientationEvent.requestPermission === 'function') {
    try {
      const res = await DeviceOrientationEvent.requestPermission();
      if (res !== 'granted') return;
    } catch (_) {
      return;
    }
  }
  if (!state.orientationBound) {
    window.addEventListener('deviceorientationabsolute', onDeviceOrientation, true);
    window.addEventListener('deviceorientation', onDeviceOrientation, true);
    state.orientationBound = true;
  }
}

function onDeviceOrientation(event) {
  if (state.simulated) return;

  // Extract magnetic heading
  let h = null;
  if (typeof event.webkitCompassHeading === 'number' && !Number.isNaN(event.webkitCompassHeading)) {
    h = norm(event.webkitCompassHeading);
  } else if (typeof event.alpha === 'number' && (event.type === 'deviceorientationabsolute' || event.absolute === true)) {
    let screenAngle = 0;
    try {
      screenAngle = screen.orientation?.angle ?? window.orientation ?? 0;
    } catch (_) {
      screenAngle = 0;
    }
    h = norm(360 - event.alpha + screenAngle);
  }

  if (h != null) {
    const first = !state.hasCompass;
    state.hasCompass = true;
    const alpha = state.speedMps > 0.8 ? 0.14 : 0.22;
    state.heading = first ? h : smoothAngle(state.heading, h, alpha);
  }

  // Extract phone pitch when held upright in portrait
  if (typeof event.beta === 'number' && !Number.isNaN(event.beta)) {
    const rawDown = clamp(90 - event.beta, -30, 60);
    state.pitchDownDeg = state.hasPhonePitch
      ? state.pitchDownDeg + (rawDown - state.pitchDownDeg) * 0.18
      : rawDown;
    state.hasPhonePitch = true;
  }
}

async function primeCameraPermission() {
  if (!navigator.mediaDevices?.getUserMedia) {
    state.cameraOff = true;
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: 'environment' } },
    });
    if (state.view === 'camera') {
      attachCameraStream(stream);
    } else {
      stream.getTracks().forEach((t) => t.stop());
      state.cameraOff = false;
    }
  } catch (_) {
    state.cameraOff = true;
  }
}

async function startCameraFeed() {
  if (state.cameraStream) {
    updateCameraOffPill();
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    state.cameraActive = false;
    state.cameraOff = true;
    updateCameraOffPill();
    return;
  }

  const attempts = [
    { audio: false, video: { facingMode: { exact: 'environment' } } },
    { audio: false, video: { facingMode: 'environment' } },
    { audio: false, video: true },
  ];

  for (const constraints of attempts) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      if (state.view !== 'camera') {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      await attachCameraStream(stream);
      return;
    } catch (_) {
      // Try fallback camera constraint.
    }
  }

  state.cameraActive = false;
  state.cameraOff = true;
  $('ar-video').classList.add('hidden');
  updateCameraOffPill();
}

async function attachCameraStream(stream) {
  state.cameraStream = stream;
  const video = $('ar-video');
  video.srcObject = stream;
  try {
    await video.play();
    state.cameraActive = true;
    state.cameraOff = false;
    video.classList.remove('hidden');
  } catch (_) {
    state.cameraActive = false;
    state.cameraOff = true;
    video.classList.add('hidden');
  }
  updateCameraOffPill();
}

function stopCameraFeed() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((t) => t.stop());
    state.cameraStream = null;
  }
  const video = $('ar-video');
  if (video) {
    video.srcObject = null;
    video.classList.add('hidden');
  }
  state.cameraActive = false;
}

function updateCameraOffPill() {
  const showOff = state.view === 'camera' && !state.cameraActive;
  $('cam-off-pill').classList.toggle('hidden', !showOff);
}

function stopLiveGpsAndCompass() {
  if (state.geoWatchId != null && navigator.geolocation) {
    navigator.geolocation.clearWatch(state.geoWatchId);
    state.geoWatchId = null;
  }
  if (state.orientationBound) {
    window.removeEventListener('deviceorientationabsolute', onDeviceOrientation, true);
    window.removeEventListener('deviceorientation', onDeviceOrientation, true);
    state.orientationBound = false;
  }
}

function stopAllSensors() {
  stopLiveGpsAndCompass();
  stopCameraFeed();
}

/* ------------------------------------------------------------ view control */

function setView(name) {
  if (!['picker', 'map', 'camera'].includes(name)) return;
  if (name !== 'picker' && !state.walk && state.walks.length) {
    openWalk(state.walks[0].id, { sim: false, showStart: false });
    if (name === 'camera') {
      setView('camera');
    }
    return;
  }

  state.view = name;
  $('app').dataset.view = name;
  $('view-picker').classList.toggle('hidden', name !== 'picker');
  $('view-map').classList.toggle('hidden', name !== 'map');
  $('view-camera').classList.toggle('hidden', name !== 'camera');

  if (name === 'picker') {
    stopAllSensors();
    stopSpeech();
    closeAllModals();
    document.title = 'Mo360 Immersive Tours';
    return;
  }

  if (name === 'map') {
    stopCameraFeed();
    applyMapTransform();
    refreshUI();
  } else if (name === 'camera') {
    $('start-backdrop').classList.add('hidden');
    initThreeIfNeeded();
    resizeThree();
    updateCameraOffPill();
    startCameraFeed();
    updateMiniMap();
    syncArScene(performance.now());
    refreshUI();
  }
}

/* ----------------------------------------------------------- map rendering */

function getMapBounds() {
  const vp = $('map-viewport');
  const vpW = vp.clientWidth || window.innerWidth || 390;
  const vpH = vp.clientHeight || window.innerHeight || 844;
  const mapW = state.walk?.mapSize?.[0] || 1600;
  const mapH = state.walk?.mapSize?.[1] || 1300;
  const minScale = Math.max(vpW / mapW, vpH / mapH);
  const maxScale = Math.max(minScale * 5.2, 3.2);
  return { vpW, vpH, mapW, mapH, minScale, maxScale };
}

function clampMapCam(tx, ty, scale) {
  const { vpW, vpH, mapW, mapH, minScale, maxScale } = getMapBounds();
  const s = clamp(scale, minScale, maxScale);
  const minTx = vpW - mapW * s;
  const minTy = vpH - mapH * s;
  return {
    tx: clamp(tx, minTx, 0),
    ty: clamp(ty, minTy, 0),
    scale: s,
  };
}

function applyMapTransform() {
  const clamped = clampMapCam(mapCam.tx, mapCam.ty, mapCam.scale);
  mapCam.tx = clamped.tx;
  mapCam.ty = clamped.ty;
  mapCam.scale = clamped.scale;
  $('map-world').style.transform = `translate3d(${mapCam.tx.toFixed(2)}px, ${mapCam.ty.toFixed(2)}px, 0) scale(${mapCam.scale.toFixed(5)})`;
}

function centerMapOn(mapX, mapY, desiredScale, immediate = false) {
  const { vpW, vpH, minScale, maxScale } = getMapBounds();
  const s = clamp(desiredScale || mapCam.scale, minScale, maxScale);
  // Keep user slightly above vertical centre to leave clear room for the bottom sheet
  const anchorY = vpH * 0.43;
  const clamped = clampMapCam(vpW * 0.5 - mapX * s, anchorY - mapY * s, s);
  mapCam.targetTx = clamped.tx;
  mapCam.targetTy = clamped.ty;
  mapCam.targetScale = clamped.scale;
  if (immediate || prefersReducedMotion()) {
    mapCam.tx = clamped.tx;
    mapCam.ty = clamped.ty;
    mapCam.scale = clamped.scale;
    mapCam.animating = false;
    applyMapTransform();
  } else {
    mapCam.animating = true;
  }
}

function frameEntireRoute(immediate = true) {
  const wd = state.walkData;
  if (!wd || !wd.routePts.length) return;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  wd.routePts.forEach((p) => {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  });
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const { vpW, vpH, minScale } = getMapBounds();
  const fitW = (vpW * 0.82) / Math.max(200, maxX - minX);
  const fitH = (vpH * 0.58) / Math.max(200, maxY - minY);
  const s = Math.max(minScale, Math.min(fitW, fitH));
  centerMapOn(cx, cy, s, immediate);
}

function buildMapStopMarkers() {
  const stops = state.walk?.stops || [];
  const mainLayer = $('stops-layer');
  const miniLayer = $('mini-stops-layer');
  mainLayer.innerHTML = '';
  miniLayer.innerHTML = '';

  const ns = 'http://www.w3.org/2000/svg';

  stops.forEach((stop, idx) => {
    // Avoid drawing a duplicate overlapping pin for finish (same spot as stop 1) unless it is the active next stop
    const [x, y] = stop.disc;

    const g = document.createElementNS(ns, 'g');
    g.setAttribute('class', 'map-stop-group');
    g.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
    g.dataset.stopIdx = String(idx);

    const hit = document.createElementNS(ns, 'circle');
    hit.setAttribute('class', 'map-stop-hit');
    hit.setAttribute('r', '28');

    const ring = document.createElementNS(ns, 'circle');
    ring.setAttribute('class', 'map-stop-ring');
    ring.setAttribute('r', '24');

    const disc = document.createElementNS(ns, 'circle');
    disc.setAttribute('class', 'map-stop-disc');
    disc.setAttribute('r', '17');
    const txt = document.createElementNS(ns, 'text');
    txt.setAttribute('class', 'map-stop-num');
    txt.textContent = String(stop.finish ? 1 : stop.n);

    g.append(hit, ring, disc, txt);
    g.addEventListener('click', (e) => {
      if (dragMoved) return;
      e.stopPropagation();
      openStopDetail(idx);
    });
    mainLayer.appendChild(g);
    miniLayer.appendChild(g.cloneNode(true));
  });
}

function pointsToSvgPath(points) {
  if (points.length < 2) return '';
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length; i += 1) {
    d += ` L ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)}`;
  }
  return d;
}

function sliceRoutePoints(startM, endM) {
  const wd = state.walkData;
  if (!wd || endM <= startM + 0.5) return [];
  const out = [sampleRoute(wd, startM)];
  const pts = wd.routePts;
  for (let i = 0; i < pts.length; i += 1) {
    if (pts[i].cumDist > startM && pts[i].cumDist < endM) {
      out.push(pts[i]);
    }
  }
  out.push(sampleRoute(wd, endM));
  return out;
}

function renderRouteOverlays() {
  if (!state.walkData) return;
  const wd = state.walkData;
  const nextStopDist = wd.stopDists[state.nextStopIdx] ?? wd.totalDist;
  const drawKey = `${state.walk.id} ${state.nextStopIdx} ${Math.round(state.progressM)}`;
  routeDirty = false;
  if ($('route-layer').dataset.drawKey === drawKey) return;
  $('route-layer').dataset.drawKey = drawKey;

  const walkedPts = sliceRoutePoints(0, state.progressM);
  const aheadPts = sliceRoutePoints(state.progressM, nextStopDist);
  const futurePts = sliceRoutePoints(nextStopDist, wd.totalDist);

  const walkedPath = pointsToSvgPath(walkedPts);
  const aheadPath = pointsToSvgPath(aheadPts);
  const futurePath = pointsToSvgPath(futurePts);

  const html = `
    ${futurePath ? `<path class="route-future-hint" d="${futurePath}"/>` : ''}
    ${walkedPath ? `<path class="route-walked-casing" d="${walkedPath}"/><path class="route-walked-line" d="${walkedPath}"/>` : ''}
    ${aheadPath ? `<path class="route-ahead-casing" d="${aheadPath}"/><path class="route-ahead-dash" d="${aheadPath}"/>` : ''}
  `;

  $('route-layer').innerHTML = html;
  $('mini-route-layer').innerHTML = html;
}

function updateUserMarkersOnMaps() {
  const userLayer = $('user-layer');
  const miniUser = $('mini-user-layer');

  if (!state.position || !state.walk) {
    userLayer.classList.add('hidden');
    miniUser.classList.add('hidden');
    return;
  }

  const [x, y] = projectPoint(state.walk, state.position.lat, state.position.lon);
  userLayer.classList.remove('hidden');
  userLayer.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);

  // Accuracy ring sized truly in metres
  const accM = state.accuracy != null ? state.accuracy : 8;
  const mPerPx = state.walk.metresPerPx || 1;
  const accRadiusPx = clamp(accM / mPerPx, 6, 420);
  $('user-acc-ring').setAttribute('r', accRadiusPx.toFixed(1));

  // Light cone points where the phone faces (0 deg = north = -y in SVG)
  const headingStr = `rotate(${norm(state.heading).toFixed(1)})`;
  $('user-cone-group').setAttribute('transform', headingStr);

  miniUser.classList.remove('hidden');
  miniUser.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);
  $('mini-user-cone-group').setAttribute('transform', headingStr);
}

function updateMiniMap() {
  if (!state.walk || state.view !== 'camera') return;
  const vp = $('minimap-viewport');
  const vpW = vp.clientWidth || Math.min(window.innerWidth, 430);
  const vpH = vp.clientHeight || 220;
  const mapW = state.walk.mapSize?.[0] || 1600;
  const mapH = state.walk.mapSize?.[1] || 1300;
  const minScale = Math.max(vpW / mapW, vpH / mapH);
  const scale = Math.max(minScale * 1.55, 0.52);

  let focusX = mapW / 2;
  let focusY = mapH / 2;
  if (state.position) {
    [focusX, focusY] = projectPoint(state.walk, state.position.lat, state.position.lon);
  } else if (state.walkData?.routePts?.length) {
    focusX = state.walkData.routePts[0].x;
    focusY = state.walkData.routePts[0].y;
  }

  const tx = clamp(vpW * 0.5 - focusX * scale, vpW - mapW * scale, 0);
  const ty = clamp(vpH * 0.46 - focusY * scale, vpH - mapH * scale, 0);
  miniCam.tx = tx;
  miniCam.ty = ty;
  miniCam.scale = scale;
  $('minimap-world').style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
}

/* ----------------------------------------------------------- gestures */

function bindMapGestures() {
  const vp = $('map-viewport');

  vp.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.map-stop-group')) {
      dragMoved = false;
      return;
    }
    vp.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    dragMoved = false;
    mapCam.animating = false;

    if (pointers.size === 2) {
      const pts = [...pointers.values()];
      lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      lastPinchMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
    }
  });

  vp.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    const prev = pointers.get(e.pointerId);
    const curr = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, curr);

    if (pointers.size === 1) {
      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      if (Math.hypot(dx, dy) > 2) dragMoved = true;
      if (dragMoved) setFollowing(false);
      mapCam.tx += dx;
      mapCam.ty += dy;
      applyMapTransform();
    } else if (pointers.size === 2) {
      const pts = [...pointers.values()];
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      if (lastPinchDist > 10 && lastPinchMid) {
        dragMoved = true;
        setFollowing(false);
        const factor = dist / lastPinchDist;
        zoomMapAround(mid.x, mid.y, mapCam.scale * factor, mid.x - lastPinchMid.x, mid.y - lastPinchMid.y);
      }
      lastPinchDist = dist;
      lastPinchMid = mid;
    }
  });

  const endPointer = (e) => {
    if (!pointers.has(e.pointerId)) return;
    const released = pointers.get(e.pointerId);
    pointers.delete(e.pointerId);

    if (pointers.size < 2) {
      lastPinchDist = 0;
      lastPinchMid = null;
    }

    // Double tap zoom
    if (!dragMoved && pointers.size === 0 && released) {
      const now = performance.now();
      if (lastTapPos && now - lastTapTime < 300 && Math.hypot(released.x - lastTapPos.x, released.y - lastTapPos.y) < 32) {
        const { minScale, maxScale } = getMapBounds();
        const nextScale = mapCam.scale > maxScale * 0.65 ? minScale * 1.1 : Math.min(maxScale, mapCam.scale * 1.75);
        setFollowing(false);
        animateZoomAround(released.x, released.y, nextScale);
        lastTapTime = 0;
        lastTapPos = null;
      } else {
        lastTapTime = now;
        lastTapPos = released;
      }
    }
  };

  vp.addEventListener('pointerup', endPointer);
  vp.addEventListener('pointercancel', endPointer);

  vp.addEventListener('wheel', (e) => {
    e.preventDefault();
    setFollowing(false);
    mapCam.animating = false;
    const factor = Math.exp(-e.deltaY * 0.0016);
    zoomMapAround(e.clientX, e.clientY, mapCam.scale * factor, 0, 0);
  }, { passive: false });
}

function zoomMapAround(screenX, screenY, newScale, panDx, panDy) {
  const rect = $('map-viewport').getBoundingClientRect();
  const lx = screenX - rect.left;
  const ly = screenY - rect.top;
  const mapX = (lx - mapCam.tx) / mapCam.scale;
  const mapY = (ly - mapCam.ty) / mapCam.scale;
  const { minScale, maxScale } = getMapBounds();
  const s = clamp(newScale, minScale, maxScale);
  const clamped = clampMapCam(lx - mapX * s + panDx, ly - mapY * s + panDy, s);
  mapCam.tx = clamped.tx;
  mapCam.ty = clamped.ty;
  mapCam.scale = clamped.scale;
  applyMapTransform();
}

function animateZoomAround(screenX, screenY, newScale) {
  const rect = $('map-viewport').getBoundingClientRect();
  const lx = screenX - rect.left;
  const ly = screenY - rect.top;
  const mapX = (lx - mapCam.tx) / mapCam.scale;
  const mapY = (ly - mapCam.ty) / mapCam.scale;
  const { minScale, maxScale } = getMapBounds();
  const s = clamp(newScale, minScale, maxScale);
  const clamped = clampMapCam(lx - mapX * s, ly - mapY * s, s);
  mapCam.targetTx = clamped.tx;
  mapCam.targetTy = clamped.ty;
  mapCam.targetScale = clamped.scale;
  if (prefersReducedMotion()) {
    mapCam.tx = clamped.tx;
    mapCam.ty = clamped.ty;
    mapCam.scale = clamped.scale;
    mapCam.animating = false;
    applyMapTransform();
  } else {
    mapCam.animating = true;
  }
}

function setFollowing(enabled) {
  state.following = enabled;
  $('btn-follow').classList.toggle('is-following', enabled);
}

/* ----------------------------------------------------------- HUD & sheets */

function buildProgressDots() {
  const container = $('progress-dots');
  container.innerHTML = '';
  const stops = state.walk?.stops || [];
  stops.forEach((stop, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'progress-dot';
    btn.setAttribute('aria-label', `Stop ${stop.n}: ${stop.name}`);
    btn.dataset.stopIdx = String(idx);
    btn.addEventListener('click', () => openStopDetail(idx));
    container.appendChild(btn);
  });
}

function setHtml(el, html) {
  if (el.lastHtml === html) return;
  el.lastHtml = html;
  el.innerHTML = html;
}

function refreshUI() {
  if (!state.walk || !state.walkData) return;
  const stops = state.walk.stops;
  const nextStop = stops[state.nextStopIdx] || stops[stops.length - 1];

  // Top nav pills (both MAP and CAMERA views stay in sync)
  const iconHtml = turnSvg(state.turnType);
  setHtml($('nav-turn-icon'), iconHtml);
  $('nav-instruction').textContent = state.instruction;
  $('nav-subline').textContent = state.subline;

  setHtml($('cam-turn-icon'), iconHtml);
  $('cam-instruction').textContent = state.instruction;
  $('cam-subline').textContent = state.subline;

  // GPS accuracy warning when over 30 m
  const weakGps = !state.simulated && state.accuracy != null && state.accuracy > 30;
  const warnText = weakGps ? `GPS accuracy is ${Math.round(state.accuracy)} m, position may drift` : '';
  $('gps-warning-map').textContent = warnText;
  $('gps-warning-map').classList.toggle('hidden', !weakGps);
  $('gps-warning-cam').textContent = warnText;
  $('gps-warning-cam').classList.toggle('hidden', !weakGps);

  // Bottom sheet (MAP view)
  if (state.complete) {
    $('sheet-step-label').textContent = 'Trail finished';
    $('sheet-stop-name').textContent = 'Walk complete';
    $('sheet-stop-meta').textContent = formatKmAndMiles(state.walkData.totalDist);
    $('sheet-art-wrap').classList.add('hidden');
  } else if (nextStop) {
    const dist = state.distToNextStopM ?? 0;
    $('sheet-step-label').textContent = stopLabel(nextStop, stops);
    $('sheet-stop-name').textContent = nextStop.name;
    $('sheet-stop-meta').textContent = `${formatDistance(dist)}, ${formatMinutes(dist)}`;
    const art = getStopArt(state.walk.id, nextStop.name);
    if (art) {
      if ($('sheet-art-img').getAttribute('src') !== art) $('sheet-art-img').src = art;
      $('sheet-art-img').alt = nextStop.name;
      $('sheet-art-wrap').classList.remove('hidden');
    } else {
      $('sheet-art-wrap').classList.add('hidden');
    }
  }

  // Mini-map caption
  if (nextStop && !state.complete) {
    $('minimap-stop-label').textContent = `${nextStop.name}, ${formatDistance(state.distToNextStopM ?? 0)}`;
  } else {
    $('minimap-stop-label').textContent = 'Walk complete';
  }

  // Progress bar and dots
  const pct = state.walkData.totalDist > 0
    ? clamp((state.progressM / state.walkData.totalDist) * 100, 0, 100)
    : 0;
  $('progress-fill').style.width = `${pct.toFixed(1)}%`;

  document.querySelectorAll('#progress-dots .progress-dot').forEach((dot) => {
    const idx = Number(dot.dataset.stopIdx);
    dot.classList.toggle('is-done', state.visitedStops.has(idx));
    dot.classList.toggle('is-current', !state.complete && idx === state.nextStopIdx);
  });

  // Update stop pins on map overlay and mini-map
  document.querySelectorAll('.map-stop-group').forEach((g) => {
    const idx = Number(g.dataset.stopIdx);
    const stop = stops[idx];
    const isFinishDup = !!stop?.finish && state.nextStopIdx !== idx && !state.complete;
    g.classList.toggle('hidden', isFinishDup);
    g.classList.toggle('is-done', state.visitedStops.has(idx));
    g.classList.toggle('is-next', !state.complete && idx === state.nextStopIdx);
  });

  if (routeDirty) renderRouteOverlays();
  updateUserMarkersOnMaps();
  if (state.view === 'camera') updateMiniMap();
}

function openArrivalSheet(stopIdx) {
  const stop = state.walk?.stops?.[stopIdx];
  if (!stop) return;

  stopSpeech();
  const isFinish = !!stop.finish || stopIdx === state.walk.stops.length - 1;
  const art = getStopArt(state.walk.id, stop.name);

  if (art) {
    $('arrival-art-img').src = art;
    $('arrival-art-img').alt = stop.name;
    $('arrival-art-wrap').classList.remove('hidden');
  } else {
    $('arrival-art-wrap').classList.add('hidden');
  }

  if (isFinish) {
    state.complete = true;
    $('arrival-kicker').textContent = 'Trail finished';
    $('arrival-title').textContent = 'Walk complete';
    $('arrival-distance').textContent = `${formatKmAndMiles(state.walkData.totalDist)} walked`;
    $('arrival-distance').classList.remove('hidden');
    $('arrival-fact').textContent = stop.fact;
    $('btn-arrival-next').textContent = 'Choose another trail';
    $('btn-arrival-stay').classList.remove('hidden');
  } else {
    const nextStop = state.walk.stops[stopIdx + 1];
    $('arrival-kicker').textContent = stopLabel(stop, state.walk.stops);
    $('arrival-title').textContent = stop.name;
    $('arrival-distance').classList.add('hidden');
    $('arrival-fact').textContent = stop.fact;
    $('btn-arrival-next').textContent = nextStop ? `Walk to ${nextStop.name}` : 'Walk complete';
    $('btn-arrival-stay').classList.add('hidden');
  }

  $('arrival-backdrop').classList.remove('hidden');
  refreshUI();
}

function onArrivalNextTap() {
  stopSpeech();
  $('arrival-backdrop').classList.add('hidden');

  if (state.complete) {
    updateUrlParams({ walk: null, sim: null, speed: null, at: null });
    setView('picker');
    return;
  }

  if (state.arrivedStopIdx != null && state.arrivedStopIdx < state.walk.stops.length - 1) {
    state.nextStopIdx = state.arrivedStopIdx + 1;
  }
  state.arrivedStopIdx = null;

  if (state.simulated) {
    state.simPaused = false;
    updatePracticePills();
  }

  routeDirty = true;
  evaluateNavigation();
  refreshUI();
}

function openStopDetail(stopIdx) {
  const stop = state.walk?.stops?.[stopIdx];
  if (!stop) return;
  const distM = state.walkData.stopDists[stopIdx] ?? 0;
  const art = getStopArt(state.walk.id, stop.name);

  $('detail-kicker').textContent = `${stopLabel(stop, state.walk.stops)}, ${formatDistance(distM)}`;
  $('detail-title').textContent = stop.name;
  $('detail-fact').textContent = stop.fact;

  if (art) {
    $('detail-art-img').src = art;
    $('detail-art-img').alt = stop.name;
    $('detail-art-wrap').classList.remove('hidden');
  } else {
    $('detail-art-wrap').classList.add('hidden');
  }

  $('stop-detail-backdrop').classList.remove('hidden');
}

function openStopsDrawer() {
  const list = $('stops-drawer-list');
  list.innerHTML = '';
  const stops = state.walk?.stops || [];

  stops.forEach((stop, idx) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stop-row-item';
    if (state.visitedStops.has(idx)) btn.classList.add('is-done');
    if (!state.complete && idx === state.nextStopIdx) btn.classList.add('is-current');

    const distM = state.walkData.stopDists[idx] ?? 0;
    const art = getStopArt(state.walk.id, stop.name);
    const artHtml = art
      ? `<div class="stop-row-art"><img src="${art}" alt=""></div>`
      : '';

    btn.innerHTML = `
      <span class="stop-num-badge">${stop.finish ? 'End' : stop.n}</span>
      ${artHtml}
      <div class="stop-row-copy">
        <div class="stop-row-head">
          <span class="stop-row-name">${stop.name}</span>
          <span class="stop-row-dist">${idx === 0 ? 'Start' : formatDistance(distM)}</span>
        </div>
        <p class="stop-row-fact">${stop.fact}</p>
      </div>
    `;

    btn.addEventListener('click', () => {
      $('stops-drawer-backdrop').classList.add('hidden');
      const [x, y] = projectPoint(state.walk, stop.lat, stop.lon);
      setFollowing(false);
      centerMapOn(x, y, Math.max(mapCam.scale, getMapBounds().minScale * 1.6), false);
      openStopDetail(idx);
    });

    li.appendChild(btn);
    list.appendChild(li);
  });

  $('stops-drawer-backdrop').classList.remove('hidden');
}

/* ------------------------------------------------------- speech synthesis */

function toggleListen() {
  if (state.speaking) {
    stopSpeech();
    return;
  }
  if (!('speechSynthesis' in window)) return;
  const stop = state.walk?.stops?.[state.arrivedStopIdx];
  if (!stop) return;

  try {
    window.speechSynthesis.cancel();
    const spoken = state.complete
      ? `Walk complete. ${stop.name}. ${stop.fact}`
      : `${stop.name}. ${stop.fact}`;
    const utter = new SpeechSynthesisUtterance(spoken);
    utter.lang = 'en-GB';
    const voices = window.speechSynthesis.getVoices();
    const gbVoice = voices.find((v) => /^en-GB/i.test(v.lang))
      || voices.find((v) => /^en/i.test(v.lang));
    if (gbVoice) utter.voice = gbVoice;
    utter.rate = 0.98;
    utter.onend = () => setSpeakingState(false);
    utter.onerror = () => setSpeakingState(false);
    setSpeakingState(true);
    window.speechSynthesis.speak(utter);
  } catch (_) {
    setSpeakingState(false);
  }
}

function stopSpeech() {
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch (_) {
      // Ignore speech cancellation errors.
    }
  }
  setSpeakingState(false);
}

function setSpeakingState(active) {
  state.speaking = active;
  $('btn-listen-label').textContent = active ? 'Stop' : 'Listen';
}

/* ----------------------------------------------------------- three.js AR */

function stopLabel(stop, stops) {
  return stop.finish ? 'Finish' : `Stop ${stop.n} of ${stops.length - 1}`;
}

function createChevronShape(scaleX, scaleY) {
  const s = new THREE.Shape();
  s.moveTo(0, 0.56 * scaleY);
  s.lineTo(0.68 * scaleX, -0.18 * scaleY);
  s.lineTo(0.45 * scaleX, -0.4 * scaleY);
  s.lineTo(0, 0.1 * scaleY);
  s.lineTo(-0.45 * scaleX, -0.4 * scaleY);
  s.lineTo(-0.68 * scaleX, -0.18 * scaleY);
  s.closePath();
  return s;
}

function initThreeIfNeeded() {
  if (threeReady || threeFailed) return;
  const canvas = $('ar-canvas');
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    scene = new THREE.Scene();
    arCamera = new THREE.PerspectiveCamera(58, window.innerWidth / Math.max(1, window.innerHeight), 0.2, 400);
    arCamera.rotation.order = 'YXZ';
    arCamera.position.set(0, CAMERA_HEIGHT_M, 0);

    // Solid raised arrows with a cream rim and a soft light under them, pointing toward -Z (North)
    const glowGeo = new THREE.ShapeGeometry(createChevronShape(1.55, 1.5));
    glowGeo.rotateX(-Math.PI / 2);
    const rimGeo = new THREE.ExtrudeGeometry(createChevronShape(1.2, 1.2), { depth: 0.1, bevelEnabled: false });
    rimGeo.rotateX(-Math.PI / 2);
    const faceGeo = new THREE.ShapeGeometry(createChevronShape(1.0, 1.0));
    faceGeo.rotateX(-Math.PI / 2);
    const flat = (color, solid) => new THREE.MeshBasicMaterial({ color, transparent: true, side: solid ? THREE.FrontSide : THREE.DoubleSide, depthWrite: !!solid });

    chevronPool = [];
    for (let i = 0; i < CHEVRON_POOL_SIZE; i += 1) {
      const group = new THREE.Group();
      const parts = [
        [new THREE.Mesh(glowGeo, flat(0xFFB14A)), 0, 0.3],
        [new THREE.Mesh(rimGeo, [flat(0xFFFDF6, true), flat(0xA85A12, true)]), 0.06, 1],
        [new THREE.Mesh(faceGeo, flat(0xFF9A1F)), 0.175, 1],
      ];
      parts.forEach(([mesh, y], order) => {
        mesh.position.y = y;
        mesh.renderOrder = (CHEVRON_POOL_SIZE - i) * 4 + order;
        group.add(mesh);
      });
      group.visible = false;
      scene.add(group);
      chevronPool.push({ group, parts });
    }

    // Subtle ground ring under the floating landmark marker
    const ringGeo = new THREE.RingGeometry(0.42, 0.62, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xF0B25E,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    stopGroundRing = new THREE.Mesh(ringGeo, ringMat);
    stopGroundRing.visible = false;
    scene.add(stopGroundRing);

    threeReady = true;
    resizeThree();
  } catch (_) {
    threeFailed = true;
    // Still build an off-renderer camera so projection telemetry works cleanly
    arCamera = new THREE.PerspectiveCamera(58, window.innerWidth / Math.max(1, window.innerHeight), 0.2, 400);
    arCamera.rotation.order = 'YXZ';
    arCamera.position.set(0, CAMERA_HEIGHT_M, 0);
  }
}

function resizeThree() {
  const w = window.innerWidth || 390;
  const h = window.innerHeight || 844;
  if (arCamera) {
    arCamera.aspect = w / Math.max(1, h);
    arCamera.updateProjectionMatrix();
  }
  if (renderer) {
    renderer.setSize(w, h, false);
  }
}

function getEffectivePitchDownDeg() {
  return (!state.simulated && state.hasPhonePitch) ? state.pitchDownDeg : DEFAULT_PITCH_DOWN_DEG;
}

function projectWorldToScreen(east, y, north, width, height) {
  const worldVec = new THREE.Vector3(east, y, -north);
  const viewVec = worldVec.clone().applyMatrix4(arCamera.matrixWorldInverse);
  const inFront = viewVec.z < -0.25;
  const ndc = worldVec.clone().project(arCamera);
  const screenX = (ndc.x * 0.5 + 0.5) * width;
  const screenY = (-ndc.y * 0.5 + 0.5) * height;
  const visible = inFront
    && ndc.z >= -1 && ndc.z <= 1
    && ndc.x >= -1 && ndc.x <= 1
    && ndc.y >= -1 && ndc.y <= 1;
  return { screenX, screenY, visible, inFront, ndc };
}

function syncArScene(nowMs = performance.now()) {
  if (!arCamera) initThreeIfNeeded();
  if (!arCamera) return;

  const width = window.innerWidth || 390;
  const height = window.innerHeight || 844;
  if (Math.abs(arCamera.aspect - width / Math.max(1, height)) > 0.01) {
    resizeThree();
  }

  // Orient camera from true magnetic/blended heading and phone pitch
  arCamera.position.set(0, CAMERA_HEIGHT_M, 0);
  arCamera.rotation.y = -rad(state.heading);
  arCamera.rotation.x = -rad(getEffectivePitchDownDeg());
  arCamera.rotation.z = 0;
  arCamera.updateMatrixWorld(true);

  const telemetry = [];
  const wd = state.walkData;
  const userPos = state.position;

  // Hide all pooled chevrons first
  for (let i = 0; i < chevronPool.length; i += 1) {
    chevronPool[i].group.visible = false;
  }

  if (wd && userPos && !state.complete) {
    const maxDist = Math.min(wd.totalDist, state.progressM + CHEVRON_RANGE_M);
    const flowOffset = prefersReducedMotion() ? 0 : ((nowMs * 0.001 * 2.2) % CHEVRON_SPACING_M);
    const wavePhase = nowMs * 0.001 * 2.8;

    let idx = 0;
    for (let step = 0; step < CHEVRON_POOL_SIZE; step += 1) {
      const distAlong = state.progressM + 2.6 + flowOffset + step * CHEVRON_SPACING_M;
      if (distAlong > maxDist) break;

      const pt = sampleRoute(wd, distAlong);
      const aheadDist = Math.min(wd.totalDist, distAlong + 2.4);
      const ptAhead = aheadDist > distAlong + 0.3
        ? sampleRoute(wd, aheadDist)
        : sampleRoute(wd, Math.max(0, distAlong - 2.4));
      const segBearing = aheadDist > distAlong + 0.3
        ? bearing(pt, ptAhead)
        : bearing(ptAhead, pt);

      const en = toEastNorth(userPos.lat, userPos.lon, pt.lat, pt.lon);
      const distFromUser = Math.hypot(en.east, en.north);
      const proj = projectWorldToScreen(en.east, 0.04, en.north, width, height);

      telemetry.push({
        east: Number(en.east.toFixed(2)),
        north: Number(en.north.toFixed(2)),
        screenX: Number(proj.screenX.toFixed(1)),
        screenY: Number(proj.screenY.toFixed(1)),
        visible: proj.visible,
      });

      if (threeReady && idx < chevronPool.length) {
        const item = chevronPool[idx];
        item.group.visible = true;
        item.group.position.set(en.east, 0.04, -en.north);
        item.group.rotation.y = -rad(segBearing);

        const nearFade = clamp((distFromUser - 1.2) / 3.2, 0.15, 1);
        const farFade = clamp(1 - (distFromUser - 18) / (CHEVRON_RANGE_M - 16), 0.08, 1);
        const pulse = prefersReducedMotion() ? 1 : (0.92 + 0.08 * Math.sin(wavePhase - step * 0.65));
        const alpha = nearFade * farFade * pulse;

        item.parts.forEach(([mesh, , strength]) => {
          [].concat(mesh.material).forEach((m) => { m.opacity = strength * alpha; });
        });
        const scale = clamp(0.82 + distFromUser * 0.014, 0.85, 1.35);
        item.group.scale.setScalar(scale);
      }
      idx += 1;
    }

    // Floating landmark marker at the true bearing of the next stop
    const nextStop = wd.walk.stops[state.nextStopIdx];
    const pinEl = $('ar-landmark-pin');

    if (nextStop) {
      const stopEn = toEastNorth(userPos.lat, userPos.lon, nextStop.lat, nextStop.lon);
      const trueDist = Math.hypot(stopEn.east, stopEn.north);
      const unitE = trueDist > 0.1 ? stopEn.east / trueDist : Math.sin(rad(state.heading));
      const unitN = trueDist > 0.1 ? stopEn.north / trueDist : Math.cos(rad(state.heading));
      const clampedDist = clamp(trueDist, 7, 58);
      const pinEast = unitE * clampedDist;
      const pinNorth = unitN * clampedDist;

      if (stopGroundRing) {
        stopGroundRing.visible = true;
        stopGroundRing.position.set(pinEast, 0.05, -pinNorth);
        stopGroundRing.scale.setScalar(clamp(clampedDist * 0.08, 0.7, 2.2));
      }

      const footProj = projectWorldToScreen(pinEast, 0.05, pinNorth, width, height);
      const minimapH = $('ar-minimap-dock')?.clientHeight || 220;

      if (footProj.inFront && footProj.screenX >= 20 && footProj.screenX <= width - 20) {
        const clampedY = clamp(footProj.screenY, 190, Math.max(210, height - minimapH - 10));
        const clampedX = clamp(footProj.screenX, 64, width - 64);
        const pinScale = clamp(1.08 - trueDist / 520, 0.78, 1.08);

        $('pin-name').textContent = nextStop.name;
        $('pin-dist').textContent = formatDistance(state.distToNextStopM ?? trueDist);

        const art = getStopArt(wd.walk.id, nextStop.name);
        if (art) {
          if ($('pin-art-img').getAttribute('src') !== art) {
            $('pin-art-img').src = art;
          }
          $('pin-disc').classList.remove('hidden');
        } else {
          $('pin-disc').classList.add('hidden');
        }

        pinEl.classList.remove('hidden');
        pinEl.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -100%) scale(${pinScale.toFixed(3)})`;
      } else {
        pinEl.classList.add('hidden');
      }
    } else {
      pinEl.classList.add('hidden');
      if (stopGroundRing) stopGroundRing.visible = false;
    }

    // Off-screen path turn pill
    const edgePill = $('ar-edge-pill');
    let aimBearing = state.heading;
    if (state.offTrailM > 28 && state.snappedPoint) {
      aimBearing = bearing(userPos, state.snappedPoint);
    } else {
      const lookPt = sampleRoute(wd, Math.min(wd.totalDist, state.progressM + 14));
      aimBearing = bearing(userPos, lookPt);
    }
    const rel = angleDelta(aimBearing, state.heading);
    if (Math.abs(rel) > 28) {
      const isLeft = rel < 0;
      edgePill.classList.remove('hidden', 'edge-left', 'edge-right');
      edgePill.classList.add(isLeft ? 'edge-left' : 'edge-right');
      $('ar-edge-text').textContent = isLeft ? 'Turn left' : 'Turn right';
      setHtml($('ar-edge-icon'), curvedArrowSvg(isLeft ? 'left' : 'right'));
    } else {
      edgePill.classList.add('hidden');
    }
  } else {
    $('ar-landmark-pin').classList.add('hidden');
    $('ar-edge-pill').classList.add('hidden');
    if (stopGroundRing) stopGroundRing.visible = false;
  }

  state.chevronTelemetry = telemetry;

  if (threeReady && renderer && scene && arCamera) {
    renderer.render(scene, arCamera);
  }
}

/* ----------------------------------------------------------- frame loop */

function tick(now) {
  const dt = lastFrameTime ? Math.min(0.1, (now - lastFrameTime) / 1000) : 0.016;
  lastFrameTime = now;

  // Practice walk smooth 60 fps movement along real route
  if (state.simulated && !state.simPaused && !state.complete && state.arrivedStopIdx == null && state.walkData) {
    const stepM = WALK_SPEED_MPS * state.simSpeed * dt;
    state.simDistM = Math.min(state.walkData.totalDist, state.simDistM + stepM);
    const pt = sampleRoute(state.walkData, state.simDistM);
    const ahead = sampleRoute(state.walkData, Math.min(state.walkData.totalDist, state.simDistM + 12));
    state.position = { lat: pt.lat, lon: pt.lon };

    if (state.simDistM < state.walkData.totalDist - 1) {
      const desiredHeading = bearing(pt, ahead);
      state.heading = smoothAngle(state.heading, desiredHeading, 1 - Math.exp(-7 * dt));
    }

    updateRouteProgress(state.position, false);
    routeDirty = true;
    evaluateNavigation();

    if (state.view === 'map' && state.following) {
      centerMapOn(pt.x, pt.y, mapCam.scale, false);
    }
    refreshUI();
  }

  // Smooth map camera easing
  if (state.view === 'map' && mapCam.animating) {
    const k = 1 - Math.exp(-10 * dt);
    mapCam.tx += (mapCam.targetTx - mapCam.tx) * k;
    mapCam.ty += (mapCam.targetTy - mapCam.ty) * k;
    mapCam.scale += (mapCam.targetScale - mapCam.scale) * k;
    if (
      Math.abs(mapCam.targetTx - mapCam.tx) < 0.35 &&
      Math.abs(mapCam.targetTy - mapCam.ty) < 0.35 &&
      Math.abs(mapCam.targetScale - mapCam.scale) < 0.0005
    ) {
      mapCam.tx = mapCam.targetTx;
      mapCam.ty = mapCam.targetTy;
      mapCam.scale = mapCam.targetScale;
      mapCam.animating = false;
    }
    applyMapTransform();
  }

  // Keep user compass cone smooth on map even between GPS updates
  if (state.view === 'map' && state.position && !state.simulated) {
    updateUserMarkersOnMaps();
  }

  // Render camera AR scene at 60 fps
  if (state.view === 'camera') {
    syncArScene(now);
    updateUserMarkersOnMaps();
    updateMiniMap();
  }

  requestAnimationFrame(tick);
}

/* ----------------------------------------------------------- test API */

function exposeTestApi() {
  window.__walk = {
    state,
    setPosition(lat, lon, acc, heading) {
      if (!state.walk || !state.walkData) return;
      state.position = { lat: Number(lat), lon: Number(lon) };
      if (acc != null && Number.isFinite(Number(acc))) {
        state.accuracy = Number(acc);
      } else if (state.accuracy == null) {
        state.accuracy = 8;
      }
      if (heading != null && Number.isFinite(Number(heading))) {
        state.heading = norm(Number(heading));
      }

      if (state.simulated) {
        // Keep simulated mode consistent when tests override position directly
        const prevSim = state.simulated;
        state.simulated = false;
        updateRouteProgress(state.position, true);
        state.simDistM = state.progressM;
        state.simulated = prevSim;
      } else {
        updateRouteProgress(state.position, true);
      }

      routeDirty = true;
      evaluateNavigation();
      if (state.following) {
        const [x, y] = projectPoint(state.walk, state.position.lat, state.position.lon);
        centerMapOn(x, y, mapCam.scale, true);
      }
      refreshUI();
      if (state.view === 'camera') {
        syncArScene(performance.now());
      }
    },
    project(lat, lon) {
      if (!state.walk) return [0, 0];
      return projectPoint(state.walk, Number(lat), Number(lon));
    },
    screenOf(lat, lon) {
      if (!state.walk) return [0, 0];
      const [x, y] = projectPoint(state.walk, Number(lat), Number(lon));
      if (state.view === 'camera') {
        const rect = $('minimap-viewport').getBoundingClientRect();
        return [rect.left + miniCam.tx + x * miniCam.scale, rect.top + miniCam.ty + y * miniCam.scale];
      }
      const rect = $('map-viewport').getBoundingClientRect();
      return [rect.left + mapCam.tx + x * mapCam.scale, rect.top + mapCam.ty + y * mapCam.scale];
    },
    chevrons() {
      syncArScene(performance.now());
      return state.chevronTelemetry.map((c) => ({ ...c }));
    },
    view(name) {
      setView(name);
    },
  };
}

/* ----------------------------------------------------------- UI wiring */

function bindEvents() {
  bindMapGestures();

  $('btn-back-picker').addEventListener('click', () => {
    updateUrlParams({ walk: null, sim: null, speed: null, at: null });
    setView('picker');
  });

  $('btn-start-back').addEventListener('click', () => {
    updateUrlParams({ walk: null, sim: null, speed: null, at: null });
    setView('picker');
  });

  $('btn-start-walk').addEventListener('click', () => {
    startRealWalk();
  });

  $('btn-practice-walk').addEventListener('click', () => {
    updateUrlParams({ walk: state.walk?.id, sim: 1 });
    startPracticeMode(state.simDistM);
  });

  $('btn-follow').addEventListener('click', () => {
    setFollowing(true);
    if (state.position && state.walk) {
      const [x, y] = projectPoint(state.walk, state.position.lat, state.position.lon);
      centerMapOn(x, y, Math.max(mapCam.scale, getMapBounds().minScale * 1.45), false);
    } else {
      frameEntireRoute(false);
    }
  });

  $('btn-open-camera').addEventListener('click', () => setView('camera'));
  $('btn-cam-to-map').addEventListener('click', () => setView('map'));

  const openMapFromMini = () => setView('map');
  $('ar-minimap-dock').addEventListener('click', openMapFromMini);
  $('ar-minimap-dock').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openMapFromMini();
    }
  });

  $('btn-open-stops').addEventListener('click', () => openStopsDrawer());
  $('btn-stops-close').addEventListener('click', () => $('stops-drawer-backdrop').classList.add('hidden'));
  $('stops-drawer-backdrop').addEventListener('click', (e) => {
    if (e.target === $('stops-drawer-backdrop')) $('stops-drawer-backdrop').classList.add('hidden');
  });

  $('btn-detail-close').addEventListener('click', () => $('stop-detail-backdrop').classList.add('hidden'));
  $('stop-detail-backdrop').addEventListener('click', (e) => {
    if (e.target === $('stop-detail-backdrop')) $('stop-detail-backdrop').classList.add('hidden');
  });

  $('btn-listen').addEventListener('click', toggleListen);
  $('btn-arrival-next').addEventListener('click', onArrivalNextTap);
  $('btn-arrival-stay').addEventListener('click', () => {
    stopSpeech();
    $('arrival-backdrop').classList.add('hidden');
    refreshUI();
  });

  const toggleSimPause = () => {
    if (!state.simulated) return;
    state.simPaused = !state.simPaused;
    updatePracticePills();
  };
  $('btn-sim-pause-map').addEventListener('click', toggleSimPause);
  $('btn-sim-pause-cam').addEventListener('click', toggleSimPause);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      $('stop-detail-backdrop').classList.add('hidden');
      $('stops-drawer-backdrop').classList.add('hidden');
    }
  });

  window.addEventListener('resize', () => {
    if (state.view === 'map') {
      applyMapTransform();
    } else if (state.view === 'camera') {
      resizeThree();
      updateMiniMap();
      syncArScene(performance.now());
    }
  });
}

/* --------------------------------------------------------------- startup */

async function init() {
  bindEvents();
  exposeTestApi();

  try {
    const res = await fetch('./walks/walks.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    state.walks = Array.isArray(data.walks) ? data.walks : [];
  } catch (_) {
    $('picker-grid').innerHTML = '<p class="picker-sub">Could not load walks data. Serve this folder over a local web server.</p>';
    return;
  }

  renderPicker();

  const params = new URLSearchParams(window.location.search);
  const walkId = params.get('walk');
  const sim = params.get('sim') === '1';
  const speedParam = Number(params.get('speed'));
  const atParam = Number(params.get('at'));
  const viewParam = params.get('view');

  if (walkId || sim) {
    const targetId = walkId || state.walks[0]?.id;
    openWalk(targetId, {
      sim,
      speed: Number.isFinite(speedParam) && speedParam > 0 ? speedParam : DEFAULT_SIM_SPEED,
      atM: Number.isFinite(atParam) && atParam >= 0 ? atParam : 0,
      showStart: !sim,
      initialView: viewParam === 'camera' ? 'camera' : 'map',
    });
  } else {
    setView('picker');
  }

  requestAnimationFrame(tick);
}

init();
