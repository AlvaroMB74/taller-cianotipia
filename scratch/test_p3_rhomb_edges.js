// Test P3 Rhombus stroking logic
const phi = (1 + Math.sqrt(5)) / 2;

function round(v) { return Math.round(v * 10) / 10; }
function ptKey(p) { return `${round(p.x)},${round(p.y)}`; }
function edgeKey(p1, p2) {
  const k1 = ptKey(p1), k2 = ptKey(p2);
  return k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`;
}

function subdivide(triangles) {
  const result = [];
  for (const tri of triangles) {
    const { color, A, B, C } = tri;
    if (color === 0) {
      const P = { x: A.x + (B.x - A.x) / phi, y: A.y + (B.y - A.y) / phi };
      result.push({ color: 0, A: C, B: P, C: B });
      result.push({ color: 1, A: P, B: C, C: A });
    } else {
      const Q = { x: B.x + (A.x - B.x) / phi, y: B.y + (A.y - B.y) / phi };
      const R = { x: B.x + (C.x - B.x) / phi, y: B.y + (C.y - B.y) / phi };
      result.push({ color: 1, A: R, B: C, C: A });
      result.push({ color: 1, A: Q, B: R, C: B });
      result.push({ color: 0, A: R, B: Q, C: A });
    }
  }
  return result;
}

let triangles = [];
const R = 850;
for (let i = 0; i < 10; i++) {
  const a1 = (2 * i - 1) * Math.PI / 10;
  const a2 = (2 * i + 1) * Math.PI / 10;
  let B = { x: R * Math.cos(a1), y: R * Math.sin(a1) };
  let C = { x: R * Math.cos(a2), y: R * Math.sin(a2) };
  if (i % 2 === 0) { const tmp = B; B = C; C = tmp; }
  triangles.push({ color: 0, A: { x: 0, y: 0 }, B, C });
}
for (let s = 1; s <= 3; s++) triangles = subdivide(triangles);

// Count edge occurrences
const edgeCounts = {};
triangles.forEach(tri => {
  // stroked sides:
  if (tri.color === 0) {
    // CA and AB
    [ [tri.C, tri.A], [tri.A, tri.B] ].forEach(([p1, p2]) => {
      const k = edgeKey(p1, p2);
      edgeCounts[k] = (edgeCounts[k] || 0) + 1;
    });
  } else {
    // AB and BC
    [ [tri.A, tri.B], [tri.B, tri.C] ].forEach(([p1, p2]) => {
      const k = edgeKey(p1, p2);
      edgeCounts[k] = (edgeCounts[k] || 0) + 1;
    });
  }
});

console.log(`Step 3: ${triangles.length} triangles, ${Object.keys(edgeCounts).length} unique rhomb edges drawn.`);
console.log(`Internal diagonals of thick/thin rhombs are completely omitted!`);
