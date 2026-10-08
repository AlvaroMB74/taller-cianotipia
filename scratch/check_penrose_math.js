// Test Penrose P3 and P2 deflation mathematics
const phi = (1 + Math.sqrt(5)) / 2;

function dist(p1, p2) {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y);
}

function angles(a, b, c) {
  const d12 = dist(a, b);
  const d23 = dist(b, c);
  const d31 = dist(c, a);
  const A = Math.acos((d12*d12 + d31*d31 - d23*d23) / (2 * d12 * d31)) * 180 / Math.PI;
  const B = Math.acos((d12*d12 + d23*d23 - d31*d31) / (2 * d12 * d23)) * 180 / Math.PI;
  const C = Math.acos((d23*d23 + d31*d31 - d12*d12) / (2 * d23 * d31)) * 180 / Math.PI;
  return [Math.round(A), Math.round(B), Math.round(C)];
}

console.log("Golden ratio phi:", phi);
