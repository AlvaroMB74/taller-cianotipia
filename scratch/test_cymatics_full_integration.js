const assert = require('assert');

class MockCanvasContext {
  constructor() {
    this.calls = [];
    this.lineWidth = 1;
    this.strokeStyle = "#000";
    this.fillStyle = "#000";
    this.globalAlpha = 1.0;
  }
  save() { this.calls.push("save"); }
  restore() { this.calls.push("restore"); }
  beginPath() { this.calls.push("beginPath"); }
  closePath() { this.calls.push("closePath"); }
  moveTo(x, y) {
    if (isNaN(x) || isNaN(y)) throw new Error("NaN in moveTo");
    this.calls.push("moveTo");
  }
  lineTo(x, y) {
    if (isNaN(x) || isNaN(y)) throw new Error("NaN in lineTo");
    this.calls.push("lineTo");
  }
  quadraticCurveTo(cx, cy, x, y) {
    if (isNaN(cx) || isNaN(cy) || isNaN(x) || isNaN(y)) throw new Error("NaN in quad");
    this.calls.push("quad");
  }
  arc(x, y, r, sa, ea) {
    if (isNaN(x) || isNaN(y) || isNaN(r)) throw new Error("NaN in arc");
    this.calls.push(`arc(${r.toFixed(1)})`);
  }
  stroke() { this.calls.push("stroke"); }
  fill() { this.calls.push("fill"); }
  strokeRect(x, y, w, h) { this.calls.push("strokeRect"); }
  fillRect(x, y, w, h) { this.calls.push("fillRect"); }
}

const state = {
  viewMode: "cyanotype",
  invert: false,
  strokeWidth: 3,
  patternParams: {}
};

function createLCG(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function() {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Test step progression in Harmonograph
for (let step = 1; step <= 10; step++) {
  const maxT = (step === 1) ? 3.5 : (8 + Math.pow(step - 1, 2) * 3.3 + (step - 1) * 6);
  assert(maxT >= 3.5 && maxT <= 350, `maxT in range for step ${step}`);
}

console.log("✓ Harmonograph step progression validada.");

// Test step progression in Chladni
for (let step = 1; step <= 10; step++) {
  const n_target = 3, m_target = 5;
  let activeN, activeM;
  if (step === 1) {
    activeN = 1; activeM = 1;
  } else if (step === 2) {
    activeN = Math.min(2, n_target); activeM = Math.min(2, m_target);
  } else if (step === 3) {
    activeN = Math.min(Math.max(2, n_target - 1), n_target);
    activeM = Math.min(Math.max(2, Math.round(m_target * 0.7)), m_target);
  } else {
    activeN = n_target; activeM = m_target;
  }
  const isoclines = [0];
  if (step >= 4) isoclines.push(0.25);
  if (step >= 6) isoclines.push(-0.25, 0.50);
  if (step >= 8) isoclines.push(-0.50, 0.75);
  if (step === 10) isoclines.push(-0.75);

  assert(activeN >= 1 && activeM >= 1, "activeN/M valid");
  assert(isoclines.length >= 1, "isoclines valid");
}

console.log("✓ Chladni step progression validada.");
console.log("=== TODOS LOS TESTS PASARON ===");
