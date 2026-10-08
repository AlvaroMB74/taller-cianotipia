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

// Half-kite: A = apex 36°, B = 72°, C = 72°.
// Side AB is length phi, AC is phi, BC is 1.
// Point P on AB: AP = phi - 1 = 1/phi. So P = A + (B - A)/(phi^2).
// Or point P on BC?
// Let's test standard P2 deflation of Half-Kite and Half-Dart.
// In literature (e.g. Martin Gardner / Penrose):
// A Half-Kite has vertices:
// A (angle 36°), B (angle 72°), C (angle 72°)
// P is on AC: distance from C is 1/phi, so distance from A is phi - 1/phi = 1.
// P = A + (C - A) / phi.
// Q is on AB: distance from B is 1/phi, so Q = B + (A - B) / (phi^2)?
// Let's find P and Q so that:
// Triangle 1: angles 36, 72, 72
// Triangle 2: angles 36, 72, 72
// Triangle 3: angles 108, 36, 36

const A = { x: 0, y: 0 };
const B = { x: phi * Math.cos(-18 * Math.PI / 180), y: phi * Math.sin(-18 * Math.PI / 180) };
const C = { x: phi * Math.cos(18 * Math.PI / 180), y: phi * Math.sin(18 * Math.PI / 180) };

console.log("Original Half-Kite:", angles(A, B, C));

// If P is on AB at distance 1 from A:
const P = { x: A.x + (B.x - A.x) / phi, y: A.y + (B.y - A.y) / phi };
// And Q on side AC?
// What if Q = B + (C - B) / phi? (on BC)
const Q = { x: B.x + (C.x - B.x) / phi, y: B.y + (C.y - B.y) / phi };

// Let's check triangles formed with P and Q:
// If we connect C to P, and P to Q:
console.log("Triangle (A, P, C):", angles(A, P, C)); // [36, 108, 36] -> This is a Half-Dart!
// Now remaining is quadrilateral P B C:
// Let's cut quadrilateral P B C: connect C to P? No, P is connected to C.
// What about Q on BC?
console.log("Triangle (C, P, Q):", angles(C, P, Q));
console.log("Triangle (B, Q, P):", angles(B, Q, P));
