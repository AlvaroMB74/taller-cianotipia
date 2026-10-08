const fs = require('fs');

const code = fs.readFileSync('js/app.js', 'utf8');

// Extract getHatPatches
const startIdx = code.indexOf('function getHatPatches() {');
const endIdx = code.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;
const funcCode = code.substring(startIdx, endIdx);

const fn = new Function('let hatCache = null; return (' + funcCode + ')();');
const patches = fn();

console.log('Patches loaded:', patches.map(p => p.length));

// Let's inspect patch 1 (4 hats) and patch 2 (77 hats)
for (let pIdx = 1; pIdx < patches.length; pIdx++) {
  const hats = patches[pIdx];
  console.log(`\n--- Patch ${pIdx} (${hats.length} hats) ---`);

  // Analyze edges of each hat
  // Hat has 14 vertices
  // For each edge i -> (i+1)%N:
  // length, midpoint, etc.
  
  // Let's check how many edges are shared between pairs of hats
  let sharedMidpoints = 0;
  const edgeMidpoints = [];

  hats.forEach((h, hIdx) => {
    const pts = h.shape;
    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % pts.length];
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      const len = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      edgeMidpoints.push({ hIdx, edgeIdx: i, mx, my, len, p1, p2 });
    }
  });

  // Find pairs with matching midpoints within epsilon
  const adj = Array.from({ length: hats.length }, () => new Set());
  let matches = 0;

  for (let i = 0; i < edgeMidpoints.length; i++) {
    for (let j = i + 1; j < edgeMidpoints.length; j++) {
      const e1 = edgeMidpoints[i];
      const e2 = edgeMidpoints[j];
      if (e1.hIdx === e2.hIdx) continue;
      const dist = Math.hypot(e1.mx - e2.mx, e1.my - e2.my);
      if (dist < 0.5) {
        adj[e1.hIdx].add(e2.hIdx);
        adj[e2.hIdx].add(e1.hIdx);
        matches++;
      }
    }
  }

  const degrees = adj.map(s => s.size);
  const minDeg = Math.min(...degrees);
  const maxDeg = Math.max(...degrees);
  const avgDeg = (degrees.reduce((a, b) => a + b, 0) / hats.length).toFixed(2);
  const isolated = degrees.filter(d => d === 0).length;

  console.log(`Matching midpoints: ${matches}`);
  console.log(`Degrees: min=${minDeg}, max=${maxDeg}, avg=${avgDeg}, isolated=${isolated}`);
}
