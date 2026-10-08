function mod(n, m) { return ((n % m) + m) % m; }

function getHexNeighbors(c, r) {
  const neighbors = [];
  neighbors.push({ c, r: r + 1 });
  neighbors.push({ c, r: r - 1 });
  if (c % 2 === 0) {
    neighbors.push({ c: c + 1, r });
    neighbors.push({ c: c + 1, r: r - 1 });
    neighbors.push({ c: c - 1, r });
    neighbors.push({ c: c - 1, r: r - 1 });
  } else {
    neighbors.push({ c: c + 1, r });
    neighbors.push({ c: c + 1, r: r + 1 });
    neighbors.push({ c: c - 1, r });
    neighbors.push({ c: c - 1, r: r + 1 });
  }
  return neighbors;
}

// Check 3 colors vs 4 colors for hexagons
// 3 colors:
// q = c, r_ax = r - Math.floor(c / 2)
// mod(q + 2 * r_ax, 3) -> 0 conflicts!

// Can 4 colors also have 0 conflicts?
for (let a = 0; a < 4; a++) {
  for (let b = 0; b < 4; b++) {
    let conflicts = 0;
    for (let c = -10; c <= 10; c++) {
      for (let r = -10; r <= 10; r++) {
        const q = c;
        const r_ax = r - Math.floor(c / 2);
        const col = mod(a * q + b * r_ax, 4);
        for (const n of getHexNeighbors(c, r)) {
          const nq = n.c;
          const nr_ax = n.r - Math.floor(n.c / 2);
          const ncol = mod(a * nq + b * nr_ax, 4);
          if (col === ncol) conflicts++;
        }
      }
    }
    if (conflicts === 0) {
      console.log(`4-color hex formula: a=${a}, b=${b}`);
    }
  }
}
