const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');
const startIdx = js.indexOf('function getHatPatches() {');
const endIdx = js.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;
const fn = new Function('let hatCache = null; return (' + js.substring(startIdx, endIdx) + ')();');
const patches = fn();

const patch3 = patches[3]; // 526 hats
console.log('Total hats in patch 3:', patch3.length);

// Calculate center of each hat
const hatDistances = patch3.map((h, idx) => {
  let cx = 0, cy = 0;
  h.shape.forEach(p => { cx += p.x; cy += p.y; });
  cx /= h.shape.length;
  cy /= h.shape.length;
  const dist = Math.hypot(cx, cy);
  return { idx, dist, cx, cy, hat: h };
});

// Sort by distance from center
hatDistances.sort((a, b) => a.dist - b.dist);

console.log('Hats sorted by distance from center:');
[1, 4, 8, 16, 32, 64, 128, 256, 526].forEach(count => {
  const subset = hatDistances.slice(0, count);
  const maxD = subset[subset.length - 1].dist;
  console.log(`Count: ${count.toString().padStart(3)} | Max radius: ${maxD.toFixed(1)} px`);
});
