const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

const startIdx = js.indexOf('function getHatPatches() {');
const endIdx = js.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;

let code = js.substring(startIdx, endIdx);
code = code.replace('if (hatCache) return hatCache;', '');
code = code.replace('return hatCache;', 'return { fullNormalizedHats, buildHatAdjacency };');
const fn = new Function('let hatCache = null; return (' + code + ')();');
const { fullNormalizedHats, buildHatAdjacency } = fn();

const adj = buildHatAdjacency(fullNormalizedHats);

const clusters = [];

// Every H metatile consists of 1 reflected hat (fill === 1) and 3 direct hats (fill === 0) that surround it!
fullNormalizedHats.forEach((hRef, rIdx) => {
  if (hRef.fill !== 1) return;
  const neighbors = adj[rIdx];
  const directNeighbors = neighbors.filter(idx => fullNormalizedHats[idx].fill === 0);
  
  for (let i = 0; i < directNeighbors.length; i++) {
    for (let j = i + 1; j < directNeighbors.length; j++) {
      for (let k = j + 1; k < directNeighbors.length; k++) {
        const set4 = [rIdx, directNeighbors[i], directNeighbors[j], directNeighbors[k]];
        const colors = new Set(set4.map(idx => fullNormalizedHats[idx].colorIndex));
        if (colors.size === 4) {
          let avgX = 0, avgY = 0;
          set4.forEach(idx => {
            const h = fullNormalizedHats[idx];
            let cx = 0, cy = 0;
            h.shape.forEach(p => { cx += p.x; cy += p.y; });
            avgX += cx / h.shape.length;
            avgY += cy / h.shape.length;
          });
          avgX /= 4; avgY /= 4;
          const dist = Math.hypot(avgX, avgY);
          clusters.push({ rIdx, set4, avgX, avgY, dist });
        }
      }
    }
  }
});

clusters.sort((a, b) => a.dist - b.dist);
console.log('Found canonical H metatile clusters (1 reflected + 3 direct with 4 colors):');
clusters.slice(0, 10).forEach((c, idx) => {
  console.log(`Cluster ${idx}: refHat=${c.rIdx}, set4=[${c.set4.join(', ')}], center=(${c.avgX.toFixed(1)}, ${c.avgY.toFixed(1)}), dist=${c.dist.toFixed(1)}`);
});
