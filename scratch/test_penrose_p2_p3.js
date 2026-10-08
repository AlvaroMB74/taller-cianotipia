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

// -------------------------------------------------------------
// P3 (Rhombs) deflation check
// Acute triangle (type 0): A=36, B=72, C=72. |AB| = |AC| = phi, |BC| = 1
// -------------------------------------------------------------
console.log("=== Testing P3 Deflation ===");
// Let's create an exact acute triangle
const A0 = { x: 0, y: 0 };
const B0 = { x: phi * Math.cos(-18 * Math.PI / 180), y: phi * Math.sin(-18 * Math.PI / 180) };
const C0 = { x: phi * Math.cos(18 * Math.PI / 180), y: phi * Math.sin(18 * Math.PI / 180) };
console.log("Base acute triangle angles [A, B, C]:", angles(A0, B0, C0)); // Expect [36, 72, 72]

// In P3, for acute triangle (A=36, B=72, C=72):
// Subdivide side AB: point P is at distance 1 from A (so AP/AB = 1/phi)
const P0 = { x: A0.x + (B0.x - A0.x) / phi, y: A0.y + (B0.y - A0.y) / phi };
console.log("Sub-triangle 1 (C0, P0, B0):", angles(C0, P0, B0)); // Acute: C=36, P=72, B=72
console.log("Sub-triangle 2 (P0, C0, A0):", angles(P0, C0, A0)); // Obtuse: P=108, C=36, A=36

// For obtuse triangle (A=108, B=36, C=36): |AB| = |AC| = 1, |BC| = phi
const A1 = { x: 0, y: 0 };
const B1 = { x: Math.cos(-54 * Math.PI / 180), y: Math.sin(-54 * Math.PI / 180) };
const C1 = { x: Math.cos(54 * Math.PI / 180), y: Math.sin(54 * Math.PI / 180) };
console.log("Base obtuse triangle angles [A, B, C]:", angles(A1, B1, C1)); // Expect [108, 36, 36]

// In P3, for obtuse triangle (A=108, B=36, C=36):
// Cut BC: Q is at distance 1 from B, so BQ/BC = 1/phi
// Q = B + (C - B) / phi
const Q1 = { x: B1.x + (C1.x - B1.x) / phi, y: B1.y + (C1.y - B1.y) / phi };
console.log("Sub-triangle 1 (Q1, A1, B1):", angles(Q1, A1, B1)); // Acute: Q=72, A=72, B=36
console.log("Sub-triangle 2 (C1, A1, Q1):", angles(C1, A1, Q1)); // Obtuse: C=36, A=36, Q=108
