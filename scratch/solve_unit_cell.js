// Solve exact positions of the 2 squares and 4 triangles in [0, L] x [0, L]
const s = 100;
const L = s * Math.sqrt(2 + Math.sqrt(3)); // 193.185...

// Let square 1 be centered at (x1, y1), angle rot1.
// Let square 2 be centered at (x2, y2), angle rot2.
// In p4g:
// The two 4-fold rotation centers are at:
// (0, 0) and (L/2, L/2) (or (L/4, L/4) and (3L/4, 3L/4)).
// If square 1 is centered at (L/4, L/4) or (0, 0)...
// Let's test centers (0, 0) and (L/2, L/2):
// The rotation angles must be +theta and -theta (or +theta and 90 - theta) because p4g contains reflections/glide reflections!
// Let's test angles: alpha = 15° or -15° or 30°?
// Let's write a search script to find (x1, y1, rot1, x2, y2, rot2) such that:
// 1) All edges are of length s
// 2) Triangles are equilateral
// 3) Polygons tile seamlessly

function getSquarePts(cx, cy, side, rot) {
  const r = side / Math.SQRT2;
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const a = rot + Math.PI / 4 + i * Math.PI / 2;
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
}

// Let's test square 1 at (0, 0) and square 2 at (L/2, L/2):
// In the SVG we saw earlier:
// Yellow squares were at:
// (cx, cy) and (cx + L/2, cy + L/2)
// Let's test rot1 = 15° * Math.PI / 180, rot2 = -15° * Math.PI / 180 (or 15°, or 45°):
for (const rot1Deg of [0, 15, 30, 45, -15]) {
  for (const rot2Deg of [0, 15, 30, 45, -15, 75, 105]) {
    const r1 = rot1Deg * Math.PI / 180;
    const r2 = rot2Deg * Math.PI / 180;
    const sq1 = getSquarePts(0, 0, s, r1);
    const sq2 = getSquarePts(L / 2, L / 2, s, r2);
    
    // Check distances between vertices of sq1 and sq2:
    const dists = [];
    for (const p1 of sq1) {
      for (const p2 of sq2) {
        const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
        dists.push(d);
      }
    }
    const closeToS = dists.filter(d => Math.abs(d - s) < 1e-4).length;
    if (closeToS > 0) {
      console.log(`rot1=${rot1Deg}, rot2=${rot2Deg} -> vertices at distance s: ${closeToS}`);
    }
  }
}
