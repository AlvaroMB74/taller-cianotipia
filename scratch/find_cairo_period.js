// Find lattice vectors for 4-pentagon cluster
function rotatePt(p, rad) {
  const cos = Math.round(Math.cos(rad));
  const sin = Math.round(Math.sin(rad));
  return { x: p.x * cos - p.y * sin, y: p.x * sin + p.y * cos };
}

const p0 = [
  { x: -5, y: -3 },
  { x: -1, y: -3 },
  { x: 0, y: 0 },
  { x: -3, y: 1 },
  { x: -6, y: 0 }
];

// 4 pentagons in cluster at (0, 0):
const cluster = [];
for (let rot = 0; rot < 4; rot++) {
  const pts = p0.map(p => rotatePt(p, rot * Math.PI / 2));
  cluster.push(pts);
}

// Let's test translations (dx, dy):
// A square lattice has basis (L, 0) and (0, L) or (L, L) and (L, -L).
// Let's test L from 1 to 20:
function edgeKey(p1, p2) {
  const k1 = `${p1.x},${p1.y}`;
  const k2 = `${p2.x},${p2.y}`;
  return k1 < k2 ? `${k1}->${k2}` : `${k2}->${k1}`;
}

function getEdges(pts) {
  const edges = [];
  for (let i = 0; i < pts.length; i++) {
    edges.push(edgeKey(pts[i], pts[(i + 1) % pts.length]));
  }
  return edges;
}

for (let L = 4; L <= 16; L++) {
  for (const basisType of ['square', 'checkerboard']) {
    const grid = [];
    const step = basisType === 'square' ? L : L;
    for (let c = -1; c <= 1; c++) {
      for (let r = -1; r <= 1; r++) {
        let ox = 0, oy = 0;
        if (basisType === 'square') {
          ox = c * L;
          oy = r * L;
        } else {
          ox = (c + r) * L / 2;
          oy = (c - r) * L / 2;
        }
        for (const pent of cluster) {
          grid.push(pent.map(p => ({ x: p.x + ox, y: p.y + oy })));
        }
      }
    }

    // Count edge shares:
    const edgeCounts = new Map();
    grid.forEach(pts => {
      getEdges(pts).forEach(e => {
        edgeCounts.set(e, (edgeCounts.get(e) || 0) + 1);
      });
    });

    let shared = 0, overlap = 0;
    for (const count of edgeCounts.values()) {
      if (count === 2) shared++;
      else if (count > 2) overlap++;
    }

    if (shared > 20 && overlap === 0) {
      console.log(`MATCH! L=${L}, type=${basisType}: shared=${shared}, overlap=${overlap}`);
    }
  }
}
