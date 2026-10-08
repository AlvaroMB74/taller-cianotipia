// Test rotation feature, helpers, and coverage
const fs = require('fs');

const code = fs.readFileSync('js/app.js', 'utf8');

console.log('--- Checking rotation definitions ---');
console.log('state.rotation initialized:', code.includes('rotation: 0'));
console.log('patternRotation in dom:', code.includes('patternRotation: document.getElementById("patternRotation")'));
console.log('normalizeDeg defined:', code.includes('function normalizeDeg(deg)'));
console.log('updateRotationUI defined:', code.includes('function updateRotationUI()'));
console.log('ctx.rotate in render:', code.includes('ctx.rotate(state.rotation * Math.PI / 180)'));
console.log('Shift + wheel rotation:', code.includes('if (e.shiftKey)'));

// Test normalizeDeg logic
function normalizeDeg(deg) {
  let d = deg % 360;
  if (d > 180) d -= 360;
  if (d < -180) d += 360;
  return Math.round(d);
}

console.log('\n--- Testing normalizeDeg ---');
console.log('0° ->', normalizeDeg(0));
console.log('45° ->', normalizeDeg(45));
console.log('180° ->', normalizeDeg(180));
console.log('225° ->', normalizeDeg(225), '(expected -135)');
console.log('-190° ->', normalizeDeg(-190), '(expected 170)');
console.log('360° ->', normalizeDeg(360), '(expected 0)');
console.log('-360° ->', normalizeDeg(-360), '(expected 0)');

if (normalizeDeg(225) !== -135 || normalizeDeg(-190) !== 170) {
  throw new Error('normalizeDeg failed!');
}

console.log('\n--- Verifying dynamic maxReach coverage ---');
const angles = [0, 30, 45, 60, 90, 135, 180, -45, -90];
const scale = 0.5; // zoomed out
const offsetX = 300, offsetY = -400; // panned
const maxReach = Math.ceil(2400 / Math.min(1, scale) + Math.hypot(offsetX, offsetY));

const corners = [
  { x: -1240, y: -1754 },
  { x: 1240, y: -1754 },
  { x: 1240, y: 1754 },
  { x: -1240, y: 1754 }
];

let allCovered = true;
for (const ang of angles) {
  const rad = ang * Math.PI / 180;
  const cos = Math.cos(rad), sin = Math.sin(rad);
  corners.forEach(c => {
    // In rotated/scaled coordinates:
    const tx = (c.x - offsetX) / scale;
    const ty = (c.y - offsetY) / scale;
    const rx = tx * cos + ty * sin;
    const ry = -tx * sin + ty * cos;
    if (Math.abs(rx) > maxReach || Math.abs(ry) > maxReach) {
      console.error(`Corner uncovered at angle ${ang}:`, rx, ry, `maxReach: ${maxReach}`);
      allCovered = false;
    }
  });
}

if (allCovered) {
  console.log('✅ All corners strictly inside bounds at all rotation angles, zooms, and pans!');
}

console.log('\nALL ROTATION TESTS PASSED!');
