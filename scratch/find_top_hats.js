const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const startIdx = js.indexOf('function getHatPatches() {');
const endIdx = js.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;

let code = js.substring(startIdx, endIdx);
code = code.replace('if (hatCache) return hatCache;', '');
code = code.replace('return hatCache;', 'return { fullNormalizedHats };');
const fn = new Function('let hatCache = null; return (' + code + ')();');
const hats = fn().fullNormalizedHats;

const centers = hats.map((h, idx) => {
  let cx = 0, cy = 0;
  h.shape.forEach(p => { cx += p.x; cy += p.y; });
  cx /= h.shape.length; cy /= h.shape.length;
  return { idx, cx, cy, dist: Math.hypot(cx, cy), hat: h, fill: h.fill, colorIndex: h.colorIndex };
});

centers.sort((a, b) => a.dist - b.dist);

// In the current sorted list:
// index 0: center (65.5, -13.5) - Orange
// index 1: center (-65.5, 13.5) - Green
// index 2: center (21.1, 86.5) - Red
// index 3: center (-65.5, -86.5) - Blue (hanging at bottom)

console.log('Top 12 hats closest to (0,0):');
centers.slice(0, 12).forEach((c, i) => {
  console.log(`Rank ${i}: HatIdx=${c.idx}, fill=${c.fill}, color=${c.colorIndex}, center=(${c.cx.toFixed(1)}, ${c.cy.toFixed(1)}), dist=${c.dist.toFixed(1)}`);
});
