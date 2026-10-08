// Test exact 5 points for Pentagon 0
const s = 100;
const L = s * Math.sqrt(2 + Math.sqrt(3));
const Mx = L / 2;
const My = L / 2;

const rot1 = 15 * Math.PI / 180;
const rot2 = -15 * Math.PI / 180;
const r = s / Math.SQRT2;

function getSquarePts(cx, cy, rot) {
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const a = rot + Math.PI / 4 + i * Math.PI / 2;
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
}

const sq1 = getSquarePts(0, 0, rot1);
const sq2 = getSquarePts(Mx, My, rot2);
const C_down_left = {
  x: (sq1[3].x + sq2[2].x + sq2[3].x) / 3,
  y: (sq1[3].y + sq2[2].y + sq2[3].y) / 3
};
const v_x = C_down_left.x - Mx;
const v_y = C_down_left.y - My;

console.log("v_x =", v_x, "v_y =", v_y);
console.log("v_x + v_y =", v_x + v_y, "-L/2 =", -L/2);

// The 5 points of Pentagon 0:
const P = [
  { x: Mx, y: My },
  { x: Mx + v_x, y: My + v_y },
  { x: 0, y: 0 },
  { x: v_x, y: -v_y },
  { x: Mx + v_y, y: My - v_x }
];

console.log("P0-P4:");
P.forEach((p, i) => console.log(`  P${i}: (${p.x.toFixed(3)}, ${p.y.toFixed(3)})`));

for (let i = 0; i < 5; i++) {
  const p1 = P[i];
  const p2 = P[(i + 1) % 5];
  console.log(`  Edge P${i}->P${(i+1)%5} len = ${Math.hypot(p2.x - p1.x, p2.y - p1.y).toFixed(3)}`);
}
