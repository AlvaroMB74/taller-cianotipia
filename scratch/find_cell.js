// Propagate snub square tiling from S0
const s = 100;

// Every square is surrounded by 4 triangles on its edges:
// For any square with vertices P0, P1, P2, P3 (counterclockwise):
// On edge (Pi, P(i+1)), there is an equilateral triangle facing outward.
// At vertex Pi, there is:
// 1) The triangle on edge P(i-1)->Pi
// 2) A corner triangle
// 3) A square sharing vertex Pi and edge with triangle on Pi->P(i+1)
// Let's test this in a full propagation script!

const polygons = [];
const visitedSquares = new Set();
const visitedTriangles = new Set();

function ptKey(p) {
  return `${p.x.toFixed(2)},${p.y.toFixed(2)}`;
}

function polyKey(pts) {
  const sorted = pts.map(ptKey).sort();
  return sorted.join('|');
}

// Let's find the basis vectors of the lattice:
// In 3.3.4.3.4, the symmetry is p4g.
// It is a square lattice!
// Let's verify how the square lattice arises:
// If center of S0 is (0,0) with orientation alpha.
// If the lattice has period L, what are the basis vectors?
// Let's write a small optimizer / search for the 2 basis vectors (L, 0) and (0, L)
// or (u_x, u_y) and (-u_y, u_x) that generate the tiling!

// Let's compute the period L of the square lattice:
// If the wallpaper group is p4g, there is a square unit cell containing:
// 2 squares and 8 triangles (or 4 squares and 16 triangles).
// What is the area of a square of side s? A_sq = s^2.
// What is the area of an equilateral triangle of side s? A_tri = s^2 * sqrt(3) / 4.
// For vertex configuration 3.3.4.3.4:
// At each vertex, there are 2 squares (each has 4 vertices) -> 2/4 = 1/2 square per vertex.
// And 3 triangles (each has 3 vertices) -> 3/3 = 1 triangle per vertex.
// Ratio of triangles to squares = 1 / (1/2) = 2 triangles per 1 square!
// So for every 1 square, there are 2 triangles!
// Therefore, the average area per square is:
// Area = A_sq + 2 * A_tri = s^2 * (1 + 2 * sqrt(3) / 4) = s^2 * (1 + sqrt(3)/2).
// In a square unit cell of size L x L, if there are N squares:
// L^2 = N * Area = N * s^2 * (1 + sqrt(3)/2).
// If N = 2:
// L^2 = 2 * s^2 * (1 + sqrt(3)/2) = s^2 * (2 + sqrt(3))!
// Therefore:
// L = s * sqrt(2 + sqrt(3)) !
// = s * (sqrt(6) + sqrt(2)) / 2 !
// = 2 * s * cos(15°) !
// EXACTLY L = s * sqrt(2 + sqrt(3)) = 1.93185165 * s !

console.log("L =", s * Math.sqrt(2 + Math.sqrt(3)));
console.log("Ratio Area / s^2 =", 1 + Math.sqrt(3)/2);
console.log("L^2 / s^2 =", 2 + Math.sqrt(3));
