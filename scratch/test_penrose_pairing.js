// Let's inspect the shared edges of triangles after deflation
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
      // Acute (36 at a, 72 at b, 72 at c)
      // Cut side ab at p so that ap = bc
      const p = { x: a.x + (b.x - a.x) / phi, y: a.y + (b.y - a.y) / phi };
      next.push({ type: 0, a: c, b: p, c: b });
      next.push({ type: 1, a: p, b: c, c: a });
    } else {
      // Obtuse (108 at a, 36 at b, 36 at c)
      // Cut side bc at q so that bq = ab
      const q = { x: b.x + (c.x - b.x) / phi, y: b.y + (c.y - b.y) / phi };
      next.push({ type: 0, a: b, b: q, c: a });
      next.push({ type: 1, a: q, b: a, c: c });
    }
  }
  return next;
}

// Let's start with a single kite (2 acute triangles) or single thick rhomb:
// Thick rhomb: two acute triangles sharing base bc
// Let's check:
let tThick = [
  { type: 0, a: { x: 0, y: 100 }, b: { x: -50, y: 0 }, c: { x: 50, y: 0 } },
  { type: 0, a: { x: 0, y: -100 }, b: { x: 50, y: 0 }, c: { x: -50, y: 0 } }
]; // wait, length must match golden ratio!
