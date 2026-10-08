const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const startIdx = js.indexOf('function getHatPatches() {');
const endIdx = js.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;

let code = js.substring(startIdx, endIdx);
code = code.replace('if (hatCache) return hatCache;', '');
code = code.replace('return hatCache;', 'return { fullNormalizedHats, buildHatAdjacency };');
const fn = new Function('let hatCache = null; return (' + code + ')();');
const { fullNormalizedHats, buildHatAdjacency } = fn();
const hats = fullNormalizedHats;

// The canonical central 4-hat cluster is [333, 334, 335, 336]
const cluster4 = [333, 334, 335, 336];
let avgX = 0, avgY = 0;
cluster4.forEach(idx => {
  let cx = 0, cy = 0;
  hats[idx].shape.forEach(p => { cx += p.x; cy += p.y; });
  avgX += cx / hats[idx].shape.length;
  avgY += cy / hats[idx].shape.length;
});
avgX /= 4; avgY /= 4;

console.log('Center of cluster 4:', avgX, avgY);

// Re-sort all hats by distance to (avgX, avgY)
const sorted = hats.map((h, idx) => {
  let cx = 0, cy = 0;
  h.shape.forEach(p => { cx += p.x; cy += p.y; });
  cx /= h.shape.length; cy /= h.shape.length;
  const dist = Math.hypot(cx - avgX, cy - avgY);
  return { idx, cx, cy, dist, h, isCentral: cluster4.includes(idx) };
});

sorted.sort((a, b) => a.dist - b.dist);

console.log('Top 8 hats when sorted from center of cluster 4:');
sorted.slice(0, 8).forEach((s, i) => {
  console.log(`Rank ${i}: HatIdx=${s.idx}, color=${s.h.colorIndex}, fill=${s.h.fill}, dist=${s.dist.toFixed(1)}, isCentral=${s.isCentral}`);
});
