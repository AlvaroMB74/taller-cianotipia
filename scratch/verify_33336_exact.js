// Test the exact 8 triangles formula for 3.3.3.3.6
const s = 100;
const h = s * Math.sqrt(3) / 2;
const ux = 2.5 * s;
const uy = h;
const vx = 0.5 * s;
const vy = 3 * h;

function getRegularPolyPts(cx, cy, r, n, startAngle = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = startAngle + (i * 2 * Math.PI) / n;
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
}

const polygons = [];
for (let c = -3; c <= 3; c++) {
  for (let r = -3; r <= 3; r++) {
    const cx = c * ux + r * vx;
    const cy = c * uy + r * vy;

    // Hexagon
    polygons.push({ polyType: "hexagon", pts: getRegularPolyPts(cx, cy, s, 6, 0) });

    // 8 Triangles
    const triDefs = [
      [{ x: cx + s,       y: cy },     { x: cx + 0.5 * s, y: cy + h },     { x: cx + 1.5 * s, y: cy + h }],
      [{ x: cx + 0.5 * s, y: cy + h }, { x: cx,           y: cy + 2 * h }, { x: cx + s,       y: cy + 2 * h }],
      [{ x: cx + 0.5 * s, y: cy + h }, { x: cx + s,       y: cy + 2 * h }, { x: cx + 1.5 * s, y: cy + h }],
      [{ x: cx + 1.5 * s, y: cy + 3 * h }, { x: cx + s,   y: cy + 2 * h }, { x: cx + 2 * s,   y: cy + 2 * h }],
      [{ x: cx + 1.5 * s, y: cy + 3 * h }, { x: cx + 2 * s, y: cy + 2 * h }, { x: cx + 2.5 * s, y: cy + 3 * h }],
      [{ x: cx + 1.5 * s, y: cy + 3 * h }, { x: cx + 2 * s, y: cy + 4 * h }, { x: cx + 2.5 * s, y: cy + 3 * h }],
      [{ x: cx + s,       y: cy + 2 * h }, { x: cx + 2 * s, y: cy + 2 * h }, { x: cx + 1.5 * s, y: cy + h }],
      [{ x: cx + 3 * s,   y: cy + 2 * h }, { x: cx + 2 * s, y: cy + 2 * h }, { x: cx + 2.5 * s, y: cy + 3 * h }]
    ];

    for (const t of triDefs) {
      polygons.push({ polyType: "triangle", pts: t });
    }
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

console.log(`Results for Snub Trihexagonal: Shared: ${shared}, Boundary: ${boundary}, Overlaps: ${overlap}`);

const centralHexEdges = getEdges({ pts: getRegularPolyPts(0, 0, s, 6, 0) });
const centralShared = centralHexEdges.every(e => edgeMap.get(e.key) === 2);
console.log(`Central hex all 6 edges shared = 2: ${centralShared}`);
centralHexEdges.forEach((e, i) => console.log(`  Edge ${i}: count = ${edgeMap.get(e.key)}, len = ${e.len.toFixed(3)}`));
