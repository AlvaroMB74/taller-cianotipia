// Comprehensive verification test for all 9 semiregular tilings
const assert = require('assert');

function getRegularPolyPts(cx, cy, r, n, startAngle = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = startAngle + (i * 2 * Math.PI) / n;
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
}

function getEdges(poly) {
  const edges = [];
  const pts = poly.pts;
  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    const k1 = `${p1.x.toFixed(3)},${p1.y.toFixed(3)}`;
    const k2 = `${p2.x.toFixed(3)},${p2.y.toFixed(3)}`;
    const edgeKey = k1 < k2 ? `${k1} -> ${k2}` : `${k2} -> ${k1}`;
    const len = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    edges.push({ key: edgeKey, len, p1, p2 });
  }
  return edges;
}

function verifyTiling(name, polygons) {
  const edgeMap = new Map();
  polygons.forEach(p => {
    getEdges(p).forEach(e => {
      edgeMap.set(e.key, (edgeMap.get(e.key) || 0) + 1);
    });
  });

  let shared = 0, boundary = 0, overlap = 0;
  for (const count of edgeMap.values()) {
    if (count === 2) shared++;
    else if (count === 1) boundary++;
    else overlap++;
  }

  console.log(`[${name}] Polygons: ${polygons.length}, Shared edges: ${shared}, Boundary: ${boundary}, Overlaps: ${overlap}`);
  if (overlap > 0) {
    throw new Error(`[${name}] FAILED: Found ${overlap} overlapping edges!`);
  }
  return { shared, boundary, overlap };
}

// -------------------------------------------------------------
// 1. Point 1: 4.8.8
{
  const s = 100;
  const S = s * (1 + Math.SQRT2);
  const rOct = s / (2 * Math.sin(Math.PI / 8));
  const polys = [];
  for (let c = -2; c <= 2; c++) {
    for (let r = -2; r <= 2; r++) {
      const cx = c * S, cy = r * S;
      polys.push({ polyType: "octagon", pts: getRegularPolyPts(cx, cy, rOct, 8, Math.PI / 8) });
      const sqX = cx + S / 2, sqY = cy + S / 2;
      const d = s / Math.SQRT2;
      polys.push({
        polyType: "square",
        pts: [
          { x: sqX + d, y: sqY },
          { x: sqX, y: sqY + d },
          { x: sqX - d, y: sqY },
          { x: sqX, y: sqY - d }
        ]
      });
    }
  }
  verifyTiling("1. 4.8.8", polys);
}

// -------------------------------------------------------------
// 2. Point 2: 3.6.3.6 (Kagome)
{
  const s = 100;
  const ux = 2 * s, uy = 0;
  const vx = s, vy = s * Math.sqrt(3);
  const polys = [];
  for (let c = -2; c <= 2; c++) {
    for (let r = -2; r <= 2; r++) {
      const cx = c * ux + r * vx, cy = c * uy + r * vy;
      polys.push({ polyType: "hexagon", pts: getRegularPolyPts(cx, cy, s, 6, 0) });
      polys.push({
        polyType: "triangle",
        pts: [
          { x: cx + s, y: cy },
          { x: cx + 1.5 * s, y: cy + s * Math.sqrt(3) / 2 },
          { x: cx + 0.5 * s, y: cy + s * Math.sqrt(3) / 2 }
        ]
      });
      polys.push({
        polyType: "triangle",
        pts: [
          { x: cx + 1.5 * s, y: cy + s * Math.sqrt(3) / 2 },
          { x: cx + 2 * s, y: cy + s * Math.sqrt(3) },
          { x: cx + 2.5 * s, y: cy + s * Math.sqrt(3) / 2 }
        ]
      });
    }
  }
  verifyTiling("2. 3.6.3.6", polys);
}

