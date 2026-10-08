// Compute Cairo pentagons as exact dual of snub square tiling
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

// Generate snub square tiling on a 4x4 grid:
const allFaces = [];
for (let c = -3; c <= 3; c++) {
  for (let r = -3; r <= 3; r++) {
    const cx = c * L;
    const cy = r * L;

    const sq1 = getSquarePts(cx, cy, s, rot1);
    const sq2 = getSquarePts(cx + L/2, cy + L/2, s, rot2);
    const sq2_rd = getSquarePts(cx + L/2, cy - L/2, s, rot2);
    const sq2_ld = getSquarePts(cx - L/2, cy - L/2, s, rot2);
    const sq2_lu = getSquarePts(cx - L/2, cy + L/2, s, rot2);

    allFaces.push({ type: "square", cx, cy, pts: sq1 });
    allFaces.push({ type: "square", cx: cx + L/2, cy: cy + L/2, pts: sq2 });

    const t1 = [sq1[3], sq2[2], sq2[3]];
    const t2 = [sq1[2], sq2_rd[1], sq2_rd[2]];
    const t3 = [sq1[1], sq2_ld[0], sq2_ld[1]];
    const t4 = [sq1[0], sq2_lu[3], sq2_lu[0]];

    allFaces.push({ type: "triangle", pts: t1, cx: (t1[0].x+t1[1].x+t1[2].x)/3, cy: (t1[0].y+t1[1].y+t1[2].y)/3 });
    allFaces.push({ type: "triangle", pts: t2, cx: (t2[0].x+t2[1].x+t2[2].x)/3, cy: (t2[0].y+t2[1].y+t2[2].y)/3 });
    allFaces.push({ type: "triangle", pts: t3, cx: (t3[0].x+t3[1].x+t3[2].x)/3, cy: (t3[0].y+t3[1].y+t3[2].y)/3 });
    allFaces.push({ type: "triangle", pts: t4, cx: (t4[0].x+t4[1].x+t4[2].x)/3, cy: (t4[0].y+t4[1].y+t4[2].y)/3 });
  }
}

// Find all unique vertices of the snub square tiling:
const vMap = new Map();
const vFaces = new Map(); // vertexKey -> array of face centers

function vKey(p) {
  return `${p.x.toFixed(3)},${p.y.toFixed(3)}`;
}

allFaces.forEach(face => {
  face.pts.forEach(p => {
    const k = vKey(p);
    if (!vMap.has(k)) {
      vMap.set(k, { x: p.x, y: p.y });
      vFaces.set(k, []);
    }
    vFaces.get(k).push({ type: face.type, x: face.cx, y: face.cy });
  });
});

// Check vertices near (0, 0)
const centralPents = [];
for (const [k, p] of vMap.entries()) {
  const faces = vFaces.get(k);
  if (faces.length === 5) { // Internal vertex of degree 5!
    // Sort faces cyclically around p:
    faces.sort((f1, f2) => {
      const a1 = Math.atan2(f1.y - p.y, f1.x - p.x);
      const a2 = Math.atan2(f2.y - p.y, f2.x - p.x);
      return a1 - a2;
    });

    // Check if within cell [0, L] x [0, L]:
    if (p.x >= -1e-3 && p.x < L - 1e-3 && p.y >= -1e-3 && p.y < L - 1e-3) {
      centralPents.push({
        v: p,
        pts: faces.map(f => ({ x: f.x, y: f.y }))
      });
    }
  }
}

console.log(`Number of pentagons in unit cell [0, L] x [0, L]: ${centralPents.length}`);
centralPents.forEach((pent, i) => {
  console.log(`Pentagon ${i}: vertex = (${pent.v.x.toFixed(2)}, ${pent.v.y.toFixed(2)})`);
  pent.pts.forEach((pt, j) => {
    console.log(`  pt ${j}: (${pt.x.toFixed(2)}, ${pt.y.toFixed(2)})`);
  });
  // Check side lengths of the pentagon:
  const lens = [];
  for (let j = 0; j < 5; j++) {
    const p1 = pent.pts[j];
    const p2 = pent.pts[(j + 1) % 5];
    lens.push(Math.hypot(p2.x - p1.x, p2.y - p1.y).toFixed(2));
  }
  console.log(`  side lengths: ${lens.join(', ')}`);
});
