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

// Hat 332 is Red (color 0)
// Hat 335 is Green (color 1)
// Hat 331 is Orange (color 2)

console.log('Hats sharing edge with both 332 and 331:');
hats.forEach((h, idx) => {
  if (adj[332].includes(idx) || adj[331].includes(idx)) {
    let cx = 0, cy = 0;
    h.shape.forEach(p => { cx += p.x; cy += p.y; });
    cx /= h.shape.length; cy /= h.shape.length;
    console.log(`Hat ${idx}: color=${h.colorIndex}, fill=${h.fill}, center=(${cx.toFixed(1)}, ${cy.toFixed(1)}), touches332=${adj[332].includes(idx)}, touches331=${adj[331].includes(idx)}, touches335=${adj[335].includes(idx)}`);
  }
});
