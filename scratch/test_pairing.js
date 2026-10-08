const phi = (1 + Math.sqrt(5)) / 2;

function round(val) {
  return Math.round(val * 100) / 100;
}
function ptKey(p) {
  return `${round(p.x)},${round(p.y)}`;
}
function edgeKey(p1, p2) {
  const k1 = ptKey(p1);
  const k2 = ptKey(p2);
  return k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`;
}

// In P2:
// A kite is made of two acute triangles (type 0) sharing their long leg (from apex a to one base vertex).
// A dart is made of two obtuse triangles (type 1) sharing their short leg (from apex a to one base vertex).
// Let's test if our subdivide produces exactly matching pairs of triangles for P2!
