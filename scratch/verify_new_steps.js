const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const startIdx = js.indexOf('function getHatPatches() {');
const endIdx = js.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;

let code = js.substring(startIdx, endIdx);
code = code.replace('if (hatCache) return hatCache;', '');
code = code.replace('return hatCache;', 'return { fullNormalizedHats };');
const fn = new Function('let hatCache = null; return (' + code + ')();');
const hats = fn().fullNormalizedHats;

// Canonical 4-hat cluster
const cluster4 = [336, 335, 334, 333];
let avgX = 0, avgY = 0;
cluster4.forEach(idx => {
  let cx = 0, cy = 0;
  hats[idx].shape.forEach(p => { cx += p.x; cy += p.y; });
  avgX += cx / hats[idx].shape.length;
  avgY += cy / hats[idx].shape.length;
});
avgX /= 4; avgY /= 4;

// Shift all hats by (-avgX, -avgY)
const centeredHats = hats.map(h => ({
  fill: h.fill,
  colorIndex: h.colorIndex,
  shape: h.shape.map(p => ({ x: p.x - avgX, y: p.y - avgY }))
}));

// Sort by radial distance from (0,0)
const centers = centeredHats.map(h => {
  let cx = 0, cy = 0;
  for (const p of h.shape) { cx += p.x; cy += p.y; }
  cx /= h.shape.length; cy /= h.shape.length;
  return { cx, cy, dist: Math.hypot(cx, cy), hat: h };
});
centers.sort((a, b) => a.dist - b.dist);
const sortedHats = centers.map(c => c.hat);

const counts = [1, 4, 12, 28, 64, 130, 240, 380, 526];
const patches = counts.map(count => sortedHats.slice(0, count));

console.log('Testing all 9 steps:');
patches.forEach((p, step) => {
  const colors = {};
  p.forEach(h => { colors[h.colorIndex] = (colors[h.colorIndex] || 0) + 1; });
  const maxDist = Math.max(...p.map(h => {
    let cx = 0, cy = 0;
    h.shape.forEach(pt => { cx += pt.x; cy += pt.y; });
    return Math.hypot(cx / h.shape.length, cy / h.shape.length);
  }));
  console.log(`Step ${step} (${p.length.toString().padStart(3)} hats): maxRadius=${maxDist.toFixed(1)}px, colors=`, colors);
});
