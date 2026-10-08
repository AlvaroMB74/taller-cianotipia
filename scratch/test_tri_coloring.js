// Triangular tiling adjacency test
// For each (c, r):
// isUp = (Math.abs(c + r)) % 2 === 0
// Wait, is (Math.abs(c + r)) % 2 reliable for negative numbers?
// In JS: (-1) % 2 === -1!
// If c+r is negative odd, (-1) === 0 is FALSE!
// But Math.abs(-1) % 2 === 1!
// However, mod(c + r, 2) === 0 is much cleaner.

function mod(n, m) {
  return ((n % m) + m) % m;
}

// Each triangle has 3 edge neighbors:
// If isUp (points up, base at bottom):
// - Bottom neighbor: (c, r+1) - points down
// - Left neighbor: (c-1, r) - points down
// - Right neighbor: (c+1, r) - points down
// If !isUp (points down, base at top):
// - Top neighbor: (c, r-1) - points up
// - Left neighbor: (c-1, r) - points up
// - Right neighbor: (c+1, r) - points up

function getTriNeighbors(c, r) {
  const isUp = mod(c + r, 2) === 0;
  if (isUp) {
    return [
      { c, r: r + 1 },
      { c: c - 1, r },
      { c: c + 1, r }
    ];
  } else {
    return [
      { c, r: r - 1 },
      { c: c - 1, r },
      { c: c + 1, r }
    ];
  }
}

// Let's test how many colors and what formula avoids adjacencies!
// Can we 4-color it with zero adjacencies?
// Or 3-color it with zero adjacencies?
// Let's test a simple linear modular form: (a * c + b * r) % K

for (let K = 2; K <= 6; K++) {
  console.log(`\nTesting K = ${K} colors:`);
  let found = [];
  for (let a = 0; a < K; a++) {
    for (let b = 0; b < K; b++) {
      let conflicts = 0;
      for (let c = -10; c <= 10; c++) {
        for (let r = -10; r <= 10; r++) {
          const col = mod(a * c + b * r, K);
          const nbrs = getTriNeighbors(c, r);
          for (const n of nbrs) {
            const colN = mod(a * n.c + b * n.r, K);
            if (col === colN) conflicts++;
          }
        }
      }
      if (conflicts === 0) {
        found.push({ a, b, K });
      }
    }
  }
  console.log(`  Found ${found.length} collision-free formulas for K=${K}:`, found);
}
