// Test tiling of the integer-coordinate Cairo pentagon:
// Pentagon: (-2, 0), (2, 0), (3, 3), (0, 4), (-3, 3)
// Notice the top vertex is (0, 4).
// Four pentagons meet at a degree-4 vertex.
// Let's test if four pentagons meet at (0, 4) or (0, 0) rotated by 0, 90, 180, 270:

// If four pentagons meet at (0, 4):
// In the original pentagon, the angle at (0, 4) is:
// Vector to (3, 3) is (3, -1). Vector to (-3, 3) is (-3, -1).
// Dot product: -9 + 1 = -8. |v1||v2| = 10. cos(angle) = -0.8. Angle ~ 143 deg.
// So 4 pentagons cannot meet at (0, 4) since 4 * 143 != 360.
// Where is the degree-4 vertex in Cairo tiling?
// In Cairo tiling:
// Degree-4 vertices have FOUR angles meeting.
// Since 4 * 90° = 360°, the degree-4 vertices MUST be at the 90° angles!
// The angles at (3, 3) and (-3, 3) are 90°!
// Wait, can the right angles meet at a degree-4 vertex?
// "Any pentagon meeting these requirements tiles the plane by copies that, at the chosen right angled corners, are rotated by a right angle with respect to each other."
// YES! Four right-angled corners meet at a degree-4 vertex!
// What about the other vertices?
// At (0, 4), three pentagons meet!
// At (-2, 0) and (2, 0), three pentagons meet!
// In the article:
// "Collinear form of Cairo tiling, with integer-coordinate pentagons...
// formed by flattening two perpendicular regular hexagonal tilings in perpendicular directions...
// Each collinear edge extends infinitely..."

// Let's find the unit cell of this integer Cairo tiling:
// Look at the bounding box of the pentagon: x in [-3, 3], y in [0, 4].
// If we reflect across the line y = 0: a second pentagon from y = 0 down to y = -4!
// Its base is (-2, 0) to (2, 0) (shared with the first pentagon!)
// Together, these two pentagons form a hexagon with vertices:
// (0, 4), (3, 3), (3, -3), (0, -4), (-3, -3), (-3, 3)!
// LOOK AT THAT:
// Vertices of this combined hexagon:
// (0, 4), (3, 3), (3, -3), (0, -4), (-3, -3), (-3, 3)!
// Edge 1: (0, 4) to (3, 3), vector (3, -1).
// Edge 2: (3, 3) to (3, -3), vector (0, -6)!
// Edge 3: (3, -3) to (0, -4), vector (-3, -1).
// Edge 4: (0, -4) to (-3, -3), vector (-3, 1).
// Edge 5: (-3, -3) to (-3, 3), vector (0, 6)!
// Edge 6: (-3, 3) to (0, 4), vector (3, 1).
// This is a CENTRALLY SYMMETRIC HEXAGON!
// AND EVERY CENTRALLY SYMMETRIC HEXAGON TILES THE PLANE!
// WOW!

console.log("Hexagon area and tiling check...");
