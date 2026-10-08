function getTriNeighbors(c, r) {
  const isUp = (Math.abs(c + r)) % 2 === 0;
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

// Check old formula:
let oldConflicts = 0;
for (let c = -10; c <= 10; c++) {
  for (let r = -10; r <= 10; r++) {
    const col0 = (Math.abs(c + r * 2)) % 3;
    const nbrs = getTriNeighbors(c, r);
    for (const n of nbrs) {
      const colN = (Math.abs(n.c + n.r * 2)) % 3;
      if (col0 === colN) oldConflicts++;
    }
  }
}
console.log(`Old triangle conflicts: ${oldConflicts / 2}`);

// Check proper mathematical modulo:
function mod(n, m) { return ((n % m) + m) % m; }

let newConflicts3 = 0;
for (let c = -10; c <= 10; c++) {
  for (let r = -10; r <= 10; r++) {
    const col0 = mod(c + 2 * r, 3);
    const nbrs = getTriNeighbors(c, r);
    for (const n of nbrs) {
      const colN = mod(n.c + 2 * n.r, 3);
      if (col0 === colN) newConflicts3++;
    }
  }
}
console.log(`New triangle conflicts with 3 colors: ${newConflicts3 / 2}`);

// What about using all 4 colors of the palette for triangles?
// In our test, K=4 with (c + 2*r) % 4 or (c + r) % 4 or (2*c + r) % 4:
let newConflicts4 = 0;
for (let c = -10; c <= 10; c++) {
  for (let r = -10; r <= 10; r++) {
    const col0 = mod(c + 2 * r, 4);
    const nbrs = getTriNeighbors(c, r);
    for (const n of nbrs) {
      const colN = mod(n.c + 2 * n.r, 4);
      if (col0 === colN) newConflicts4++;
    }
  }
}
console.log(`New triangle conflicts with 4 colors: ${newConflicts4 / 2}`);
