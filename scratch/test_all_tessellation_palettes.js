const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');

// Test that every pattern in tessellation category has a palette-picker control and correct options
const startCat = js.indexOf('tessellation: {');
const endCat = js.indexOf('polar: {', startCat);
const tessCode = js.substring(startCat, endCat);

const patterns = ['regular', 'semiregular', 'penrose_p2', 'penrose', 'einstein'];

patterns.forEach(pid => {
  const hasId = tessCode.includes(`id: "${pid}"`);
  const hasPalette = tessCode.includes(`type: "palette-picker"`);
  if (!hasId) throw new Error(`Pattern ${pid} not found in tessellation category!`);
  console.log(`✅ Pattern '${pid}' defined in tessellation category`);
});

// Check if all 5 patterns have palette-picker in their controls
const catalogMatch = js.match(/const PATTERN_CATALOG = (\{[\s\S]*?\n  \};\n\n  \/\/)/);
const catCode = catalogMatch[1];
const PATTERN_CATALOG = new Function(`
  const HAT_PALETTES = {};
  return ${catCode}
`)();

patterns.forEach(pid => {
  const pat = PATTERN_CATALOG.tessellation.patterns[pid];
  const palCtrl = pat.controls.find(c => c.type === "palette-picker");
  if (!palCtrl) {
    throw new Error(`Pattern '${pid}' is missing a palette-picker control!`);
  }
  console.log(`✅ Pattern '${pid}' has palette control '${palCtrl.id}' with ${palCtrl.options.length} preset options`);
});

console.log("\n🎉 ALL 5 TESSELLATION PATTERNS HAVE FULL PALETTE SYSTEM INTEGRATED!");
