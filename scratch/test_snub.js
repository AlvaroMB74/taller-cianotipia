// Let's test the geometry of Snub Square tiling (3.3.4.3.4)
// In a square lattice of period L:
// Two squares per cell, centered at (0, 0) and (L/2, L/2) (or (L/4, L/4) and (3L/4, 3L/4))
// Let s = 1.
// Let alpha = 15 degrees = Math.PI / 12.
// What is L?
// If we look at the vector between the center of square 1 and square 2:
// In snub square, L = s * (cos(15°) + sin(15°) + ...)?
// Let's solve for the exact coordinates of vertices.

const alpha = Math.PI / 12; // 15 degrees
// Let square 1 be centered at (x1, y1), rotated by alpha.
// Half-diagonal of square of side s is s / Math.SQRT2.
// The edges of square 1 are at angles alpha, alpha + 90, alpha + 180, alpha + 270.
// Let square side s = 100.
const s = 100;

// Let's find L:
// In Wikipedia: "The vertices of the snub square tiling can be given by:
// ( (c + 1/2) * L + ... )"
// Actually, let's search or derive:
// Along one period L in x direction:
// From the left edge of one square to the left edge of the next square:
// A path of edges in snub square:
// Consider a vertex V0.
// From V0, we can follow an equilateral triangle and a square.
// Let's find the projection of edges along the coordinate axes:
// Edges in snub square tiling run in directions:
// 15°, 15° + 90° = 105° (edges of squares of family 1)
// -15°, -15° + 90° = 75° (edges of squares of family 2)
// Triangle edges:
// 15° + 60° = 75°
// 15° - 60° = -45° (or 45°, 135°, etc.)
// Notice: 45°, 135°, 225°, 315°!
// Triangle edges run at 45°, 75°, 105°, 165°, etc.!
// Let's check:
// An edge at 45° has vector (s * cos 45°, s * sin 45°) = (s / sqrt(2), s / sqrt(2)).
// An edge of square at 15° has vector (s * cos 15°, s * sin 15°).
// An edge at 75° has vector (s * cos 75°, s * sin 75°) = (s * sin 15°, s * cos 15°).
// Notice that cos(15°) + sin(15°) = sqrt(6)/4 + sqrt(2)/4 + sqrt(6)/4 - sqrt(2)/4 = sqrt(6)/2 = sqrt(3/2) ?
// Wait: cos(15°) + sin(15°) = sqrt(2) * sin(60°) = sqrt(2) * sqrt(3)/2 = sqrt(3/2) = sqrt(6)/2.
// And cos(15°) - sin(15°) = sqrt(2) * cos(60°) = sqrt(2)/2.

// What is the period L?
// In the SVG of Wikimedia Commons for snub square tiling:
// Let's test different candidate formulas for L:
// Candidate 1: L = s * (cos(15°) + cos(75°) + ...)?
// Let's calculate from the four vertices around a triangle.
console.log("cos(15) =", Math.cos(alpha), "sin(15) =", Math.sin(alpha));
console.log("cos(15) + sin(15) =", Math.cos(alpha) + Math.sin(alpha));
