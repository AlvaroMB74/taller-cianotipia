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

// Rainbow colors in app: 0: Blue(#2563eb), 1: Green(#10b981), 2: Amber(#f59e0b), 3: Red(#ef4444)
// Or in currentPalette:
// Let's check HAT_PALETTES.rainbow: ["#2563eb", "#10b981", "#f59e0b", "#ef4444"]
// 0: Blue, 1: Green, 2: Amber/Orange, 3: Red
console.log('Colors of hats [331, 332, 335, 336]:');
[331, 332, 335, 336].forEach(idx => {
  console.log(`Hat ${idx}: colorIndex=${hats[idx].colorIndex}`);
});

// In Image 2 (the one user provided):
// The top hat is RED (color 3 in rainbow palette) -> Hat 336 or Hat 332?
// The left hat is GREEN (color 1 in rainbow palette) -> Hat 335?
// The right hat is ORANGE (color 2 in rainbow palette) -> Hat 331?
// The bottom hat is BLUE (color 0 in rainbow palette) -> Hat 332 or Hat 336?

// In Image 1:
// Top-left is RED
// Bottom-left is GREEN
// Middle-right is ORANGE
// Top-right is BLUE!
// Look at Image 1: The 4 central hats are Red, Green, Orange, Blue.
// Notice that the 4 hats in Image 1 form a cluster where:
// - Red is next to Green
// - Green is next to Orange
// - Orange is next to Blue
// - Blue is next to Red!
// They form a 4-cycle / closed tight 4-tile ring!
// Let's find all 4-hat clusters in hats where:
// - They have colors {0, 1, 2, 3}
// - Each hat touches 2 or 3 of the other 4 hats!
// - They form a tight 4-cycle or ring!

const rings = [];
for (let i = 0; i < hats.length; i++) {
  for (let j of adj[i]) {
    if (j <= i) continue;
    for (let k of adj[j]) {
      if (k === i) continue;
      for (let l of adj[k]) {
        if (l === j || l === i) continue;
        if (adj[l].includes(i)) {
          const set4 = [i, j, k, l].sort((a,b) => a - b);
          const key = set4.join(',');
          const colors = new Set(set4.map(idx => hats[idx].colorIndex));
          if (colors.size === 4) {
            let cx = 0, cy = 0;
            set4.forEach(idx => {
              let hx = 0, hy = 0;
              hats[idx].shape.forEach(p => { hx += p.x; hy += p.y; });
              cx += hx / hats[idx].shape.length;
              cy += hy / hats[idx].shape.length;
            });
            cx /= 4; cy /= 4;
            const dist = Math.hypot(cx, cy);
            rings.push({ key, set4, cx, cy, dist });
          }
        }
      }
    }
  }
}

// deduplicate rings
const uniqueRings = [];
const seen = new Set();
rings.forEach(r => {
  if (!seen.has(r.key)) {
    seen.add(r.key);
    uniqueRings.push(r);
  }
});

uniqueRings.sort((a, b) => a.dist - b.dist);
console.log('Tight 4-hat rings with all 4 distinct colors:');
uniqueRings.slice(0, 10).forEach((r, idx) => {
  console.log(`Ring ${idx}: set4=[${r.set4.join(', ')}], colors=[${r.set4.map(i => hats[i].colorIndex).join(', ')}], center=(${r.cx.toFixed(1)}, ${r.cy.toFixed(1)}), dist=${r.dist.toFixed(1)}`);
});
