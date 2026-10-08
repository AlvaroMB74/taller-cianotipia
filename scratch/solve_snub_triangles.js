// Complete mapping of snub square unit cell
const s = 100;
const L = s * Math.sqrt(2 + Math.sqrt(3));
const rot1 = 15 * Math.PI / 180;
const rot2 = -15 * Math.PI / 180;

function getSquarePts(cx, cy, side, rot) {
  const r = side / Math.SQRT2;
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const a = rot + Math.PI / 4 + i * Math.PI / 2;
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
}

// In each unit cell at (c * L, r * L):
// We have:
// sq1 at (cx, cy)
// sq2 at (cx + L/2, cy + L/2)
// Let's find all 4 triangles per unit cell (or 8 triangles per L x L cell).
// Recall: Ratio of triangles to squares is 2:1.
// 2 squares per L x L cell -> 4 triangles per L x L cell!
// Let's find the 4 triangles!

// Consider sq1 at (0, 0) and surrounding sq2 at:
// sq2_mid at (L/2, L/2)
// sq2_down at (L/2, -L/2)
// sq2_left at (-L/2, -L/2)
// sq2_up at (-L/2, L/2)

// In each cell (c, r), let:
function getCellPolygons(c, r) {
  const cx = c * L;
  const cy = r * L;
  const polys = [];

  // Square 1
  const sq1 = getSquarePts(cx, cy, s, rot1);
  polys.push({ polyType: "square", pts: sq1 });

  // Square 2
  const sq2 = getSquarePts(cx + L/2, cy + L/2, s, rot2);
  polys.push({ polyType: "square", pts: sq2 });

  // Let's check triangles connecting sq1 and its neighbor sq2 instances:
  // Neighbor 1: sq2 inside the cell (cx + L/2, cy + L/2)
  // Neighbor 2: sq2 to the right-down: (cx + L/2, cy - L/2)
  // Neighbor 3: sq2 to the left-down: (cx - L/2, cy - L/2)
  // Neighbor 4: sq2 to the left-up: (cx - L/2, cy + L/2)

  // Triangle 1: inside the cell, between sq1 and sq2
  // We found: [ sq1[3], sq2[2], sq2[3] ]
  polys.push({ polyType: "triangle", pts: [sq1[3], sq2[2], sq2[3]] });

  // By 4-fold rotational symmetry around (cx, cy), there must be 4 such triangles around sq1!
  // Let's check:
  // The other 3 triangles around sq1 connect sq1 with the other 3 neighboring sq2 instances!
  // Specifically:
  // Around sq1, the 4 edges of sq1 each belong to a triangle!
  // Edge 1 of sq1: [sq1[3], sq1[0]] (since sq1[0] = sq2[2], this is edge [sq1[3], sq2[2]]!)
  // Triangle 1 has vertices sq1[3], sq2[2], and sq2[3]!
  // Notice sq2[2] -> sq2[3] is an edge of sq2!
  // And sq1[3] -> sq2[2] is an edge of sq1!
  // And sq1[3] -> sq2[3] is an edge of the triangle!
  // WOW! Look how beautiful:
  // Triangle 1 shares:
  // - one edge with sq1 (edge sq1[3] -> sq1[0])
  // - one edge with sq2 (edge sq2[2] -> sq2[3])
  // And its third edge is internal!

  // Now, what about the other triangles?
  // Around sq1, there are 4 edges:
  // Edge 0: sq1[0] -> sq1[1]
  // Edge 1: sq1[1] -> sq1[2]
  // Edge 2: sq1[2] -> sq1[3]
  // Edge 3: sq1[3] -> sq1[0] (which is Triangle 1!)

  // What is attached to Edge 0 of sq1: [sq1[0], sq1[1]]?
  // An equilateral triangle!
  // What is attached to Edge 1 of sq1: [sq1[1], sq1[2]]?
  // An equilateral triangle!
  // What is attached to Edge 2 of sq1: [sq1[2], sq1[3]]?
  // An equilateral triangle!

  return polys;
}

// Let's test this in a script!
console.log("Ready to test full cell triangles");
