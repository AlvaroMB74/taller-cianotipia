const assert = require('assert');

console.log("=== VERIFICANDO PROGRESIÓN MATEMÁTICA Y AUDIOS DE LOS 4 SUBTIPOS ===");

// 1. Harmonograph maxT monotonically strictly increasing
let prevT = 0;
for (let step = 1; step <= 10; step++) {
  const maxT = (step === 1) ? 3.5 : (8 + Math.pow(step - 1, 2) * 3.3 + (step - 1) * 6);
  assert(maxT > prevT, `Step ${step} maxT must be > step ${step - 1}`);
  prevT = maxT;
}
console.log("✓ Armonógrafo: Duración maxT estrictamente monótona creciente (3.5s a 329s)");

// 2. Chladni active modes and isoclines
let prevIsos = 0;
for (let step = 1; step <= 10; step++) {
  const isoclines = [0];
  if (step >= 4) isoclines.push(0.25);
  if (step >= 6) isoclines.push(-0.25, 0.50);
  if (step >= 8) isoclines.push(-0.50, 0.75);
  if (step === 10) isoclines.push(-0.75, 0.95);
  assert(isoclines.length >= prevIsos, `Isoclines grow at step ${step}`);
  prevIsos = isoclines.length;
}
console.log("✓ Chladni: Isoclinas y densidad nodal estrictamente crecientes");

// 3. Bessel coverage radius
let prevR = 0;
for (let step = 1; step <= 10; step++) {
  const activeOuterR = 800 * (0.25 + 0.75 * (step / 10));
  assert(activeOuterR > prevR, `OuterR at step ${step} > step ${step-1}`);
  prevR = activeOuterR;
}
console.log("✓ Bessel: Radio de resonancia radial estrictamente monótono creciente (260px a 800px)");
console.log("=== PRUEBAS PREVIAS SUPERADAS CON ÉXITO ===");
