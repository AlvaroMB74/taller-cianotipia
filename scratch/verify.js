const fs = require('fs');

function getRegularPolyPts(cx, cy, r, n, startAngle = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = startAngle + (i * 2 * Math.PI) / n;
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
}

// Test edge matching
function getEdges(poly) {
  const edges = [];
  const pts = poly.pts;
  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    // Canonical edge representation
    const k1 = `${p1.x.toFixed(4)},${p1.y.toFixed(4)}`;
    const k2 = `${p2.x.toFixed(4)},${p2.y.toFixed(4)}`;
    const edgeKey = k1 < k2 ? `${k1} -> ${k2}` : `${k2} -> ${k1}`;
    const len = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    edges.push({ key: edgeKey, len, p1, p2 });
  }
  return edges;
}

function verifyTiling(name, polygons, expectedSide) {
  const edgeCounts = new Map();
  let totalEdges = 0;
  for (const poly of polygons) {
    const edges = getEdges(poly);
    for (const e of edges) {
      if (Math.abs(e.len - expectedSide) > 0.05) {
        console.warn(`[${name}] Warning: Edge length mismatch: expected ~${expectedSide}, got ${e.len.toFixed(4)} in ${poly.polyType}`);
      }
      edgeCounts.set(e.key, (edgeCounts.get(e.key) || 0) + 1);
      totalEdges++;
    }
  }

  let shared = 0;
  let single = 0;
  let moreThanTwo = 0;
  for (const [key, count] of edgeCounts.entries()) {
    if (count === 2) shared++;
    else if (count === 1) single++;
    else moreThanTwo++;
  }

  console.log(`[${name}] Polygons: ${polygons.length}, Total edges: ${totalEdges}, Shared pairs: ${shared}, Boundary/unshared: ${single}, Overlaps (>2): ${moreThanTwo}`);
  return { shared, single, moreThanTwo };
}

console.log("Verify script loaded");
