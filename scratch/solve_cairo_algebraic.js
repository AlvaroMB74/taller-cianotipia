// Find exact algebraic formulas for the Cairo pentagon vertices
const s = 100;
const L = s * Math.sqrt(2 + Math.sqrt(3));
const cx = L / 2;
const cy = L / 2;

// From Pentagon 0:
// Relative to (cx, cy):
// P0: pt 2 = (0, 0)
// P1: pt 1 = (76.1846 - cx, 20.4124 - cy)
// P2: pt 0 = (-cx, -cy)
// P3: pt 4 = (-20.4124 - cx, 76.1846 - cy)
// P4: pt 3 = (20.4124 - cx, 117.003 - cy)

// Let's test candidate values:
// Notice:
// cx = s * Math.cos(15 * Math.PI / 180) = s * (Math.sqrt(6) + Math.sqrt(2)) / 4 = 96.59258
// 76.1846: cx - 20.40798? 96.59258 - 76.1846 = 20.40798
// Notice that 20.4124 is very close to 20.408!
// Let's check:
// In the snub square tiling, triangle centroids:
// Triangle 1 has vertices: sq1[3], sq2[2], sq2[3].
// Let's compute the exact centroids:
const rot1 = 15 * Math.PI / 180;
const rot2 = -15 * Math.PI / 180;
const r = s / Math.SQRT2;

function getSquarePts(x, y, rot) {
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const a = rot + Math.PI / 4 + i * Math.PI / 2;
    pts.push({ x: x + r * Math.cos(a), y: y + r * Math.sin(a) });
  }
  return pts;
}

const sq1 = getSquarePts(0, 0, rot1);
const sq2 = getSquarePts(L/2, L/2, rot2);
const t1 = [sq1[3], sq2[2], sq2[3]];
const t1_c = { x: (t1[0].x + t1[1].x + t1[2].x)/3, y: (t1[0].y + t1[1].y + t1[2].y)/3 };

console.log("Exact t1 centroid:", t1_c);
console.log("t1_c.x - L/2 =", t1_c.x - L/2);
console.log("t1_c.y - L/2 =", t1_c.y - L/2);

// Notice:
// t1_c.x = 76.1846, t1_c.y = 20.4124
// Let's check:
// L/2 - t1_c.x = 96.59258 - 76.18460 = 20.40798
// L/2 - t1_c.y = 96.59258 - 20.41241 = 76.18017
// They are SWAPPED!
// dx = -u, dy = -v where u = 20.408, v = 76.180!
// And look at pt 3: (20.4124 - L/2, 117.003 - L/2) = (-76.180, 20.410)!
// That is (-v, u)!
// And pt 1 is (-u, -v)!
// And pt 2 is (-L/2, -L/2)!
// And pt 0 is (0, 0)!
// What is pt 4?
// pt 4: (-20.4124 - L/2, 76.1846 - L/2) = (-L/2 - u, -L/2 + v) = ?
// Wait, pt 4 is the centroid of a triangle in the neighboring cell!
