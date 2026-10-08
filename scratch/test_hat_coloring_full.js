const fs = require('fs');

const code = fs.readFileSync('js/app.js', 'utf8');

// Test that replacing getHatPatches works smoothly
function buildHatAdjacency(hats) {
  const n = hats.length;
  const adj = Array.from({ length: n }, () => new Set());
  const grid = new Map();
  const cellSize = 5.0;
  function key(x, y) {
    return `${Math.round(x / cellSize)},${Math.round(y / cellSize)}`;
  }

  hats.forEach((h, hIdx) => {
    const pts = h.shape;
    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % pts.length];
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      const k = key(mx, my);
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push({ hIdx, mx, my });
    }
  });

  for (const list of grid.values()) {
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const e1 = list[i];
        const e2 = list[j];
        if (e1.hIdx === e2.hIdx) continue;
        if (Math.hypot(e1.mx - e2.mx, e1.my - e2.my) < 0.5) {
          adj[e1.hIdx].add(e2.hIdx);
          adj[e2.hIdx].add(e1.hIdx);
        }
      }
    }
  }
  return adj.map(s => Array.from(s));
}

function colorHatGraph(n, adj) {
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
      const deg = degrees[v];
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
  return colors;
}

const startIdx = code.indexOf('function getHatPatches() {');
const endIdx = code.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;
let funcCode = code.substring(startIdx, endIdx);

// Patch getHatPatches to include the coloring inside normalizePatch
funcCode = funcCode.replace(
  'return hats.map(h => ({\n        fill: h.fill,\n        shape: h.shape.map(p => ({ x: (p.x - cx) * sc, y: (p.y - cy) * sc }))\n      }));',
  `const normalizedHats = hats.map(h => ({
        fill: h.fill,
        shape: h.shape.map(p => ({ x: (p.x - cx) * sc, y: (p.y - cy) * sc }))
      }));
      const adj = buildHatAdjacency(normalizedHats);
      const colors = colorHatGraph(normalizedHats.length, adj);
      normalizedHats.forEach((h, idx) => {
        h.colorIndex = colors[idx];
      });
      return normalizedHats;`
);

const fn = new Function('buildHatAdjacency', 'colorHatGraph', 'let hatCache = null; return (' + funcCode + ')();');

const t0 = performance.now();
const patches = fn(buildHatAdjacency, colorHatGraph);
const t1 = performance.now();

console.log(`Computed all 4 patches in ${(t1 - t0).toFixed(2)} ms`);
patches.forEach((patch, idx) => {
  const colorCounts = {};
  patch.forEach(h => {
    colorCounts[h.colorIndex] = (colorCounts[h.colorIndex] || 0) + 1;
  });
  console.log(`Patch ${idx} (${patch.length} hats): colors used:`, colorCounts);
});
