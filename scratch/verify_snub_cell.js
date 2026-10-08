// Test complete snub square cell
const s = 100;
const L = s * Math.sqrt(2 + Math.sqrt(3));
const rot1 = 15 * Math.PI / 180;
const rot2 = -15 * Math.PI / 180;

function getSquarePts(cx, cy, side, rot) {
  const r = side / Math.SQRT2;
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const a = rot + Math.PI / 4 + i * Math.PI / 2;
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
}

// Let's generate a 3x3 grid of cells:
const polygons = [];
for (let c = -2; c <= 2; c++) {
  for (let r = -2; r <= 2; r++) {
    const cx = c * L;
    const cy = r * L;

    // sq1 at (cx, cy)
    // sq2 at (cx + L/2, cy + L/2)
    // sq2_right_down at (cx + L/2, cy - L/2)
    // sq2_left_down at (cx - L/2, cy - L/2)
    // sq2_left_up at (cx - L/2, cy + L/2)
    const sq1 = getSquarePts(cx, cy, s, rot1);
    const sq2 = getSquarePts(cx + L/2, cy + L/2, s, rot2);
    const sq2_rd = getSquarePts(cx + L/2, cy - L/2, s, rot2);
    const sq2_ld = getSquarePts(cx - L/2, cy - L/2, s, rot2);
    const sq2_lu = getSquarePts(cx - L/2, cy + L/2, s, rot2);

    polygons.push({ polyType: "square", pts: sq1 });
    polygons.push({ polyType: "square", pts: sq2 });

    // Triangle 1: between sq1 and sq2 (up-right)
    // Vertices: sq1[3], sq2[2], sq2[3]
    polygons.push({ polyType: "triangle", pts: [sq1[3], sq2[2], sq2[3]] });

    // Triangle 2: between sq1 and sq2_rd (down-right)
    // By 90 deg clockwise rotation around (cx, cy):
    polygons.push({ polyType: "triangle", pts: [sq1[2], sq2_rd[1], sq2_rd[2]] });

    // Triangle 3: between sq1 and sq2_ld (down-left)
    polygons.push({ polyType: "triangle", pts: [sq1[1], sq2_ld[0], sq2_ld[1]] });

    // Triangle 4: between sq1 and sq2_lu (up-left)
    polygons.push({ polyType: "triangle", pts: [sq1[0], sq2_lu[3], sq2_lu[0]] });
  }
}

// Verify edges of the central square sq1 at c=0, r=0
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

console.log(`Results for Snub Square: Shared: ${shared}, Boundary: ${boundary}, Overlaps: ${overlap}`);

// Also check the central cell polygons:
const centralSq1Edges = getEdges({ pts: getSquarePts(0, 0, s, rot1) });
const centralShared = centralSq1Edges.every(e => edgeMap.get(e.key) === 2);
console.log(`Central square all 4 edges shared = 2: ${centralShared}`);
centralSq1Edges.forEach((e, i) => console.log(`  Edge ${i}: count = ${edgeMap.get(e.key)}, len = ${e.len.toFixed(3)}`));