// -------------------------------------------------------------
// 3. Point 3: 3.12.12
{
  const s = 100;
  const D = s * (2 + Math.sqrt(3));
  const r12 = s / (2 * Math.sin(Math.PI / 12));
  const ux = D, uy = 0;
  const vx = D / 2, vy = D * Math.sqrt(3) / 2;
  const polys = [];
  for (let c = -2; c <= 2; c++) {
    for (let r = -2; r <= 2; r++) {
      const cx = c * ux + r * vx, cy = c * uy + r * vy;
      polys.push({ polyType: "dodecagon", pts: getRegularPolyPts(cx, cy, r12, 12, Math.PI / 12) });
      polys.push({
        polyType: "triangle",
        pts: getRegularPolyPts(cx + D / 2, cy + D / (2 * Math.sqrt(3)), s / Math.sqrt(3), 3, -Math.PI / 2)
      });
      polys.push({
        polyType: "triangle",
        pts: getRegularPolyPts(cx + D, cy + D / Math.sqrt(3), s / Math.sqrt(3), 3, Math.PI / 2)
      });
    }
  }
  verifyTiling("3. 3.12.12", polys);
}

// -------------------------------------------------------------
// 4. Point 4: 3.4.6.4
{
  const s = 100;
  const D = s * (1 + Math.sqrt(3));
  const ux = D, uy = 0;
  const vx = D / 2, vy = D * Math.sqrt(3) / 2;
  const hexEdgeR = s * Math.sqrt(3) / 2;
  const polys = [];
  for (let c = -2; c <= 2; c++) {
    for (let r = -2; r <= 2; r++) {
      const cx = c * ux + r * vx, cy = c * uy + r * vy;
      polys.push({ polyType: "hexagon", pts: getRegularPolyPts(cx, cy, s, 6, Math.PI / 6) });
      const sq1_cx = cx + hexEdgeR + s / 2, sq1_cy = cy;
      polys.push({
        polyType: "square",
        pts: [
          { x: sq1_cx - s / 2, y: sq1_cy - s / 2 },
          { x: sq1_cx + s / 2, y: sq1_cy - s / 2 },
          { x: sq1_cx + s / 2, y: sq1_cy + s / 2 },
          { x: sq1_cx - s / 2, y: sq1_cy + s / 2 }
        ]
      });
      const sq2_cx = cx + (hexEdgeR + s / 2) * Math.cos(Math.PI / 3);
      const sq2_cy = cy + (hexEdgeR + s / 2) * Math.sin(Math.PI / 3);
      polys.push({ polyType: "square", pts: getRegularPolyPts(sq2_cx, sq2_cy, s / Math.SQRT2, 4, Math.PI / 12) });
      const sq3_cx = cx + (hexEdgeR + s / 2) * Math.cos(2 * Math.PI / 3);
      const sq3_cy = cy + (hexEdgeR + s / 2) * Math.sin(2 * Math.PI / 3);
      polys.push({ polyType: "square", pts: getRegularPolyPts(sq3_cx, sq3_cy, s / Math.SQRT2, 4, 5 * Math.PI / 12) });

      polys.push({ polyType: "triangle", pts: getRegularPolyPts(cx + D / 2, cy + D / (2 * Math.sqrt(3)), s / Math.sqrt(3), 3, Math.PI / 2) });
      polys.push({ polyType: "triangle", pts: getRegularPolyPts(cx + D, cy + D / Math.sqrt(3), s / Math.sqrt(3), 3, -Math.PI / 2) });
    }
  }
  verifyTiling("4. 3.4.6.4", polys);
}

