const fs = require('fs');

function segmentOverlapLength(a, b, c, d) {
  const cross1 = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const cross2 = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x);
  const eps = 1.0;
  const lenAB = Math.hypot(b.x - a.x, b.y - a.y);
  if (lenAB < 1e-4) return 0;
  if (Math.abs(cross1) / lenAB > eps || Math.abs(cross2) / lenAB > eps) return 0;

  const ux = (b.x - a.x) / lenAB;
  const uy = (b.y - a.y) / lenAB;

  const minCD = Math.min((c.x - a.x) * ux + (c.y - a.y) * uy, (d.x - a.x) * ux + (d.y - a.y) * uy);
  const maxCD = Math.max((c.x - a.x) * ux + (c.y - a.y) * uy, (d.x - a.x) * ux + (d.y - a.y) * uy);

  const overlapStart = Math.max(0, minCD);
  const overlapEnd = Math.min(lenAB, maxCD);

  return (overlapEnd - overlapStart > 0.5) ? (overlapEnd - overlapStart) : 0;
}

function buildTrueAdjacency(hats) {
  const n = hats.length;
  const adj = Array.from({ length: n }, () => new Set());
  const edges = [];
  hats.forEach((h, hIdx) => {
    const pts = h.shape;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      edges.push({
        hIdx, a, b,
        minX: Math.min(a.x, b.x) - 1, maxX: Math.max(a.x, b.x) + 1,
        minY: Math.min(a.y, b.y) - 1, maxY: Math.max(a.y, b.y) + 1
      });
    }
  });

  const cellSize = 40.0;
  const grid = new Map();
  function cellKey(gx, gy) { return `${gx},${gy}`; }

  edges.forEach((e) => {
    const minGX = Math.floor(e.minX / cellSize);
    const maxGX = Math.floor(e.maxX / cellSize);
    const minGY = Math.floor(e.minY / cellSize);
    const maxGY = Math.floor(e.maxY / cellSize);

    for (let gx = minGX; gx <= maxGX; gx++) {
      for (let gy = minGY; gy <= maxGY; gy++) {
        const k = cellKey(gx, gy);
        if (!grid.has(k)) grid.set(k, []);
        grid.get(k).push(e);
      }
    }
  });

  for (const cellEdges of grid.values()) {
    for (let i = 0; i < cellEdges.length; i++) {
      const e1 = cellEdges[i];
      for (let j = i + 1; j < cellEdges.length; j++) {
        const e2 = cellEdges[j];
        if (e1.hIdx === e2.hIdx) continue;
        if (adj[e1.hIdx].has(e2.hIdx)) continue;
        if (e1.maxX < e2.minX || e1.minX > e2.maxX || e1.maxY < e2.minY || e1.minY > e2.maxY) continue;

        if (segmentOverlapLength(e1.a, e1.b, e2.a, e2.b) > 0.5) {
          adj[e1.hIdx].add(e2.hIdx);
          adj[e2.hIdx].add(e1.hIdx);
        }
      }
    }
  }
  return adj.map(s => Array.from(s));
}

function colorHatGraph(n, adj) {
  if (n <= 1) return [0];

  for (let seed = 0; seed < 50; seed++) {
    const colors = new Array(n).fill(-1);
    const degrees = adj.map(neighbors => neighbors.length);
    const neighborColors = Array.from({ length: n }, () => new Set());

    for (let step = 0; step < n; step++) {
      let bestV = -1;
      let maxSat = -1;
      let maxDeg = -1;

      for (let v = 0; v < n; v++) {
        if (colors[v] !== -1) continue;
        const sat = neighborColors[v].size;
        const deg = degrees[v] + ((v * 7 + seed * 13) % 5) * 0.1;
        if (sat > maxSat || (sat === maxSat && deg > maxDeg)) {
          maxSat = sat;
          maxDeg = deg;
          bestV = v;
        }
      }

      if (bestV === -1) break;

      let c = 0;
      while (neighborColors[bestV].has(c)) {
        c++;
      }
      colors[bestV] = c;

      for (const u of adj[bestV]) {
        neighborColors[u].add(c);
      }
    }

    if (Math.max(...colors) < 4) {
      return colors;
    }
  }

  // Fallback to min-conflicts if needed
  const colors = new Array(n).fill(0).map((_, i) => i % 4);
  for (let iter = 0; iter < 10000; iter++) {
    const conflicts = [];
    for (let u = 0; u < n; u++) {
      for (const v of adj[u]) {
        if (colors[u] === colors[v]) {
          conflicts.push(u);
          break;
        }
      }
    }
    if (conflicts.length === 0) return colors;
    const pick = conflicts[Math.floor(Math.random() * conflicts.length)];
    const colorConflicts = [0, 0, 0, 0];
    for (const v of adj[pick]) {
      if (colors[v] < 4) colorConflicts[colors[v]]++;
    }
    let minC = 0;
    for (let c = 1; c < 4; c++) {
      if (colorConflicts[c] < colorConflicts[minC]) minC = c;
    }
    colors[pick] = minC;
  }
  return colors;
}

const js = fs.readFileSync('js/app.js', 'utf8');
const startIdx = js.indexOf('function getHatPatches() {');
const endIdx = js.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;
const fn = new Function('let hatCache = null; return (' + js.substring(startIdx, endIdx) + ')();');
const patches = fn();

[0, 1, 2, 3].forEach(pIdx => {
  const hats = patches[pIdx];
  const adj = buildTrueAdjacency(hats);
  const colors = colorHatGraph(hats.length, adj);

  const counts = {};
  colors.forEach(c => { counts[c] = (counts[c] || 0) + 1; });

  let conflicts = 0;
  for (let u = 0; u < hats.length; u++) {
    for (const v of adj[u]) {
      if (u < v && colors[u] === colors[v]) conflicts++;
    }
  }

  console.log(`Patch ${pIdx} (${hats.length} hats): counts=`, counts, `conflicts=${conflicts}`);
});
