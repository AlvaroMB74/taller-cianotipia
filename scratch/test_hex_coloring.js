// Find proper 3-coloring for flat-topped hexagons with odd-column offset
// Column c, Row r
// Neighbors of (c, r):
function getNeighbors(c, r) {
  const neighbors = [];
  // North and South
  neighbors.push({ c, r: r + 1 });
  neighbors.push({ c, r: r - 1 });

  if (c % 2 === 0) {
    // Even column: odd columns next to it are shifted down (+0.5)
    // Neighbors are (c-1, r), (c-1, r-1), (c+1, r), (c+1, r-1)
    neighbors.push({ c: c + 1, r });
    neighbors.push({ c: c + 1, r: r - 1 });
    neighbors.push({ c: c - 1, r });
    neighbors.push({ c: c - 1, r: r - 1 });
  } else {
    // Odd column: even columns next to it are shifted up (-0.5)
    // Neighbors are (c-1, r), (c-1, r+1), (c+1, r), (c+1, r+1)
    neighbors.push({ c: c + 1, r });
    neighbors.push({ c: c + 1, r: r + 1 });
    neighbors.push({ c: c - 1, r });
    neighbors.push({ c: c - 1, r: r + 1 });
  }
  return neighbors;
}

// Note: In JavaScript, c % 2 for negative c:
// (-1) % 2 === -1!
// If we use floorMod:
function mod(n, m) {
  return ((n % m) + m) % m;
}

// In flat-topped hexagons, axial coordinates from odd-q offset (c, r):
// q = c
// r_axial = r - (c - (c&1)) / 2
// Let's check:
// In axial (q, r_ax), the 3-coloring formula is: (q + 2 * r_ax) % 3
// Let's test this formula!

function colorHex(c, r) {
  // Let c_mod = mod(c, 2)
  // r_axial = r - Math.floor(c / 2)
  const q = c;
  const r_ax = r - Math.floor(c / 2);
  return mod(q + 2 * r_ax, 3);
}

// Let's test on a range of c in [-10, 10], r in [-10, 10]
let conflicts = 0;
let totalChecked = 0;

for (let c = -10; c <= 10; c++) {
  for (let r = -10; r <= 10; r++) {
    const col0 = colorHex(c, r);
    const nbrs = getNeighbors(c, r);
    for (const n of nbrs) {
      const colN = colorHex(n.c, n.r);
      totalChecked++;
      if (col0 === colN) {
        conflicts++;
        console.log(`Conflict between (${c},${r}) [color ${col0}] and (${n.c},${n.r}) [color ${colN}]`);
      }
    }
  }
}

console.log(`Total edges checked: ${totalChecked / 2}, Conflicts: ${conflicts}`);
