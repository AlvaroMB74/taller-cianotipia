const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');
const startIdx = js.indexOf('function getHatPatches() {');
const endIdx = js.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;
const fn = new Function('let hatCache = null; return (' + js.substring(startIdx, endIdx) + ')();');
const patches = fn();

const patch3 = patches[3]; // 526 hats

// Find hat closest to (0,0)
const centers = patch3.map((h, idx) => {
  let cx = 0, cy = 0;
  h.shape.forEach(p => { cx += p.x; cy += p.y; });
  cx /= h.shape.length; cy /= h.shape.length;
  return { idx, cx, cy, dist: Math.hypot(cx, cy), colorIndex: h.colorIndex };
});

centers.sort((a, b) => a.dist - b.dist);
console.log('Top 15 hats closest to center in patch 3:');
centers.slice(0, 15).forEach((c, i) => {
  console.log(`Rank ${i.toString().padStart(2)}: Hat ${c.idx.toString().padStart(3)} | center: (${c.cx.toFixed(1)}, ${c.cy.toFixed(1)}) | dist: ${c.dist.toFixed(1)} | color: ${c.colorIndex}`);
});
