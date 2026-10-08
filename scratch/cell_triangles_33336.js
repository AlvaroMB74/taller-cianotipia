// Extract the 8 triangles relative to cell (c, r)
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

// Generate a 5x5 grid
const allVertices = [];
const vertexMap = new Map();
function getVertexId(p) {
  const k = `${p.x.toFixed(2)},${p.y.toFixed(2)}`;
  if (!vertexMap.has(k)) {
    const id = allVertices.length;
    allVertices.push({ id, x: p.x, y: p.y, k });
    vertexMap.set(k, id);
  }
  return vertexMap.get(k);
}

const hexList = [];
for (let c = -4; c <= 4; c++) {
  for (let r = -4; r <= 4; r++) {
    const cx = c * ux + r * vx;
    const cy = c * uy + r * vy;
    const hex = getRegularPolyPts(cx, cy, s, 6, 0);
    const hexVIds = hex.map(getVertexId);
    hexList.push({ c, r, cx, cy, hex, hexVIds });
  }
}

const adj = Array.from({ length: allVertices.length }, () => new Set());
for (let i = 0; i < allVertices.length; i++) {
  for (let j = i + 1; j < allVertices.length; j++) {
    const d = Math.hypot(allVertices[i].x - allVertices[j].x, allVertices[i].y - allVertices[j].y);
    if (Math.abs(d - s) < 1e-2) {
      adj[i].add(j);
      adj[j].add(i);
    }
  }
}

const triangles = [];
for (let i = 0; i < allVertices.length; i++) {
  const neighbors = Array.from(adj[i]);
  for (let ni = 0; ni < neighbors.length; ni++) {
    const j = neighbors[ni];
    if (j <= i) continue;
    for (let nj = ni + 1; nj < neighbors.length; nj++) {
      const k = neighbors[nj];
      if (k <= j) continue;
      if (adj[j].has(k)) {
        triangles.push([i, j, k]);
      }
    }
  }
}

// Find all triangles whose centroid is inside the fundamental domain of cell (0,0):
// In the basis (u, v), any point P can be expressed as a * u + b * v.
// Centroid in cell (0, 0) means 0 <= a < 1 and 0 <= b < 1.
// Let's invert the basis matrix [ux vx; uy vy]:
const det = ux * vy - vx * uy;
console.log(`det = ${det}, Area = ${det}`);

const cellTriangles = [];
triangles.forEach(tri => {
  const p0 = allVertices[tri[0]];
  const p1 = allVertices[tri[1]];
  const p2 = allVertices[tri[2]];
  const cx = (p0.x + p1.x + p2.x) / 3;
  const cy = (p0.y + p1.y + p2.y) / 3;

  // Invert
  const a = (cx * vy - cy * vx) / det;
  const b = (-cx * uy + cy * ux) / det;

  if (a >= -1e-4 && a < 1 - 1e-4 && b >= -1e-4 && b < 1 - 1e-4) {
    cellTriangles.push({
      a, b, cx, cy,
      pts: [
        { x: p0.x, y: p0.y },
        { x: p1.x, y: p1.y },
        { x: p2.x, y: p2.y }
      ]
    });
  }
});

console.log(`Number of triangles in unit cell (0,0): ${cellTriangles.length}`);
cellTriangles.forEach((t, i) => {
  console.log(`Triangle ${i}: a=${t.a.toFixed(3)}, b=${t.b.toFixed(3)}, centroid=(${t.cx.toFixed(2)}, ${t.cy.toFixed(2)})`);
  console.log(`  pts: [(${t.pts[0].x.toFixed(1)}, ${t.pts[0].y.toFixed(1)}), (${t.pts[1].x.toFixed(1)}, ${t.pts[1].y.toFixed(1)}), (${t.pts[2].x.toFixed(1)}, ${t.pts[2].y.toFixed(1)})]`);
});
