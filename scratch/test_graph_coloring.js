const fs = require('fs');

const code = fs.readFileSync('js/app.js', 'utf8');
const startIdx = code.indexOf('function getHatPatches() {');
const endIdx = code.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;
const funcCode = code.substring(startIdx, endIdx);

const fn = new Function('let hatCache = null; return (' + funcCode + ')();');
const patches = fn();

function buildAdjacency(hats) {
  const n = hats.length;
  const adj = Array.from({ length: n }, () => new Set());
  
  // Spatial hashing of edge midpoints for fast O(E) lookup
  const grid = new Map();
  const cellSize = 5.0; // 5 px cell
  function key(x, y) {
    const gx = Math.round(x / cellSize);
    const gy = Math.round(y / cellSize);
    return `${gx},${gy}`;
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

  // Check matching midpoints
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

// DSatur algorithm: Degree of Saturation coloring
function colorDSatur(n, adj, maxColors = 4) {
  const colors = new Array(n).fill(-1);
  const degrees = adj.map(neighbors => neighbors.length);
  
  // For each uncolored vertex, track set of colors used by its neighbors
  const neighborColors = Array.from({ length: n }, () => new Set());
  
  for (let step = 0; step < n; step++) {
    // Pick uncolored vertex with max saturation degree (size of neighborColors)
    // Tie-breaker: max uncolored degree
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
    
    // Find lowest available color
    let c = 0;
    while (neighborColors[bestV].has(c)) {
      c++;
    }
    
    colors[bestV] = c;
    
    // Update neighbors
    for (const u of adj[bestV]) {
      neighborColors[u].add(c);
    }
  }
  
  return colors;
}

// Verify coloring
function verifyColoring(n, adj, colors) {
  let conflicts = 0;
  for (let u = 0; u < n; u++) {
    for (const v of adj[u]) {
      if (u < v && colors[u] === colors[v]) {
        conflicts++;
      }
    }
  }
  const uniqueColors = new Set(colors).size;
  const maxColor = Math.max(...colors);
  return { conflicts, uniqueColors, maxColor };
}

for (let pIdx = 0; pIdx < patches.length; pIdx++) {
  const hats = patches[pIdx];
  const adj = buildAdjacency(hats);
  const colors = colorDSatur(hats.length, adj);
  const res = verifyColoring(hats.length, adj, colors);
  console.log(`Patch ${pIdx} (${hats.length} hats): conflicts=${res.conflicts}, uniqueColors=${res.uniqueColors}, maxColorIndex=${res.maxColor}`);
}
