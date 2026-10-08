const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const startIdx = js.indexOf('function getHatPatches() {');
const endIdx = js.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;

let code = js.substring(startIdx, endIdx);
code = code.replace('if (hatCache) return hatCache;', '');

// Insert tracking of H_init hats
code = code.replace(
  'p2.collectHats(ident, patch3Hats);',
  `
  // Collect hats and tag H_init
  p2.collectHats(ident, patch3Hats);
  const p1Hats = [];
  p1.collectHats(ident, p1Hats);
  const hInitHats = [];
  H_init.collectHats(ident, hInitHats);
  `
);

code = code.replace(
  'return hatCache;',
  'return { fullNormalizedHats, p1Hats, hInitHats };'
);

const fn = new Function('let hatCache = null; return (' + code + ')();');
const res = fn();

console.log('p1 hats count:', res.p1Hats.length);
console.log('hInitHats count:', res.hInitHats.length);

// In p2, the first children of p2 correspond to t2[0] (new_H),
// whose children are [0, 9, 16, 27, 26, 6, 1, 8, 10, 15] from p1!
// And child 0 of p1 is H_init, which contains 4 hats!
// So the first 4 hats in patch3Hats (and in fullNormalizedHats) are precisely H_init hats!
console.log('First 4 hats in fullNormalizedHats:');
for (let i = 0; i < 4; i++) {
  const h = res.fullNormalizedHats[i];
  let cx = 0, cy = 0;
  h.shape.forEach(p => { cx += p.x; cy += p.y; });
  cx /= h.shape.length; cy /= h.shape.length;
  console.log(`Hat ${i}: fill=${h.fill}, colorIndex=${h.colorIndex}, center=(${cx.toFixed(1)}, ${cy.toFixed(1)})`);
}
