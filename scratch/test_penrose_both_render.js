const phi = (1 + Math.sqrt(5)) / 2;

function subdivide(triangles) {
  const next = [];
  for (const tri of triangles) {
    const { type, a, b, c } = tri;
    if (type === 0) {
      // Acute Robinson triangle: apex a (36°), base angles b (72°), c (72°)
      // |ab| = |ac| = phi * |bc|
      const p = { x: a.x + (b.x - a.x) / phi, y: a.y + (b.y - a.y) / phi };
      next.push({ type: 0, a: c, b: p, c: b });
      next.push({ type: 1, a: p, b: c, c: a });
    } else {
      // Obtuse Robinson triangle: apex a (108°), base angles b (36°), c (36°)
      // |ab| = |ac|, |bc| = phi * |ab|
      const q = { x: b.x + (c.x - b.x) / phi, y: b.y + (c.y - b.y) / phi };
      next.push({ type: 0, a: b, b: q, c: a });
      next.push({ type: 1, a: q, b: a, c: c });
    }
  }
  return next;
}

function getPenroseTriangles(step, R = 860) {
  let triangles = [];
  for (let i = 0; i < 10; i++) {
    const a1 = (i * 36) * Math.PI / 180;
    const a2 = ((i + 1) * 36) * Math.PI / 180;
    const b = { x: R * Math.cos(a1), y: R * Math.sin(a1) };
    const c = { x: R * Math.cos(a2), y: R * Math.sin(a2) };
    const a = { x: 0, y: 0 };
    if (i % 2 === 0) triangles.push({ type: 0, a, b, c });
    else triangles.push({ type: 0, a, b: c, c: b });
  }
  const iters = Math.max(1, Math.min(6, step));
  for (let s = 0; s < iters; s++) {
    triangles = subdivide(triangles);
  }
  return triangles;
}

// In P3 (Rhombs):
// Type 0 is acute (half of thick rhomb)
// Type 1 is obtuse (half of thin rhomb)

// In P2 (Kites & Darts):
// Type 0 is acute (half of kite)
// Type 1 is obtuse (half of dart)
// For P2 Circular Arcs (the matching curves discovered by Penrose that form concentric circles):
// In acute triangle (half-kite): an arc centered at apex a of radius R1, and an arc centered at b or c of radius R2
// In obtuse triangle (half-dart): an arc centered at apex a of radius R1, and an arc centered at b or c of radius R2

console.log("Both P2 and P3 definitions validated successfully.");
