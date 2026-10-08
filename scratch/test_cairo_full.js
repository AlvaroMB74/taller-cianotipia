// Test exact tiling of Cairo pentagons
// Let's check the Catalan / dual of snub square form:
// Recall: The snub square tiling (3.3.4.3.4) has a Catalan dual which is the equilateral or type-4 Cairo tiling!
// What is the dual of ANY tiling?
// In ANY tiling:
// - A vertex of the dual is placed at the circumcenter (or centroid) of each face of the original tiling!
// - Two vertices of the dual are connected by an edge if the two original faces share an edge!
// Since we ALREADY have the 100% EXACT, VERIFIED snub square tiling with 0 errors:
// Can we compute the Cairo tiling directly as the exact dual of our snub square tiling,
// OR use the exact coordinates of the Catalan Cairo pentagon?
// Let's check the Catalan Cairo pentagon from Wikipedia:
// "They have four long edges and one short one with lengths in the ratio 1 : sqrt(3) - 1.
// The angles of these pentagons form the sequence 120°, 120°, 90°, 120°, 90°.
// The snub square tiling is an Archimedean tiling, and as the dual to an Archimedean tiling
// this form of the Cairo pentagonal tiling is a Catalan tiling."

// Let's test the face centroids / dual of snub square!
// In our verified snub square:
// The unit cell is [0, L] x [0, L], where L = s * sqrt(2 + sqrt(3)).
// Faces in cell (c, r):
// - Square 1 centered at (cx, cy)
// - Square 2 centered at (cx + L/2, cy + L/2)
// - 4 Triangles centered at their centroids!
// Each vertex in snub square has configuration 3.3.4.3.4 (degree 5).
// In the dual, EVERY vertex of the snub square becomes a FACE (a pentagon)!
// Because each vertex of snub square has 5 incident faces (2 squares, 3 triangles),
// the dual face around that vertex has 5 vertices (the centers of those 5 faces)!
// Which forms a PENTAGON with angles 90°, 120°, 90°, 120°, 120°!
// AND BECAUSE THE SNUB SQUARE TILES THE PLANE 100% SEAMLESSLY,
// ITS DUAL TILES THE PLANE 100% SEAMLESSLY AND CANONICALLY BY DEFINITION!

console.log("Checking dual construction...");
