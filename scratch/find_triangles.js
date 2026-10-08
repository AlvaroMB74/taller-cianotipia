// Find all triangles between the squares on a periodic grid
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

// Generate squares
const squares = [];
for (let c = -2; c <= 2; c++) {
  for (let r = -2; r <= 2; r++) {
    const cx = c * L;
    const cy = r * L;
    squares.push(getSquarePts(cx, cy, s, rot1));
    squares.push(getSquarePts(cx + L/2, cy + L/2, s, rot2));
  }
}

// Collect all square edges
function edgeKey(p1, p2) {
  const k1 = `${p1.x.toFixed(2)},${p1.y.toFixed(2)}`;
  const k2 = `${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
  return k1 < k2 ? `${k1}->${k2}` : `${k2}->${k1}`;
}

const squareEdges = new Map();
squares.forEach(sq => {
  for (let i = 0; i < 4; i++) {
    const p1 = sq[i];
    const p2 = sq[(i + 1) % 4];
    squareEdges.set(edgeKey(p1, p2), { p1, p2 });
  }
});

// For each square edge, there must be an attached equilateral triangle!
// Let's find for each edge (p1, p2) of the central squares which third vertex forms an equilateral triangle:
const triangles = [];
function ptDist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// Let's test the 4 triangles associated with each unit cell (c, r):
// Let's look at the unit cell c=0, r=0:
const sqA = getSquarePts(0, 0, s, rot1);
const sqB = getSquarePts(L/2, L/2, s, rot2);

// Let's print the vertices of sqA and sqB:
console.log("sqA (rot = 15 deg):");
sqA.forEach((p, i) => console.log(`  A${i}: (${p.x.toFixed(3)}, ${p.y.toFixed(3)})`));
console.log("sqB (rot = -15 deg):");
sqB.forEach((p, i) => console.log(`  B${i}: (${p.x.toFixed(3)}, ${p.y.toFixed(3)})`));

// Check pairs of vertices of distance s:
console.log("\nPairs of vertices with distance ~ s:");
for (let i = 0; i < 4; i++) {
  for (let j = 0; j < 4; j++) {
    const d = ptDist(sqA[i], sqB[j]);
    if (Math.abs(d - s) < 1e-3) {
      console.log(`  dist(A${i}, B${j}) = ${d.toFixed(3)}`);
    }
  }
}
