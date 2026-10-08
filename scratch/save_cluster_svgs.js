const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const startIdx = js.indexOf('function getHatPatches() {');
const endIdx = js.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;

let code = js.substring(startIdx, endIdx);
code = code.replace('if (hatCache) return hatCache;', '');
code = code.replace('return hatCache;', 'return { fullNormalizedHats };');
const fn = new Function('let hatCache = null; return (' + code + ')();');
const hats = fn().fullNormalizedHats;

const palette = ["#ef4444", "#10b981", "#f59e0b", "#2563eb"]; // 0: Red, 1: Green, 2: Amber, 3: Blue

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
    svg += `  <polygon points="${pts}" fill="${col}" stroke="#111827" stroke-width="6" stroke-linejoin="round" />\n`;
    let cx = 0, cy = 0;
    h.shape.forEach(p => { cx += p.x; cy += p.y; });
    cx /= h.shape.length; cy /= h.shape.length;
    svg += `  <text x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" font-size="20" font-weight="bold" fill="#000" text-anchor="middle" dominant-baseline="middle">${idx} (c${h.colorIndex})</text>\n`;
  });
  svg += `</svg>`;
  fs.writeFileSync(filename, svg, 'utf8');
}

// Save Cluster 0: [336, 335, 333, 334]
saveSVG([336, 335, 333, 334], 'scratch/cluster0.svg');
// Save Cluster 1: [330, 327, 332, 328]
saveSVG([330, 327, 332, 328], 'scratch/cluster1.svg');

// Look at Image 1: In Image 1, let's look at the surrounding hats in Image 1!
// In Image 1, the user took a screenshot of the app zoomed into a specific cluster of 4 hats!
// Let's find out which 4 hats are shown in Image 1 by matching the exact neighbor configuration in Image 1!
