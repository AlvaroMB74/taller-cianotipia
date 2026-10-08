const phi = (1 + Math.sqrt(5)) / 2;

function round(v) { return Math.round(v * 10) / 10; }
function ptKey(p) { return `${round(p.x)},${round(p.y)}`; }
function edgeKey(p1, p2) {
  const k1 = ptKey(p1), k2 = ptKey(p2);
  return k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`;
}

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
  else triangles.push({ type: 0, a, b: c, c: b });
}

// 3 iterations
for (let s = 0; s < 3; s++) {
  triangles = subdivide(triangles);
}

// In P3:
// Two acute triangles (type 0) join along edge bc (base of length 1) to form a THICK RHOMB.
// Two obtuse triangles (type 1) join along edge bc?
// Let's check which edge is shared between pairs!
const edgesType0 = {};
const edgesType1 = {};

triangles.forEach((t, idx) => {
  // For type 0: check edges ab, bc, ca
  [ [t.a, t.b], [t.b, t.c], [t.c, t.a] ].forEach(([p1, p2]) => {
    const k = edgeKey(p1, p2);
    if (t.type === 0) {
      edgesType0[k] = (edgesType0[k] || []);
      edgesType0[k].push({ triIdx: idx, t });
    } else {
      edgesType1[k] = (edgesType1[k] || []);
      edgesType1[k].push({ triIdx: idx, t });
    }
  });
});

let sharedType0 = 0;
for (const k in edgesType0) {
  if (edgesType0[k].length === 2) sharedType0++;
}
let sharedType1 = 0;
for (const k in edgesType1) {
  if (edgesType1[k].length === 2) sharedType1++;
}
console.log(`Triangles count: ${triangles.length}`);
console.log(`Type 0 count: ${triangles.filter(t=>t.type===0).length}, shared internal edges: ${sharedType0}`);
console.log(`Type 1 count: ${triangles.filter(t=>t.type===1).length}, shared internal edges: ${sharedType1}`);
