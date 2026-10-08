// Test Penrose P2 (Kite and Dart) deflation rules
const phi = (1 + Math.sqrt(5)) / 2;

function dist(p1, p2) {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y);
}

function angles(a, b, c) {
  const d12 = dist(a, b);
  const d23 = dist(b, c);
  const d31 = dist(c, a);
  const A = Math.acos(Math.max(-1, Math.min(1, (d12*d12 + d31*d31 - d23*d23) / (2 * d12 * d31)))) * 180 / Math.PI;
  const B = Math.acos(Math.max(-1, Math.min(1, (d12*d12 + d23*d23 - d31*d31) / (2 * d12 * d23)))) * 180 / Math.PI;
  const C = Math.acos(Math.max(-1, Math.min(1, (d23*d23 + d31*d31 - d12*d12) / (2 * d23 * d31)))) * 180 / Math.PI;
  return [Math.round(A), Math.round(B), Math.round(C)];
}

// In P2, the half-tiles are:
// Half-Kite (Triangle with sides 1, phi, phi): angles 72°, 72°, 36°
// Half-Dart (Triangle with sides 1, 1, phi): angles 36°, 36°, 108°
// In P2 deflation:
// A Half-Kite (A=36°, B=72°, C=72°, where AB=phi, AC=phi, BC=1)
// splits into 2 Half-Kites and 1 Half-Dart:
// Let's test the coordinates and topology!
console.log("=== Testing P2 Deflation ===");
// Let a half-kite have vertices A, B, C where A is 36° apex, BC=1.
// In P2, deflation divides:
// Point P on AC with AP = 1, so P = A + (C - A) / phi.
// Point Q on BC with BQ = 1 / phi^2? Or point on AB?
