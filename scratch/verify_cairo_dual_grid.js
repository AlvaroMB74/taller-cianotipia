// Verify full Cairo tiling on a grid using face centroids
const s = 100;
const L = s * Math.sqrt(2 + Math.sqrt(3));
const rot1 = 15 * Math.PI / 180;
const rot2 = -15 * Math.PI / 180;
const r = s / Math.SQRT2;

function getSquarePts(cx, cy, rot) {
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const a = rot + Math.PI / 4 + i * Math.PI / 2;
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
}

// In each cell (c, r), let:
// Center of cell = (c * L, r * L).
// We have 4 pentagons per cell meeting at (cx + L/2, cy + L/2):
// Let's compute the 4 pentagons in closed form:
function getCellPentagons(cx, cy) {
  // sq1 at (cx, cy)
  // sq2 at (cx + L/2, cy + L/2)
  // Triangle centroids around (cx + L/2, cy + L/2):
  // Let M = (cx + L/2, cy + L/2) be the center where 4 pentagons meet.
  const Mx = cx + L / 2;
  const My = cy + L / 2;

  // Let's find the 4 triangle centroids meeting around M:
  // In cell (c, r):
  // t1: [ sq1[3], sq2[2], sq2[3] ] -> centroid C1
  const sq1 = getSquarePts(cx, cy, rot1);
  const sq2 = getSquarePts(Mx, My, rot2);
  const C_down_left = {
    x: (sq1[3].x + sq2[2].x + sq2[3].x) / 3,
    y: (sq1[3].y + sq2[2].y + sq2[3].y) / 3
  };

  // By 4-fold rotational symmetry around M (since sq2 is centered at M and has 4-fold symmetry):
  // The vector from M to C_down_left is:
  const vx = C_down_left.x - Mx;
  const vy = C_down_left.y - My;

  // 4 triangle centroids around M:
  const C = [
    { x: Mx + vx, y: My + vy },          // rot 0
    { x: Mx - vy, y: My + vx },          // rot 90
    { x: Mx - vx, y: My - vy },          // rot 180
    { x: Mx + vy, y: My - vx }           // rot 270
  ];

  // The 4 neighbor square centers around M:
  // S0 = sq1 at (cx, cy) = (Mx - L/2, My - L/2)
  // S1 = (Mx + L/2, My - L/2)
  // S2 = (Mx + L/2, My + L/2)
  // S3 = (Mx - L/2, My + L/2)
  const S = [
    { x: Mx - L/2, y: My - L/2 },
    { x: Mx + L/2, y: My - L/2 },
    { x: Mx + L/2, y: My + L/2 },
    { x: Mx - L/2, y: My + L/2 }
  ];

  // Also we need the 4 outer triangle centroids:
  // For pentagon 0: vertices are M, C[0], S[0], C_outer, C[1]...
  // Let's check from our previous Pentagon 0:
  // pt 0: S[0] (0, 0)
  // pt 1: C[0] (76.18, 20.41)
  // pt 2: M (96.59, 96.59)
  // pt 3: C[1] (20.41, 117.00)
  // pt 4: C_outer (-20.41, 76.18)
  // Notice: C_outer is simply the triangle centroid between S[0] and its neighbor!
  // In fact, C_outer is (Mx - L/2 + vy, My - L/2 - vx)!
  // Let's verify:
  // Mx - L/2 = 0, My - L/2 = 0.
  // vy = -76.180, vx = -20.412.
  // C_outer.x = 0 + (-20.412) = -20.412
  // C_outer.y = 0 - (-76.180) = +76.180!
  // EXACT MATCH! C_outer = { x: S[0].x + vx, y: S[0].y - vy }!

  const pents = [];
  for (let i = 0; i < 4; i++) {
    // Rotation matrix for index i:
    // (cos, sin) for i * 90 deg:
    const cos = Math.round(Math.cos(i * Math.PI / 2));
    const sin = Math.round(Math.sin(i * Math.PI / 2));

    const rot = (dx, dy) => ({
      x: dx * cos - dy * sin,
      y: dx * sin + dy * cos
    });

    const v1 = rot(vx, vy);
    const v2 = rot(-vy, vx);
    const v_outer = rot(-vy - L/2, vx + L/2); // outer tip relative to M!
    const s_center = rot(-L/2, -L/2);

    pents.push({
      polyType: "pentagon",
      pts: [
        { x: Mx, y: My },
        { x: Mx + v1.x, y: My + v1.y },
        { x: Mx + s_center.x, y: My + s_center.y },
        { x: Mx + v_outer.x, y: My + v_outer.y },
        { x: Mx + v2.x, y: My + v2.y }
      ]
    });
  }
  return pents;
}

// Test on a 3x3 grid:
const polygons = [];
for (let c = -3; c <= 3; c++) {
  for (let r = -3; r <= 3; r++) {
    const pents = getCellPentagons(c * L, r * L);
    polygons.push(...pents);
  }
}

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

const edgeMap = new Map();
polygons.forEach(p => {
  getEdges(p).forEach(e => {
    edgeMap.set(e.key, (edgeMap.get(e.key) || 0) + 1);
  });
});

let shared = 0, boundary = 0, overlap = 0;
for (const [k, count] of edgeMap.entries()) {
  if (count === 2) shared++;
  else if (count === 1) boundary++;
  else overlap++;
}

console.log(`Results for Cairo Tiling: Shared: ${shared}, Boundary: ${boundary}, Overlaps: ${overlap}`);

// Check pentagon 0 in central cell (c=0, r=0):
const centralPents = getCellPentagons(0, 0);
const p0Edges = getEdges(centralPents[0]);
console.log("Central pentagon 0 all 5 edges:");
p0Edges.forEach((e, i) => console.log(`  Edge ${i}: count = ${edgeMap.get(e.key)}, len = ${e.len.toFixed(3)}`));
