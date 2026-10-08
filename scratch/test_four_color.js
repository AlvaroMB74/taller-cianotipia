const fs = require('fs');

// Test Kempe chain or simple local search to reduce max color to 3 (which means 4 colors: 0, 1, 2, 3)
const { execSync } = require('child_process');

function segmentOverlapLength(a, b, c, d) {
  const cross1 = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const cross2 = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x);
  const eps = 1.0;
  const lenAB = Math.hypot(b.x - a.x, b.y - a.y);
  if (lenAB < 1e-4) return 0;
  if (Math.abs(cross1) / lenAB > eps || Math.abs(cross2) / lenAB > eps) {
    return 0;
  }

  const ux = (b.x - a.x) / lenAB;
  const uy = (b.y - a.y) / lenAB;

  const tA = 0;
  const tB = lenAB;
  const tC = (c.x - a.x) * ux + (c.y - a.y) * uy;
  const tD = (d.x - a.x) * ux + (d.y - a.y) * uy;

  const minCD = Math.min(tC, tD);
  const maxCD = Math.max(tC, tD);

  const overlapStart = Math.max(tA, minCD);
  const overlapEnd = Math.min(tB, maxCD);

  const overlap = overlapEnd - overlapStart;
  return overlap > 0.5 ? overlap : 0;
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
        hIdx,
        a,
        b,
        minX: Math.min(a.x, b.x) - 1,
        maxX: Math.max(a.x, b.x) + 1,
        minY: Math.min(a.y, b.y) - 1,
        maxY: Math.max(a.y, b.y) + 1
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

// Kempe chain recoloring or min-conflicts for exact 4-color:
function fourColorGraph(n, adj) {
  // Try DSatur with a few tie-breaker seeds or min-conflicts local search
  // Min-conflicts local search is extremely effective for planar 4-coloring
  for (let seed = 0; seed < 50; seed++) {
    const colors = new Array(n).fill(-1);
    const degrees = adj.map(neighbors => neighbors.length);
    const neighborColors = Array.from({ length: n }, () => new Set());
    
    // Sort ordering with small seed perturbation on tie-break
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
    
    const maxC = Math.max(...colors);
    if (maxC < 4) {
      console.log(`Found 4-coloring on seed ${seed}!`);
      return colors;
    }
  }

  // If simple perturbed DSatur hasn't hit 4 colors, do Kempe chain / min-conflicts
  console.log("Perturbed DSatur did not find 4 colors, running min-conflicts repair...");
  // Let's test if min-conflicts finds it
  const colors = new Array(n).fill(0).map((_, i) => i % 4);
  for (let iter = 0; iter < 10000; iter++) {
    // Find conflicting vertices
    const conflicts = [];
    for (let u = 0; u < n; u++) {
      let cCount = 0;
      for (const v of adj[u]) {
        if (colors[u] === colors[v]) cCount++;
      }
      if (cCount > 0) conflicts.push({ u, cCount });
    }
    if (conflicts.length === 0) {
      console.log(`Min-conflicts solved in ${iter} iterations!`);
      return colors;
    }
    // Pick random conflicting vertex
    const pick = conflicts[Math.floor(Math.random() * conflicts.length)].u;
    // Choose color in 0..3 that minimizes conflicts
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

const patch3 = patches[3];
const adj3 = buildTrueAdjacency(patch3);
const t0 = performance.now();
const c3 = fourColorGraph(patch3.length, adj3);
const t1 = performance.now();
console.log(`Solved in ${(t1 - t0).toFixed(2)} ms. Max color index: ${Math.max(...c3)}`);