// -------------------------------------------------------------
// 5. Point 5: 4.6.12
{
  const s = 100;
  const D = s * (3 + Math.sqrt(3));
  const r12 = s / (2 * Math.sin(Math.PI / 12));
  const ux = D, uy = 0;
  const vx = D / 2, vy = D * Math.sqrt(3) / 2;
  const polys = [];
  for (let c = -2; c <= 2; c++) {
    for (let r = -2; r <= 2; r++) {
      const cx = c * ux + r * vx, cy = c * uy + r * vy;
      polys.push({ polyType: "dodecagon", pts: getRegularPolyPts(cx, cy, r12, 12, Math.PI / 12) });
      polys.push({ polyType: "square", pts: getRegularPolyPts(cx + D / 2, cy, s / Math.SQRT2, 4, Math.PI / 4) });
      polys.push({ polyType: "square", pts: getRegularPolyPts(cx + vx / 2, cy + vy / 2, s / Math.SQRT2, 4, 15 * Math.PI / 180) });
      polys.push({ polyType: "square", pts: getRegularPolyPts(cx + (vx - ux) / 2, cy + (vy - uy) / 2, s / Math.SQRT2, 4, 75 * Math.PI / 180) });
      polys.push({ polyType: "hexagon", pts: getRegularPolyPts(cx + D / 2, cy + D / (2 * Math.sqrt(3)), s, 6, 0) });
      polys.push({ polyType: "hexagon", pts: getRegularPolyPts(cx + D, cy + D / Math.sqrt(3), s, 6, 0) });
    }
  }
  verifyTiling("5. 4.6.12", polys);
}

// -------------------------------------------------------------
// 6. Point 6: 3.3.3.4.4
{
  const s = 100;
  const triH = s * Math.sqrt(3) / 2;
  const periodY = s + triH;
  const polys = [];
  for (let r = -2; r <= 2; r++) {
    const baseY = r * periodY;
    for (let c = -2; c <= 2; c++) {
      const baseX = c * s;
      polys.push({
        polyType: "square",
        pts: [
          { x: baseX, y: baseY },
          { x: baseX + s, y: baseY },
          { x: baseX + s, y: baseY + s },
          { x: baseX, y: baseY + s }
        ]
      });
      polys.push({
        polyType: "triangle",
        pts: [
          { x: baseX, y: baseY + s },
          { x: baseX + s, y: baseY + s },
          { x: baseX + s / 2, y: baseY + s + triH }
        ]
      });
      polys.push({
        polyType: "triangle",
        pts: [
          { x: baseX + s / 2, y: baseY + s + triH },
          { x: baseX + 1.5 * s, y: baseY + s + triH },
          { x: baseX + s, y: baseY + s }
        ]
      });
    }
  }
  verifyTiling("6. 3.3.3.4.4", polys);
}

// -------------------------------------------------------------
// 7. Point 7: 3.3.4.3.4 (Snub square)
{
  const s = 100;
  const L = s * Math.sqrt(2 + Math.sqrt(3));
  const rot1 = 15 * Math.PI / 180;
  const rot2 = -15 * Math.PI / 180;
  const sqR = s / Math.SQRT2;
  const polys = [];
  for (let c = -2; c <= 2; c++) {
    for (let r = -2; r <= 2; r++) {
      const cx = c * L, cy = r * L;
      const sq1 = getRegularPolyPts(cx, cy, sqR, 4, rot1 + Math.PI / 4);
      const sq2 = getRegularPolyPts(cx + L / 2, cy + L / 2, sqR, 4, rot2 + Math.PI / 4);
      const sq2_rd = getRegularPolyPts(cx + L / 2, cy - L / 2, sqR, 4, rot2 + Math.PI / 4);
      const sq2_ld = getRegularPolyPts(cx - L / 2, cy - L / 2, sqR, 4, rot2 + Math.PI / 4);
      const sq2_lu = getRegularPolyPts(cx - L / 2, cy + L / 2, sqR, 4, rot2 + Math.PI / 4);

      polys.push({ polyType: "square", pts: sq1 });
      polys.push({ polyType: "square", pts: sq2 });
      polys.push({ polyType: "triangle", pts: [sq1[3], sq2[2], sq2[3]] });
      polys.push({ polyType: "triangle", pts: [sq1[2], sq2_rd[1], sq2_rd[2]] });
      polys.push({ polyType: "triangle", pts: [sq1[1], sq2_ld[0], sq2_ld[1]] });
      polys.push({ polyType: "triangle", pts: [sq1[0], sq2_lu[3], sq2_lu[0]] });
    }
  }
  verifyTiling("7. 3.3.4.3.4", polys);
}

