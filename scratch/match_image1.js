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
const adj = buildHatAdjacency(hats);

// In Image 1:
// Red hat (color 0 or custom): top-left
// Green hat (color 1): bottom-left
// Orange hat (color 2): bottom-right
// Blue hat (color 3): top-right
// Let's check all 4-hat combinations that have:
// Red hat with color 0, Green hat with color 1, Orange hat with color 2, Blue hat with color 3 (or permutation)
// where Red is above Green (cy_Red < cy_Green in screen coordinates, or cy_Red > cy_Green depending on orientation),
// and Blue is above Orange!

const matches = [];

for (let r = 0; r < hats.length; r++) {
  for (let g of adj[r]) {
    for (let o of adj[g]) {
      if (o === r) continue;
      for (let b of adj[o]) {
        if (b === r || b === g) continue;
        if (adj[r].includes(b) || adj[r].includes(o)) {
          const set4 = [r, g, o, b];
          const colors = [hats[r].colorIndex, hats[g].colorIndex, hats[o].colorIndex, hats[b].colorIndex];
          // Check if colors are all distinct
          if (new Set(colors).size === 4) {
            let cx = 0, cy = 0;
            set4.forEach(idx => {
              let hx = 0, hy = 0;
              hats[idx].shape.forEach(p => { hx += p.x; hy += p.y; });
              cx += hx / hats[idx].shape.length;
              cy += hy / hats[idx].shape.length;
            });
            cx /= 4; cy /= 4;
            const dist = Math.hypot(cx, cy);
            matches.push({ set4, colors, cx, cy, dist });
          }
        }
      }
    }
  }
}

matches.sort((a, b) => a.dist - b.dist);
console.log('Top 10 matched 4-hat clusters:');
matches.slice(0, 10).forEach((m, i) => {
  console.log(`Match ${i}: hats=[${m.set4.join(', ')}], colors=[${m.colors.join(', ')}], center=(${m.cx.toFixed(1)}, ${m.cy.toFixed(1)}), dist=${m.dist.toFixed(1)}`);
});
