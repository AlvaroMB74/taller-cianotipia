// Find all triangles connecting hexagon vertices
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

// Generate hexagons on a grid
const allHexes = [];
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

for (let c = -3; c <= 3; c++) {
  for (let r = -3; r <= 3; r++) {
    const cx = c * ux + r * vx;
    const cy = c * uy + r * vy;
    const hex = getRegularPolyPts(cx, cy, s, 6, 0);
    const hexVIds = hex.map(getVertexId);
    allHexes.push({ c, r, cx, cy, hex, vIds: hexVIds });
  }
}

// Build adjacency graph of vertices of distance ~ s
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

// Find all 3-cliques (triangles) in the graph:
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
        // (i, j, k) is an equilateral triangle!
        // Check if it's inside a hexagon:
        // A hexagon has 6 edges of length s, but no 3 vertices of a regular hexagon form an equilateral triangle of side s!
        // (The smallest triangle in a regular hexagon has side s * sqrt(3)).
        // So ANY equilateral triangle of side s is guaranteed to be outside the hexagons!
        triangles.push([i, j, k]);
      }
    }
  }
}

console.log(`Total hexagons: ${allHexes.length}`);
console.log(`Total vertices: ${allVertices.length}`);
console.log(`Total triangles found: ${triangles.length}`);
console.log(`Ratio triangles / hexagons = ${(triangles.length / allHexes.length).toFixed(2)}`);

// Check degrees of central vertices:
// In 3.3.3.3.6, each vertex belongs to 1 hexagon (2 edges) and 4 triangles (4 edges shared with triangles).
// Total degree in edge graph = 2 (hex) + 4 (other triangle edges) - overlaps = ?
// Around each vertex: 1 hex edge + 1 hex edge + 3 other edges = 5 edges!
// Each vertex has 5 incident edges!
const centralHex = allHexes.find(h => h.c === 0 && h.r === 0);
console.log("Central hex vertex degrees:");
centralHex.vIds.forEach((vId, idx) => {
  console.log(`  v[${idx}]: degree = ${adj[vId].size}`);
});
