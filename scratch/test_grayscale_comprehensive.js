const fs = require('fs');

// Create mock canvas and 2D context
function createMockCtx() {
  const calls = [];
  return {
    calls,
    beginPath: () => calls.push({ type: 'beginPath' }),
    closePath: () => calls.push({ type: 'closePath' }),
    moveTo: (x, y) => calls.push({ type: 'moveTo', x, y }),
    lineTo: (x, y) => calls.push({ type: 'lineTo', x, y }),
    arc: (x, y, r, sa, ea) => calls.push({ type: 'arc', x, y, r }),
    rect: (x, y, w, h) => calls.push({ type: 'rect', x, y, w, h }),
    fillRect: (x, y, w, h) => calls.push({ type: 'fillRect', x, y, w, h }),
    strokeRect: (x, y, w, h) => calls.push({ type: 'strokeRect', x, y, w, h }),
    fill: () => calls.push({ type: 'fill' }),
    stroke: () => calls.push({ type: 'stroke' }),
    save: () => calls.push({ type: 'save' }),
    restore: () => calls.push({ type: 'restore' }),
    translate: (x, y) => calls.push({ type: 'translate', x, y }),
    scale: (x, y) => calls.push({ type: 'scale', x, y }),
    rotate: (a) => calls.push({ type: 'rotate', a }),
    getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    setTransform: () => {},
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'round',
    lineJoin: 'round'
  };
}

// Load app code by extracting needed functions or loading in sandbox
const appCode = fs.readFileSync('js/app.js', 'utf8');

// Check that all 8 patterns with solid fills have the grayscale option
const patternsToVerify = [
  { cat: 'tessellation', id: 'regular', ctrl: 'regFill' },
  { cat: 'tessellation', id: 'semiregular', ctrl: 'semiFill' },
  { cat: 'tessellation', id: 'penrose', ctrl: 'penroseStyle' },
  { cat: 'tessellation', id: 'einstein', ctrl: 'hatStyle' },
  { cat: 'geometric', id: 'koch', ctrl: 'kochStyle' },
  { cat: 'geometric', id: 'sierpinski', ctrl: 'sierpinskiStyle' },
  { cat: 'polar', id: 'sunflower', ctrl: 'sunflowerStyle' },
  { cat: 'automata', id: 'wolfram', ctrl: 'wolframStyle' }
];

console.log('Verifying pattern catalog definitions:');
patternsToVerify.forEach(p => {
  const catRegex = new RegExp(`${p.cat}:\\s*{[\\s\\S]*?${p.id}:\\s*{[\\s\\S]*?id:\\s*["']${p.ctrl}["'][\\s\\S]*?options:\\s*\\[([^\\]]+)\\]`, 'g');
  const match = catRegex.exec(appCode);
  if (!match) {
    console.error(`❌ FAILED to find control ${p.ctrl} for ${p.id} in ${p.cat}`);
    process.exit(1);
  }
  const optionsText = match[1];
  if (!optionsText.includes('grayscale')) {
    console.error(`❌ FAILED: ${p.id}.${p.ctrl} does not contain "grayscale" option!`);
    process.exit(1);
  }
  console.log(`  ✅ [${p.cat}/${p.id}] Control '${p.ctrl}' contains 'grayscale' option.`);
});

console.log('\nAll 8 patterns with solid fills have calibrated grayscale options configured.');
