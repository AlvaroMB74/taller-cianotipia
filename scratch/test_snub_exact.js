// Test the exact construction of Snub Square Tiling
// Let's verify if the angles and coordinates tile the plane.

function testSnub() {
  // Let vertex A be at (0, 0).
  // S0: square with vertex A, edge AD along (s, 0), edge AB along (0, -s).
  // S0 center is at (s/2, -s/2).
  const s = 100;

  // Let's test the standard unit cell of snub square tiling from group theory:
  // The wallpaper group is p4g.
  // There are two squares per unit cell of a square lattice!
  // Let the lattice vectors be (L, 0) and (0, L).
  // What is L?
  // Let's find L:
  // In p4g, the reflection or glide planes are at 45°.
  // The centers of squares:
  // Square 1 is at (x1, y1), rotated by theta.
  // Square 2 is at (x2, y2), rotated by -theta (or 90 - theta).
  // For snub square, theta = 15° (pi / 12) or theta = -15°.
  // Let's test if Square 1 at (0, 0) rotated by 15°, and Square 2 at (L/2, L/2) rotated by ...
  // Let's check with a search of theta and L:
  
  // Actually, we can determine L and the positions of squares algebraically:
  // Let's look at the distance between adjacent squares:
  // From our derivation at vertex A:
  // S0 has edge AD along angle 0°. Vertex A = (0,0).
  // S0 has vertices: (0,0), (s, 0), (s, -s), (0, -s).
  // T3 has vertices: A(0,0), D(s,0), and E3.
  // E3 is at (s/2, s * sqrt(3)/2).
  // S1 has edge A -> E3.
  // The vector A -> E3 is (s/2, s * sqrt(3)/2), length s, angle 60°.
  // The perpendicular vector (to the left/outside) for S1 is (-s * sqrt(3)/2, s/2), angle 150°.
  // So S1 has vertices:
  // V0 = A = (0,0)
  // V1 = E3 = (s/2, s * sqrt(3)/2)
  // V2 = V1 + (-s * sqrt(3)/2, s/2) = (s*(1 - sqrt(3))/2, s*(1 + sqrt(3))/2)
  // V3 = A + (-s * sqrt(3)/2, s/2) = (-s * sqrt(3)/2, s/2)
  
  // Center of S0: (s/2, -s/2)
  // Center of S1: ( (V0.x + V2.x)/2, (V0.y + V2.y)/2 ) = ( s*(1 - sqrt(3))/4, s*(1 + sqrt(3))/4 )
  
  // Vector from center of S0 to center of S1:
  // dx = s*(1 - sqrt(3))/4 - s/2 = s*(-1 - sqrt(3))/4
  // dy = s*(1 + sqrt(3))/4 - (-s/2) = s*(3 + sqrt(3))/4
  
  // Distance squared between centers:
  // dx^2 + dy^2 = s^2/16 * [ (1 + sqrt(3))^2 + (3 + sqrt(3))^2 ]
  //             = s^2/16 * [ (1 + 2sqrt(3) + 3) + (9 + 6sqrt(3) + 3) ]
  //             = s^2/16 * [ 4 + 2sqrt(3) + 12 + 6sqrt(3) ]
  //             = s^2/16 * [ 16 + 8sqrt(3) ] = s^2 * (1 + sqrt(3)/2).
  
  console.log("Distance between centers =", Math.sqrt(1 + Math.sqrt(3)/2) * s);
  
  // Now let's check the angle of the centers:
  const phi = Math.atan2(s*(3 + Math.sqrt(3))/4, s*(-1 - Math.sqrt(3))/4);
  console.log("Angle of vector between centers in degrees =", phi * 180 / Math.PI);
}

testSnub();
