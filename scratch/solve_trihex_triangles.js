// Find the 8 triangles per cell for Snub Trihexagonal
const s = 100;
const ux = 2.5 * s;
const uy = s * Math.sqrt(3) / 2;
const vx = 0.5 * s;
const vy = 1.5 * s * Math.sqrt(3);

function getRegularPolyPts(cx, cy, r, n, startAngle = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = startAngle + (i * 2 * Math.PI) / n;
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
}

// Hexagon 0 at (0, 0)
const h0 = getRegularPolyPts(0, 0, s, 6, 0);
// Neighbor hexagons:
const h_u = getRegularPolyPts(ux, uy, s, 6, 0);
const h_v = getRegularPolyPts(vx, vy, s, 6, 0);
const h_uv = getRegularPolyPts(ux + vx, uy + vy, s, 6, 0);

// Let's print vertices of h0:
console.log("h0 vertices:");
h0.forEach((p, i) => console.log(`  h0[${i}] = (${p.x.toFixed(2)}, ${p.y.toFixed(2)})`));

// In 3.3.3.3.6:
// 6 triangles are attached to the 6 edges of the hexagon!
// For each edge (h0[i], h0[(i+1)%6]), there is an equilateral triangle attached to it!
// Let's compute the outward tip for each edge:
const attachedTriangles = [];
for (let i = 0; i < 6; i++) {
  const p1 = h0[i];
  const p2 = h0[(i + 1) % 6];
  // Midpoint
  const mx = (p1.x + p2.x) / 2;
  const my = (p1.y + p2.y) / 2;
  // Outward normal: p2 - p1 rotated by -90 deg
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  // Since vertices are counterclockwise (0, 60, 120...),
  // outward normal is (dy, -dx) / s * (s * sqrt(3) / 2) ?
  // Let's check: for edge 0 from (100, 0) to (50, 86.6), dx = -50, dy = 86.6.
  // Outward is to the right (+x), so (dy, -dx) = (86.6, 50), which has positive x!
  const h = s * Math.sqrt(3) / 2;
  const tipX = mx + (dy / s) * h;
  const tipY = my + (-dx / s) * h;
  attachedTriangles.push({
    i,
    p1,
    p2,
    tip: { x: tipX, y: tipY }
  });
}

console.log("\nAttached triangle tips:");
attachedTriangles.forEach(t => console.log(`  tip[${t.i}] = (${t.tip.x.toFixed(2)}, ${t.tip.y.toFixed(2)})`));

// Check distances between tips of adjacent attached triangles:
console.log("\nDistances between adjacent tips:");
for (let i = 0; i < 6; i++) {
  const t1 = attachedTriangles[i];
  const t2 = attachedTriangles[(i + 1) % 6];
  const d = Math.hypot(t1.tip.x - t2.tip.x, t1.tip.y - t2.tip.y);
  console.log(`  dist(tip[${i}], tip[${(i+1)%6}]) = ${d.toFixed(2)}`);
}

// Check distance from tips to hexagon vertex between them:
console.log("\nDistances from tips to shared vertex h0[(i+1)%6]:");
for (let i = 0; i < 6; i++) {
  const v = h0[(i + 1) % 6];
  const t1 = attachedTriangles[i];
  const t2 = attachedTriangles[(i + 1) % 6];
  const d1 = Math.hypot(t1.tip.x - v.x, t1.tip.y - v.y);
  const d2 = Math.hypot(t2.tip.x - v.x, t2.tip.y - v.y);
  console.log(`  vertex ${i+1}: d1=${d1.toFixed(2)}, d2=${d2.toFixed(2)}`);
}
