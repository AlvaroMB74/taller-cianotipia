const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');
const startIdx = js.indexOf('function getHatPatches() {');
const endIdx = js.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;
const fn = new Function('let hatCache = null; return (' + js.substring(startIdx, endIdx) + ')();');
const patches = fn();
const patch3 = patches[3]; // 526 hats

const centers = patch3.map((h, idx) => {
  let cx = 0, cy = 0;
  h.shape.forEach(p => { cx += p.x; cy += p.y; });
  cx /= h.shape.length; cy /= h.shape.length;
  return { idx, cx, cy, dist: Math.hypot(cx, cy), hat: h, colorIndex: h.colorIndex };
});
centers.sort((a, b) => a.dist - b.dist);

const counts = [1, 4, 12, 28, 64, 130, 240, 380, 526];

counts.forEach((count, step) => {
  const subset = centers.slice(0, count);
  const colorCounts = {};
  subset.forEach(c => {
    colorCounts[c.colorIndex] = (colorCounts[c.colorIndex] || 0) + 1;
  });
  console.log(`Step ${step} (${count.toString().padStart(3)} hats): colors =`, colorCounts);
});
