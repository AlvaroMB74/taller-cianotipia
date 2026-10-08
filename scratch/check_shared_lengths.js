const phi = (1 + Math.sqrt(5)) / 2;

function round(v) { return Math.round(v * 10) / 10; }
function ptKey(p) { return `${round(p.x)},${round(p.y)}`; }
function edgeKey(p1, p2) {
  const k1 = ptKey(p1), k2 = ptKey(p2);
  return k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`;
}
function dist(p1, p2) { return Math.hypot(p1.x - p2.x, p1.y - p2.y); }

function subdivide(triangles) {
  const next = [];
  for (const tri of triangles) {
    const { type, a, b, c } = tri;
    if (type === 0) {
      const p = { x: a.x + (b.x - a.x) / phi, y: a.y + (b.y - a.y) / phi };
      next.push({ type: 0, a: c, b: p, c: b });
      next.push({ type: 1, a: p, b: c, c: a });
    } else {
      const q = { x: b.x + (c.x - b.x) / phi, y: b.y + (c.y - b.y) / phi };
      next.push({ type: 0, a: b, b: q, c: a });
      next.push({ type: 1, a: q, b: a, c: c });
    }
  }
  return next;
}

// Initial 10-star decagon
let triangles = [];
const R = 800;
for (let i = 0; i < 10; i++) {
  const a1 = (i * 36) * Math.PI / 180;
  const a2 = ((i + 1) * 36) * Math.PI / 180;
  const b = { x: R * Math.cos(a1), y: R * Math.sin(a1) };
  const c = { x: R * Math.cos(a2), y: R * Math.sin(a2) };
  const a = { x: 0, y: 0 };
  if (i % 2 === 0) triangles.push({ type: 0, a, b, c });
  else triangles.push({ type: 0, a, b, c: b });
}
for (let s = 0; s < 3; s++) triangles = subdivide(triangles);

// Check lengths of shared edges between type 0 triangles:
const edgesType0 = {};
triangles.filter(t=>t.type===0).forEach((t, idx) => {
  [ [t.a, t.b, dist(t.a, t.b)], [t.b, t.c, dist(t.b, t.c)], [t.c, t.a, dist(t.c, t.a)] ].forEach(([p1, p2, d]) => {
    const k = edgeKey(p1, p2);
    edgesType0[k] = (edgesType0[k] || []);
    edgesType0[k].push({ idx, d });
  });
});

const sharedEdges = Object.values(edgesType0).filter(arr => arr.length === 2);
console.log(`Type 0 shared edges: ${sharedEdges.length}`);
sharedEdges.forEach((arr, i) => {
  if (i < 5) console.log(`  Shared edge length: ${round(arr[0].d)}`);
});
