const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const startIdx = js.indexOf('function getHatPatches() {');
const endIdx = js.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;

let code = js.substring(startIdx, endIdx);
code = code.replace('if (hatCache) return hatCache;', '');
code = code.replace('return hatCache;', 'return { fullNormalizedHats };');
const fn = new Function('let hatCache = null; return (' + code + ')();');
const hats = fn().fullNormalizedHats;

// Palette colors
const palette = ["#ef4444", "#10b981", "#f59e0b", "#2563eb"]; // Red, Green, Amber/Orange, Blue

function generateSVG(hatList, filename) {
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-400 -400 800 800" width="800" height="800" style="background:#fff;">\n`;
  hatList.forEach((h, idx) => {
    const pts = h.shape.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const col = palette[h.colorIndex % 4];
    svg += `  <polygon points="${pts}" fill="${col}" stroke="#111827" stroke-width="8" stroke-linejoin="round" />\n`;
    let cx = 0, cy = 0;
    h.shape.forEach(p => { cx += p.x; cy += p.y; });
    cx /= h.shape.length; cy /= h.shape.length;
    svg += `  <text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" font-size="24" font-weight="bold" fill="#000" text-anchor="middle" dominant-baseline="middle">${idx} (c:${h.colorIndex})</text>\n`;
  });
  svg += `</svg>`;
  fs.writeFileSync(filename, svg, 'utf8');
}

// Option A: Current 4 hats [331, 335, 332, 336]
const optA = [hats[331], hats[335], hats[332], hats[336]];
generateSVG(optA, 'scratch/optA.svg');

// Let's test other sets of 4 hats touching 331, 335, 332 or centered at different clusters
// Let's find all sets of 4 contiguous hats with 4 unique colors near center!
const candidateSets = [];
const nearHats = [];
hats.forEach((h, idx) => {
  let cx = 0, cy = 0;
  h.shape.forEach(p => { cx += p.x; cy += p.y; });
  cx /= h.shape.length; cy /= h.shape.length;
  const dist = Math.hypot(cx, cy);
  if (dist < 250) {
    nearHats.push({ idx, dist, h });
  }
});

console.log('Near hats count (<250px):', nearHats.length);
nearHats.forEach(n => console.log(`Idx ${n.idx}: c=${n.h.colorIndex}, fill=${n.h.fill}, dist=${n.dist.toFixed(1)}`));
