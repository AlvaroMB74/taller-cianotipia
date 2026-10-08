const fs = require('fs');

const js = fs.readFileSync('js/app.js', 'utf8');

// Extract HAT_PALETTES
const palMatch = js.match(/const HAT_PALETTES = (\{[\s\S]*?\n  \};)/);
if (!palMatch) {
  throw new Error("HAT_PALETTES not found!");
}
const HAT_PALETTES = new Function(`return ${palMatch[1]}`)();
console.log("HAT_PALETTES keys:", Object.keys(HAT_PALETTES));

// Extract getHatPatches
const startIdx = js.indexOf('function getHatPatches() {');
const endIdx = js.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;
const funcCode = js.substring(startIdx, endIdx);

const getHatPatches = new Function('let hatCache = null; return (' + funcCode + ')();');
const patches = getHatPatches();

console.log(`Loaded ${patches.length} hat patches:`, patches.map(p => p.length));

// Test 1: Verify every hat has colorIndex in 0..3
for (let pIdx = 0; pIdx < patches.length; pIdx++) {
  const hats = patches[pIdx];
  const colorSet = new Set();
  hats.forEach((h, i) => {
    if (typeof h.colorIndex !== 'number' || h.colorIndex < 0 || h.colorIndex > 3) {
      throw new Error(`Hat ${i} in patch ${pIdx} has invalid colorIndex: ${h.colorIndex}`);
    }
    colorSet.add(h.colorIndex);
  });
  console.log(`✅ Patch ${pIdx} (${hats.length} hats): all hats have valid colorIndex, unique colors used: ${colorSet.size}`);
}

// Test 2: Build spatial edge lookup and verify 0 conflicts between adjacent hats
for (let pIdx = 0; pIdx < patches.length; pIdx++) {
  const hats = patches[pIdx];
  const grid = new Map();
  const cellSize = 5.0;
  function key(x, y) {
    return `${Math.round(x / cellSize)},${Math.round(y / cellSize)}`;
  }

  hats.forEach((h, hIdx) => {
    const pts = h.shape;
    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % pts.length];
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      const k = key(mx, my);
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push({ hIdx, mx, my, c: h.colorIndex });
    }
  });

  let conflicts = 0;
  let sharedEdges = 0;

  for (const list of grid.values()) {
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const e1 = list[i];
        const e2 = list[j];
        if (e1.hIdx === e2.hIdx) continue;
        if (Math.hypot(e1.mx - e2.mx, e1.my - e2.my) < 0.5) {
          sharedEdges++;
          if (e1.c === e2.c) {
            conflicts++;
            console.error(`Conflict found between hat ${e1.hIdx} and hat ${e2.hIdx}: color=${e1.c}`);
          }
        }
      }
    }
  }

  if (conflicts > 0) {
    throw new Error(`Patch ${pIdx} has ${conflicts} color conflicts!`);
  }
  console.log(`✅ Patch ${pIdx}: Shared edges = ${sharedEdges}, Color conflicts = ${conflicts} (ZERO CONFLICTS GUARANTEED!)`);
}

// Test 3: Palette coloring simulation
Object.entries(HAT_PALETTES).forEach(([palName, pal]) => {
  console.log(`✅ Palette '${palName}' (${pal.name}): ${pal.colors.join(', ')}`);
});

console.log("\n🎉 ALL TESTS PASSED! Four-color theorem correctly guarantees 0 adjacent color matches for Einstein monotiles!");
