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

// In quad PBC:
// P is on AB. PB = phi - 1 = 1/phi.
// BC = 1.
// PC = 1.
// We want to divide PBC into two acute triangles of sides:
// One of side 1, 1, 1/phi (which is PBC itself? Wait!)
// In triangle PBC: PB = 1/phi, BC = 1, PC = 1!
// Look at triangle PBC:
// Sides: PC = 1, BC = 1, PB = 1/phi!
// What are the angles of triangle PBC?
const A = { x: 0, y: 0 };
const B = { x: phi * Math.cos(-18 * Math.PI / 180), y: phi * Math.sin(-18 * Math.PI / 180) };
const C = { x: phi * Math.cos(18 * Math.PI / 180), y: phi * Math.sin(18 * Math.PI / 180) };
const P = { x: A.x + (B.x - A.x) / phi, y: A.y + (B.y - A.y) / phi };

console.log("Triangle PBC angles [P, B, C]:", angles(P, B, C)); // [72, 72, 36]!
// IT IS ALREADY AN ACUTE ROBINSON TRIANGLE!
