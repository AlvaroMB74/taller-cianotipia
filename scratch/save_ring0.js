const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const startIdx = js.indexOf('function getHatPatches() {');
const endIdx = js.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;

let code = js.substring(startIdx, endIdx);
code = code.replace('if (hatCache) return hatCache;', '');
code = code.replace('return hatCache;', 'return { fullNormalizedHats };');
const fn = new Function('let hatCache = null; return (' + code + ')();');
const hats = fn().fullNormalizedHats;

// Rainbow palette in app: [ "#2563eb", "#10b981", "#f59e0b", "#ef4444" ]
// Note: 0: Blue, 1: Green, 2: Amber/Yellow/Orange, 3: Red
const palette = ["#2563eb", "#10b981", "#f59e0b", "#ef4444"];

function saveSVG(indices, filename) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  indices.forEach(idx => {
    const h = hats[idx];
    h.shape.forEach(p => {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    });
  });

  const pad = 40;
  const w = maxX - minX + 2 * pad;
  const h = maxY - minY + 2 * pad;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX - pad} ${minY - pad} ${w} ${h}" width="400" height="400" style="background:#fff;">\n`;
  indices.forEach(idx => {
    const h = hats[idx];
    const pts = h.shape.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const col = palette[h.colorIndex % 4];
    svg += `  <polygon points="${pts}" fill="${col}" stroke="#111827" stroke-width="8" stroke-linejoin="round" />\n`;
    let cx = 0, cy = 0;
    h.shape.forEach(p => { cx += p.x; cy += p.y; });
    cx /= h.shape.length; cy /= h.shape.length;
    svg += `  <text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" font-size="20" font-weight="bold" fill="#000" text-anchor="middle" dominant-baseline="middle">${idx} (c${h.colorIndex})</text>\n`;
  });
  svg += `</svg>`;
  fs.writeFileSync(filename, svg, 'utf8');
}

saveSVG([331, 334, 335, 336], 'scratch/ring0.svg');
console.log('Saved ring0.svg with hats [331, 334, 335, 336]');
