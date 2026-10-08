// Solve Snub Trihexagonal tiling (3.3.3.3.6)
const s = 100;
const D = s * Math.sqrt(7);
const angLattice = Math.atan2(Math.sqrt(3), 5); // 19.1066... deg

// In a hexagonal lattice with vectors:
// u = (D * cos(angLattice), D * sin(angLattice))
// v = (D * cos(angLattice + pi/3), D * sin(angLattice + pi/3))
// Hexagons are centered at c * u + r * v.
// What is the orientation of the hexagon?
// Let's test different orientation angles of the hexagon at (0, 0):
// Hexagon has 6-fold symmetry, so test hexAngle from 0 to 60 deg.
// For the correct hexAngle, the distance between vertices of adjacent hexagons
// or the gaps between them will form 8 equilateral triangles of side s per cell!

function getRegularPolyPts(cx, cy, r, n, startAngle = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = startAngle + (i * 2 * Math.PI) / n;
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
}

const ux = D * Math.cos(angLattice);
const uy = D * Math.sin(angLattice);
const vx = D * Math.cos(angLattice + Math.PI / 3);
const vy = D * Math.sin(angLattice + Math.PI / 3);

console.log(`D = ${D.toFixed(3)}, angLattice = ${(angLattice * 180 / Math.PI).toFixed(3)} deg`);
console.log(`u = (${ux.toFixed(3)}, ${uy.toFixed(3)}), v = (${vx.toFixed(3)}, ${vy.toFixed(3)})`);

// Let's search for hexStartAngle such that distances between neighbor hexagon vertices allow triangles of side s:
for (let deg = 0; deg <= 60; deg += 0.5) {
  const rot = deg * Math.PI / 180;
  const h0 = getRegularPolyPts(0, 0, s, 6, rot);
  const h1 = getRegularPolyPts(ux, uy, s, 6, rot);
  
  // Find minimum distance between a vertex of h0 and a vertex of h1:
  let minDist = 1e9;
  let countCloseToS = 0;
  for (const p0 of h0) {
    for (const p1 of h1) {
      const d = Math.hypot(p0.x - p1.x, p0.y - p1.y);
      if (d < minDist) minDist = d;
      if (Math.abs(d - s) < 1e-2) countCloseToS++;
    }
  }
  if (countCloseToS > 0) {
    console.log(`hexAngle = ${deg.toFixed(1)} deg: countCloseToS = ${countCloseToS}, minDist = ${minDist.toFixed(3)}`);
  }
}
