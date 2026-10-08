// Complete verification of Snub Trihexagonal tiling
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

// In each unit cell (c, r), let hexagon center be (cx, cy).
// The hexagon has 6 vertices h[0..5].
// Hexagon has 6 edges.
// Attached to edge (h[i], h[(i+1)%6]) is an equilateral triangle:
// tip[i] = (h[i] + h[i+1])/2 + outward_normal
// Between tip[i] and tip[(i+1)%6] and h[(i+1)%6], there is a point P[i]:
// P[i] is at distance s from h[(i+1)%6], angle bisector of tip[i] and tip[i+1]!
// Let's compute P[i]:
// Vector h[(i+1)%6] -> tip[i] has length s.
// Vector h[(i+1)%6] -> tip[(i+1)%6] has length s.
// P[i] = h[(i+1)%6] + (tip[i] - h[(i+1)%6] + tip[(i+1)%6] - h[(i+1)%6])
// Because (tip[i] - v) and (tip[i+1] - v) are unit vectors (scaled by s) separated by 120 deg,
// their sum has length s and bisects them!
// So P[i] = tip[i] + tip[(i+1)%6] - h[(i+1)%6]!
// And the two triangles in the gap are:
// Tri_A = [ h[(i+1)%6], tip[i], P[i] ]
// Tri_B = [ h[(i+1)%6], P[i], tip[(i+1)%6] ]
// Both are equilateral triangles of side s!

// Now, what connects adjacent hexagons?
// Notice: P[i] and the tips form triangles with the neighbor hexagons!
// Let's test if the set of all triangles around all hexagons tiles the plane!
// Let's collect all unique triangles and hexagons on a grid and check edge sharing:

function getEdges(poly) {
  const edges = [];
  const pts = poly.pts;
  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    const k1 = `${p1.x.toFixed(3)},${p1.y.toFixed(3)}`;
    const k2 = `${p2.x.toFixed(3)},${p2.y.toFixed(3)}`;
    const edgeKey = k1 < k2 ? `${k1} -> ${k2}` : `${k2} -> ${k1}`;
    const len = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    edges.push({ key: edgeKey, len, p1, p2 });
  }
  return edges;
}

function polyKey(pts) {
  const sorted = pts.map(p => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).sort();
  return sorted.join('|');
}

const uniquePolys = new Map();

for (let c = -4; c <= 4; c++) {
  for (let r = -4; r <= 4; r++) {
    const cx = c * ux + r * vx;
    const cy = c * uy + r * vy;

    const hexPts = getRegularPolyPts(cx, cy, s, 6, 0);
    uniquePolys.set(polyKey(hexPts), { polyType: "hexagon", pts: hexPts });

    // Compute tips
    const tips = [];
    for (let i = 0; i < 6; i++) {
      const p1 = hexPts[i];
      const p2 = hexPts[(i + 1) % 6];
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const h = s * Math.sqrt(3) / 2;
      // Outward normal: (dy, -dx)
      const tip = { x: mx + (dy / s) * h, y: my + (-dx / s) * h };
      tips.push(tip);

      // Attached triangle
      const triAttached = [p1, p2, tip];
      uniquePolys.set(polyKey(triAttached), { polyType: "triangle", pts: triAttached });
    }

    // Gap triangles
    for (let i = 0; i < 6; i++) {
      const v = hexPts[(i + 1) % 6];
      const t1 = tips[i];
      const t2 = tips[(i + 1) % 6];
      const P = { x: t1.x + t2.x - v.x, y: t1.y + t2.y - v.y };

      const triA = [v, t1, P];
      const triB = [v, P, t2];
      uniquePolys.set(polyKey(triA), { polyType: "triangle", pts: triA });
      uniquePolys.set(polyKey(triB), { polyType: "triangle", pts: triB });
    }
  }
}

// Now let's check edge sharing in the central region:
const allPolys = Array.from(uniquePolys.values());
const edgeMap = new Map();
allPolys.forEach(p => {
  getEdges(p).forEach(e => {
    edgeMap.set(e.key, (edgeMap.get(e.key) || 0) + 1);
  });
});

const centralHexEdges = getEdges({ pts: getRegularPolyPts(0, 0, s, 6, 0) });
console.log("Central hex edges:");
centralHexEdges.forEach((e, i) => console.log(`  Edge ${i}: count = ${edgeMap.get(e.key)}, len = ${e.len.toFixed(3)}`));

// Check any edges with count > 2:
let moreThan2 = 0;
let count1 = 0, count2 = 0;
for (const [k, count] of edgeMap.entries()) {
  if (count === 2) count2++;
  else if (count === 1) count1++;
  else moreThan2++;
}
console.log(`Total unique polys: ${allPolys.length}`);
console.log(`Edges: shared (2) = ${count2}, boundary (1) = ${count1}, overlaps (>2) = ${moreThan2}`);
