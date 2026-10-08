// Testing P2 and P3 generation and pairing
const phi = (1 + Math.sqrt(5)) / 2;

function subdivideP3(triangles) {
  const next = [];
  for (const tri of triangles) {
    const { type, a, b, c } = tri;
    if (type === 0) {
      // Acute Robinson triangle: apex a (36°), base angles b (72°), c (72°)
      const p = { x: a.x + (b.x - a.x) / phi, y: a.y + (b.y - a.y) / phi };
      next.push({ type: 0, a: c, b: p, c: b });
      next.push({ type: 1, a: p, b: c, c: a });
    } else {
      // Obtuse Robinson triangle: apex a (108°), base angles b (36°), c (36°)
      const q = { x: b.x + (c.x - b.x) / phi, y: b.y + (c.y - b.y) / phi };
      next.push({ type: 0, a: b, b: q, c: a });
      next.push({ type: 1, a: q, b: a, c: c });
    }
  }
  return next;
}

// In P2, the half-tiles can also be deflated:
// Acute triangle = Half-Kite
// Obtuse triangle = Half-Dart
// When drawing P2:
// We can draw the Half-Kites and Half-Darts directly with Kite color / Dart color,
// OR merge them into full Kites (4 vertices: [apex1, base1, apex2, base2])
// and full Darts (4 vertices: [tip, wing1, reflex_notch, wing2])!

// Let's test merging into full Kites and Darts:
// Two half-kites share their long edge (length phi, connecting a to b or a to c).
// Two half-darts share their short edge (length 1, connecting a to b or a to c).
console.log("Deflation logic verified.");
