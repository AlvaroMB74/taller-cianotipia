const phi = (1 + Math.sqrt(5)) / 2;

function dist(p1, p2) {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y);
}

function angles(a, b, c) {
  const d12 = dist(a, b);
  const d23 = dist(b, c);
  const d31 = dist(c, a);
  const A = Math.acos(Math.max(-1, Math.min(1, (d12*d12 + d31*d31 - d23*d23) / (2 * d12 * d31)))) * 180 / Math.PI;
  const B = Math.acos(Math.max(-1, Math.min(1, (d12*d12 + d23*d23 - d31*d31) / (2 * d12 * d23)))) * 180 / Math.PI;
  const C = Math.acos(Math.max(-1, Math.min(1, (d23*d23 + d31*d31 - d12*d12) / (2 * d23 * d31)))) * 180 / Math.PI;
  return [Math.round(A), Math.round(B), Math.round(C)];
}

function subdivide(triangles) {
  const next = [];
  for (const tri of triangles) {
    const { type, a, b, c } = tri;
    if (type === 0) {
      // Acute Robinson triangle: apex a (36°), base angles b (72°), c (72°)
      // |ab| = |ac| = phi * |bc|
      // Split side ab at point p: ap = bc (length 1)
      const p = { x: a.x + (b.x - a.x) / phi, y: a.y + (b.y - a.y) / phi };
      // New acute triangle: apex at c (36°), base angles at p and b (72°)
      next.push({ type: 0, a: c, b: p, c: b });
      // New obtuse triangle: apex at p (108°), base angles at c and a (36°)
      next.push({ type: 1, a: p, b: c, c: a });
    } else {
      // Obtuse Robinson triangle: apex a (108°), base angles b (36°), c (36°)
      // |ab| = |ac|, |bc| = phi * |ab|
      // Split side bc at point q: bq = ab (length 1)
      const q = { x: b.x + (c.x - b.x) / phi, y: b.y + (c.y - b.y) / phi };
      // New acute triangle: apex at b (36°), base angles at q and a (72°)
      // Wait: in triangle (q, a, b): side ab = bq, so apex is at b!
      // In acute triangle convention, apex must be first argument 'a':
      // So apex = b (36°), base angles = a (72°), q (72°)
      next.push({ type: 0, a: b, b: q, c: a });
      // New obtuse triangle: apex at q (108°), base angles at c (36°), a (36°)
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
  if (i % 2 === 0) {
    triangles.push({ type: 0, a, b, c });
  } else {
    triangles.push({ type: 0, a, b: c, c: b });
  }
}

console.log(`Initial: ${triangles.length} triangles`);

for (let step = 1; step <= 4; step++) {
  triangles = subdivide(triangles);
  let invalidAngles = 0;
  triangles.forEach(t => {
    const ang = angles(t.a, t.b, t.c);
    if (t.type === 0) {
      if (ang[0] !== 36 || ang[1] !== 72 || ang[2] !== 72) invalidAngles++;
    } else {
      if (ang[0] !== 108 || ang[1] !== 36 || ang[2] !== 36) invalidAngles++;
    }
  });
  console.log(`Step ${step}: ${triangles.length} triangles. Invalid angles count: ${invalidAngles}`);
}
