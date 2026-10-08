// Test 4-fold rotation around M for Cairo tiling
const s = 100;
const L = s * Math.sqrt(2 + Math.sqrt(3));
const Mx = L / 2;
const My = L / 2;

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

const sq1 = getSquarePts(0, 0, rot1);
const sq2 = getSquarePts(Mx, My, rot2);
const C_down_left = {
  x: (sq1[3].x + sq2[2].x + sq2[3].x) / 3,
  y: (sq1[3].y + sq2[2].y + sq2[3].y) / 3
};
const v_x = C_down_left.x - Mx;
const v_y = C_down_left.y - My;

// Base pentagon P relative to M:
const p0_rel = [
  { x: 0, y: 0 },
  { x: v_x, y: v_y },
  { x: -Mx, y: -My },
  { x: v_x - Mx, y: -v_y - My }, // Wait! Let's check P3: P3 was (-20.412, 76.180). Relative to M(96.593, 96.593), dx = -20.412 - 96.593 = -117.005, dy = 76.180 - 96.593 = -20.413!
  { x: v_y, y: -v_x }
];

// Let's verify P3 relative to M:
// In test_cairo_exact_5:
// P3 was (v_x, -v_y) = (-20.412, 76.180).
// Relative to (Mx, My): (v_x - Mx, -v_y - My).
// Notice: -v_y - My = 76.180 - 96.593 = -20.413 = v_x!
// And v_x - Mx = -20.412 - 96.593 = -117.005 = v_y - Mx?
// Since v_x + v_y = -Mx = -L/2:
// v_x - Mx = v_x + (v_x + v_y) = 2*v_x + v_y!
// And -v_y - My = -v_y + (v_x + v_y) = v_x!
// So P3 relative to M is: (2*v_x + v_y, v_x)!

// Let's test rotation around M:
function getCellPentagons(cx, cy) {
  const pents = [];
  const baseRel = [
    { x: 0, y: 0 },
    { x: v_x, y: v_y },
    { x: -Mx, y: -My },
    { x: 2 * v_x + v_y, y: v_x },
    { x: v_y, y: -v_x }
  ];

  for (let rot = 0; rot < 4; rot++) {
    const cos = Math.round(Math.cos(rot * Math.PI / 2));
    const sin = Math.round(Math.sin(rot * Math.PI / 2));

    const pts = baseRel.map(p => {
      const rx = p.x * cos - p.y * sin;
      const ry = p.x * sin + p.y * cos;
      return { x: cx + Mx + rx, y: cy + My + ry };
    });

    pents.push({ polyType: "pentagon", pts });
  }
  return pents;
}

// Generate on 3x3 grid
const polygons = [];
for (let c = -3; c <= 3; c++) {
  for (let r = -3; r <= 3; r++) {
    polygons.push(...getCellPentagons(c * L, r * L));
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

// Check central cell 4 pentagons:
const pents0 = getCellPentagons(0, 0);
for (let pIdx = 0; pIdx < 4; pIdx++) {
  const pEdges = getEdges(pents0[pIdx]);
  const allShared = pEdges.every(e => edgeMap.get(e.key) === 2);
  console.log(`Pentagon ${pIdx} all 5 edges shared = 2: ${allShared}`);
  if (!allShared) {
    pEdges.forEach((e, i) => console.log(`  Edge ${i}: count = ${edgeMap.get(e.key)}, len = ${e.len.toFixed(3)}`));
  }
}
