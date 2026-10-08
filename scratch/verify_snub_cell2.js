// Check central sq2 and central triangles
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

const polygons = [];
for (let c = -3; c <= 3; c++) {
  for (let r = -3; r <= 3; r++) {
    const cx = c * L;
    const cy = r * L;

    const sq1 = getSquarePts(cx, cy, s, rot1);
    const sq2 = getSquarePts(cx + L/2, cy + L/2, s, rot2);
    const sq2_rd = getSquarePts(cx + L/2, cy - L/2, s, rot2);
    const sq2_ld = getSquarePts(cx - L/2, cy - L/2, s, rot2);
    const sq2_lu = getSquarePts(cx - L/2, cy + L/2, s, rot2);

    polygons.push({ polyType: "square", pts: sq1 });
    polygons.push({ polyType: "square", pts: sq2 });

    polygons.push({ polyType: "triangle", pts: [sq1[3], sq2[2], sq2[3]] });
    polygons.push({ polyType: "triangle", pts: [sq1[2], sq2_rd[1], sq2_rd[2]] });
    polygons.push({ polyType: "triangle", pts: [sq1[1], sq2_ld[0], sq2_ld[1]] });
    polygons.push({ polyType: "triangle", pts: [sq1[0], sq2_lu[3], sq2_lu[0]] });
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

const centralSq2Edges = getEdges({ pts: getSquarePts(L/2, L/2, s, rot2) });
console.log("Central sq2 edges:");
centralSq2Edges.forEach((e, i) => console.log(`  Edge ${i}: count = ${edgeMap.get(e.key)}, len = ${e.len.toFixed(3)}`));

// Check triangle 1 of central cell
const sq1_0 = getSquarePts(0, 0, s, rot1);
const sq2_0 = getSquarePts(L/2, L/2, s, rot2);
const tri1Edges = getEdges({ pts: [sq1_0[3], sq2_0[2], sq2_0[3]] });
console.log("Central triangle 1 edges:");
tri1Edges.forEach((e, i) => console.log(`  Edge ${i}: count = ${edgeMap.get(e.key)}, len = ${e.len.toFixed(3)}`));
