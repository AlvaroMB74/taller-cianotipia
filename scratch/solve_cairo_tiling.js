// Solve the exact tiling of Cairo pentagons
// Let's check the period of the square lattice:
// In Cairo tiling with symmetry p4g, the unit cell is a SQUARE of size L x L.
// How many pentagons per unit cell?
// In snub square tiling, there were 2 squares and 4 triangles = 6 faces per unit cell.
// Since Cairo is the dual, there are 6 vertices per cell in snub square,
// which means 6 pentagons per unit cell of size L x L?
// Wait: 2 squares (each has 4 vertices, each degree 5)
// Let's count vertices in snub square:
// Snub square has 2 squares and 4 triangles per cell of size L x L.
// Area = s^2 * (2 + sqrt(3)).
// Number of vertices per cell: each square has 4 vertices, but each vertex is shared by 2 squares.
// So 2 * 4 / 2 = 4 vertices per cell!
// By duality: 4 pentagons per unit cell of size L x L!
// 4 pentagons per square cell!
// Let's check if 4 pentagons form a unit cell of size L x L:
// In the 4-fold rotation around the degree-4 vertex:
// Take the 4 right angles meeting at a point, say (0, 0)!
// If 4 pentagons meet at (0, 0) with their 90° corners,
// rotated by 0, 90, 180, 270 degrees:
// Let's test this in code!

function rotatePt(p, rad) {
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return { x: p.x * cos - p.y * sin, y: p.x * sin + p.y * cos };
}

// Let pentagon 0 have a 90° corner at (0, 0).
// In the integer coordinates:
// The corner at (3, 3) was a 90° corner!
// Let's translate so that (3, 3) is at (0, 0):
// P1 = (-2 - 3, 0 - 3) = (-5, -3)
// P2 = (2 - 3, 0 - 3) = (-1, -3)
// P3 = (3 - 3, 3 - 3) = (0, 0) -> this is the 90° corner!
// P4 = (0 - 3, 4 - 3) = (-3, 1)
// P5 = (-3 - 3, 3 - 3) = (-6, 0)
// Edges from (0,0): to (-1, -3) and to (-3, 1).
// Vector 1: (-1, -3). Vector 2: (-3, 1).
// Notice: dot product = 3 - 3 = 0. Length = sqrt(10).
// Let's rotate this pentagon by 0, 90, 180, 270 degrees:
const p0 = [
  { x: -5, y: -3 },
  { x: -1, y: -3 },
  { x: 0, y: 0 },
  { x: -3, y: 1 },
  { x: -6, y: 0 }
];

console.log("Testing 4 rotated pentagons around (0,0)...");
for (let rot = 0; rot < 4; rot++) {
  const rad = rot * Math.PI / 2;
  const pts = p0.map(p => rotatePt(p, rad));
  console.log(`Rot ${rot * 90} deg:`);
  pts.forEach((p, i) => console.log(`  P${i}: (${p.x.toFixed(1)}, ${p.y.toFixed(1)})`));
}