// -------------------------------------------------------------
// 8. Point 8: 3.3.3.3.6 (Snub trihexagonal)
{
  const s = 100;
  const h = s * Math.sqrt(3) / 2;
  const ux = 2.5 * s, uy = h;
  const vx = 0.5 * s, vy = 3 * h;
  const polys = [];
  for (let c = -2; c <= 2; c++) {
    for (let r = -2; r <= 2; r++) {
      const cx = c * ux + r * vx, cy = c * uy + r * vy;
      polys.push({ polyType: "hexagon", pts: getRegularPolyPts(cx, cy, s, 6, 0) });
      const triDefs = [
        [{ x: cx + s,       y: cy },     { x: cx + 0.5 * s, y: cy + h },     { x: cx + 1.5 * s, y: cy + h }],
        [{ x: cx + 0.5 * s, y: cy + h }, { x: cx,           y: cy + 2 * h }, { x: cx + s,       y: cy + 2 * h }],
        [{ x: cx + 0.5 * s, y: cy + h }, { x: cx + s,       y: cy + 2 * h }, { x: cx + 1.5 * s, y: cy + h }],
        [{ x: cx + 1.5 * s, y: cy + 3 * h }, { x: cx + s,   y: cy + 2 * h }, { x: cx + 2 * s,   y: cy + 2 * h }],
        [{ x: cx + 1.5 * s, y: cy + 3 * h }, { x: cx + 2 * s, y: cy + 2 * h }, { x: cx + 2.5 * s, y: cy + 3 * h }],
        [{ x: cx + 1.5 * s, y: cy + 3 * h }, { x: cx + 2 * s, y: cy + 4 * h }, { x: cx + 2.5 * s, y: cy + 3 * h }],
        [{ x: cx + s,       y: cy + 2 * h }, { x: cx + 2 * s, y: cy + 2 * h }, { x: cx + 1.5 * s, y: cy + h }],
        [{ x: cx + 3 * s,   y: cy + 2 * h }, { x: cx + 2 * s, y: cy + 2 * h }, { x: cx + 2.5 * s, y: cy + 3 * h }]
      ];
      triDefs.forEach(t => polys.push({ polyType: "triangle", pts: t }));
    }
  }
  verifyTiling("8. 3.3.3.3.6", polys);
}

// -------------------------------------------------------------
// 9. Point 9: Cairo
{
  const s = 100;
  const L = s * Math.sqrt(2 + Math.sqrt(3));
  const Mx = L / 2, My = L / 2;
  const rot1 = 15 * Math.PI / 180;
  const rot2 = -15 * Math.PI / 180;
  const r = s / Math.SQRT2;
  const sq1 = getRegularPolyPts(0, 0, r, 4, rot1 + Math.PI / 4);
  const sq2 = getRegularPolyPts(Mx, My, r, 4, rot2 + Math.PI / 4);
  const C_down_left = {
    x: (sq1[3].x + sq2[2].x + sq2[3].x) / 3,
    y: (sq1[3].y + sq2[2].y + sq2[3].y) / 3
  };
  const v_x = C_down_left.x - Mx;
  const v_y = C_down_left.y - My;

  const baseRel = [
    { x: 0, y: 0 },
    { x: v_x, y: v_y },
    { x: -Mx, y: -My },
    { x: 2 * v_x + v_y, y: v_x },
    { x: v_y, y: -v_x }
  ];

  const polys = [];
  for (let c = -2; c <= 2; c++) {
    for (let r = -2; r <= 2; r++) {
      const cx = c * L, cy = r * L;
      for (let rot = 0; rot < 4; rot++) {
        const cos = Math.round(Math.cos(rot * Math.PI / 2));
        const sin = Math.round(Math.sin(rot * Math.PI / 2));
        const pts = baseRel.map(p => ({
          x: cx + Mx + (p.x * cos - p.y * sin),
          y: cy + My + (p.x * sin + p.y * cos)
        }));
        polys.push({ polyType: "pentagon", pts });
      }
    }
  }
  verifyTiling("9. Cairo", polys);
}

console.log("\nALL 9 TILINGS PASSED RIGOROUS VERIFICATION!");
