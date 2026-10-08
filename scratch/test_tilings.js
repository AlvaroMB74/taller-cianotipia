// Scratch script to test the 8 Archimedean tilings + Cairo
function getRegularPolygon(cx, cy, r, n, startAngle = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = startAngle + (i * 2 * Math.PI) / n;
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
}

function generateTilings(type, s, boundX, boundY) {
  const polys = [];

  if (type === "4.8.8") {
    const S = s * (1 + Math.SQRT2);
    const rOct = s / (2 * Math.sin(Math.PI / 8));
    const maxC = Math.ceil(boundX / S) + 1;
    const maxR = Math.ceil(boundY / S) + 1;

    for (let c = -maxC; c <= maxC; c++) {
      for (let r = -maxR; r <= maxR; r++) {
        const cx = c * S;
        const cy = r * S;
        if (Math.abs(cx) > boundX + S || Math.abs(cy) > boundY + S) continue;
        polys.push({ polyType: "octagon", pts: getRegularPolygon(cx, cy, rOct, 8, Math.PI / 8) });

        const sqX = cx + S / 2;
        const sqY = cy + S / 2;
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
  } else if (type === "3.6.3.6") {
    const ux = 2 * s, uy = 0;
    const vx = s, vy = s * Math.sqrt(3);
    const maxC = Math.ceil(boundX / ux) + 1;
    const maxR = Math.ceil(boundY / vy) + 1;

    for (let c = -maxC; c <= maxC; c++) {
      for (let r = -maxR; r <= maxR; r++) {
        const cx = c * ux + r * vx;
        const cy = c * uy + r * vy;
        if (Math.abs(cx) > boundX + 2 * s || Math.abs(cy) > boundY + 2 * s) continue;
        polys.push({ polyType: "hexagon", pts: getRegularPolygon(cx, cy, s, 6, 0) });

        // Upward triangle
        polys.push({
          polyType: "triangle",
          pts: [
            { x: cx + s, y: cy },
            { x: cx + 1.5 * s, y: cy + s * Math.sqrt(3) / 2 },
            { x: cx + 0.5 * s, y: cy + s * Math.sqrt(3) / 2 }
          ]
        });
        // Downward triangle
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
  } else if (type === "3.12.12") {
    const D = s * (2 + Math.sqrt(3));
    const r12 = s / (2 * Math.sin(Math.PI / 12));
    const ux = D, uy = 0;
    const vx = D / 2, vy = D * Math.sqrt(3) / 2;
    const maxC = Math.ceil(boundX / D) + 1;
    const maxR = Math.ceil(boundY / vy) + 1;

    for (let c = -maxC; c <= maxC; c++) {
      for (let r = -maxR; r <= maxR; r++) {
        const cx = c * ux + r * vx;
        const cy = c * uy + r * vy;
        if (Math.abs(cx) > boundX + D || Math.abs(cy) > boundY + D) continue;
        polys.push({ polyType: "dodecagon", pts: getRegularPolygon(cx, cy, r12, 12, Math.PI / 12) });

        // Triangle 1
        const a1 = Math.PI / 6;
        polys.push({
          polyType: "triangle",
          pts: [
            { x: cx + r12 * Math.cos(a1), y: cy + r12 * Math.sin(a1) },
            { x: cx + ux + r12 * Math.cos(5 * Math.PI / 6), y: cy + uy + r12 * Math.sin(5 * Math.PI / 6) },
            { x: cx + vx + r12 * Math.cos(3 * Math.PI / 2), y: cy + vy + r12 * Math.sin(3 * Math.PI / 2) }
          ]
        });

        // Triangle 2
        polys.push({
          polyType: "triangle",
          pts: [
            { x: cx + ux + r12 * Math.cos(Math.PI / 2), y: cy + uy + r12 * Math.sin(Math.PI / 2) },
            { x: cx + vx + r12 * Math.cos(-Math.PI / 6), y: cy + vy + r12 * Math.sin(-Math.PI / 6) },
            { x: cx + ux + vx + r12 * Math.cos(7 * Math.PI / 6), y: cy + uy + vy + r12 * Math.sin(7 * Math.PI / 6) }
          ]
        });
      }
    }
  } else if (type === "3.4.6.4") {
    const D = s * (1 + Math.sqrt(3));
    const ux = D, uy = 0;
    const vx = D / 2, vy = D * Math.sqrt(3) / 2;
    const maxC = Math.ceil(boundX / D) + 1;
    const maxR = Math.ceil(boundY / vy) + 1;

    for (let c = -maxC; c <= maxC; c++) {
      for (let r = -maxR; r <= maxR; r++) {
        const cx = c * ux + r * vx;
        const cy = c * uy + r * vy;
        if (Math.abs(cx) > boundX + D || Math.abs(cy) > boundY + D) continue;

        // Hexagon with vertical left & right edges (angle offset Math.PI / 6)
        polys.push({ polyType: "hexagon", pts: getRegularPolygon(cx, cy, s, 6, Math.PI / 6) });

        // 3 Squares attached to 3 edges of the hexagon:
        // Square 1: along horizontal axis (angle 0 direction)
        const hexEdgeR = s * Math.sqrt(3) / 2;
        const sq1_cx = cx + hexEdgeR + s / 2;
        const sq1_cy = cy;
        polys.push({
          polyType: "square",
          pts: [
            { x: sq1_cx - s / 2, y: sq1_cy - s / 2 },
            { x: sq1_cx + s / 2, y: sq1_cy - s / 2 },
            { x: sq1_cx + s / 2, y: sq1_cy + s / 2 },
            { x: sq1_cx - s / 2, y: sq1_cy + s / 2 }
          ]
        });

        // Square 2: along 60 deg direction
        const sq2_cx = cx + (hexEdgeR + s / 2) * Math.cos(Math.PI / 3);
        const sq2_cy = cy + (hexEdgeR + s / 2) * Math.sin(Math.PI / 3);
        const sq2_pts = getRegularPolygon(sq2_cx, sq2_cy, s / Math.SQRT2, 4, Math.PI / 12);
        polys.push({ polyType: "square", pts: sq2_pts });

        // Square 3: along 120 deg direction
        const sq3_cx = cx + (hexEdgeR + s / 2) * Math.cos(2 * Math.PI / 3);
        const sq3_cy = cy + (hexEdgeR + s / 2) * Math.sin(2 * Math.PI / 3);
        const sq3_pts = getRegularPolygon(sq3_cx, sq3_cy, s / Math.SQRT2, 4, 5 * Math.PI / 12);
        polys.push({ polyType: "square", pts: sq3_pts });

        // 2 Triangles filling the gaps between squares
        // Triangle 1: centroid at cx + D/2, cy + D/(2*sqrt(3))
        const t1_cx = cx + D / 2;
        const t1_cy = cy + D / (2 * Math.sqrt(3));
        const rTri = s / Math.sqrt(3);
        polys.push({ polyType: "triangle", pts: getRegularPolygon(t1_cx, t1_cy, rTri, 3, -Math.PI / 2) });

        // Triangle 2: centroid at cx + D, cy + D/sqrt(3)
        const t2_cx = cx + D;
        const t2_cy = cy + D / Math.sqrt(3);
        polys.push({ polyType: "triangle", pts: getRegularPolygon(t2_cx, t2_cy, rTri, 3, Math.PI / 2) });
      }
    }
  } else if (type === "4.6.12") {
    // Truncated trihexagonal (Gran rombitrihexagonal)
    const D = s * (3 + Math.sqrt(3));
    const r12 = s / (2 * Math.sin(Math.PI / 12));
    const ux = D, uy = 0;
    const vx = D / 2, vy = D * Math.sqrt(3) / 2;
    const maxC = Math.ceil(boundX / D) + 1;
    const maxR = Math.ceil(boundY / vy) + 1;

    for (let c = -maxC; c <= maxC; c++) {
      for (let r = -maxR; r <= maxR; r++) {
        const cx = c * ux + r * vx;
        const cy = c * uy + r * vy;
        if (Math.abs(cx) > boundX + D || Math.abs(cy) > boundY + D) continue;

        // Dodecagon
        polys.push({ polyType: "dodecagon", pts: getRegularPolygon(cx, cy, r12, 12, 0) });

        // Squares between adjacent dodecagons
        const midX1 = cx + D / 2, midY1 = cy;
        polys.push({
          polyType: "square",
          pts: [
            { x: midX1 - s / 2, y: midY1 - s / 2 },
            { x: midX1 + s / 2, y: midY1 - s / 2 },
            { x: midX1 + s / 2, y: midY1 + s / 2 },
            { x: midX1 - s / 2, y: midY1 + s / 2 }
          ]
        });

        const midX2 = cx + vx / 2, midY2 = cy + vy / 2;
        polys.push({ polyType: "square", pts: getRegularPolygon(midX2, midY2, s / Math.SQRT2, 4, Math.PI / 12) });

        const midX3 = cx + (ux - vx) / 2, midY3 = cy - vy / 2;
        polys.push({ polyType: "square", pts: getRegularPolygon(midX3, midY3, s / Math.SQRT2, 4, -Math.PI / 12) });

        // Hexagons at the centroids of the triangular gaps
        const h1_cx = cx + D / 2;
        const h1_cy = cy + D / (2 * Math.sqrt(3));
        polys.push({ polyType: "hexagon", pts: getRegularPolygon(h1_cx, h1_cy, s, 6, Math.PI / 6) });

        const h2_cx = cx + D;
        const h2_cy = cy + D / Math.sqrt(3);
        polys.push({ polyType: "hexagon", pts: getRegularPolygon(h2_cx, h2_cy, s, 6, Math.PI / 6) });
      }
    }
  } else if (type === "3.3.3.4.4") {
    // Elongated triangular
    const triH = s * Math.sqrt(3) / 2;
    const periodY = s + triH;
    const maxC = Math.ceil(boundX / s) + 1;
    const maxR = Math.ceil(boundY / periodY) + 1;

    for (let r = -maxR; r <= maxR; r++) {
      const baseY = r * periodY;
      for (let c = -maxC; c <= maxC; c++) {
        const baseX = c * s;
        // Square
        polys.push({
          polyType: "square",
          pts: [
            { x: baseX, y: baseY },
            { x: baseX + s, y: baseY },
            { x: baseX + s, y: baseY + s },
            { x: baseX, y: baseY + s }
          ]
        });

        // Upward triangle in triangular band
        polys.push({
          polyType: "triangle",
          pts: [
            { x: baseX, y: baseY + s },
            { x: baseX + s, y: baseY + s },
            { x: baseX + s / 2, y: baseY + s + triH }
          ]
        });

        // Downward triangle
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
  } else if (type === "3.3.4.3.4") {
    // Snub square
    const L = s * Math.sqrt(2 + Math.sqrt(3));
    const rot = Math.PI / 12; // 15 deg
    const maxC = Math.ceil(boundX / L) + 1;
    const maxR = Math.ceil(boundY / L) + 1;
    const sqR = s / Math.SQRT2;

    for (let c = -maxC; c <= maxC; c++) {
      for (let r = -maxR; r <= maxR; r++) {
        const cx = c * L;
        const cy = r * L;

        // Two squares per cell
        const sq1 = getRegularPolygon(cx, cy, sqR, 4, rot + Math.PI / 4);
        const sq2 = getRegularPolygon(cx + L / 2, cy + L / 2, sqR, 4, rot + Math.PI / 4);
        polys.push({ polyType: "square", pts: sq1 });
        polys.push({ polyType: "square", pts: sq2 });

        // 4 Triangles connecting squares
        // Between sq1 bottom-right and adjacent vertices
        // Each corner of the snub square cell has equilateral triangles of side s
        // Let's connect vertex pairs:
        polys.push({
          polyType: "triangle",
          pts: [sq1[0], sq2[2], { x: sq1[0].x + s * Math.cos(rot - Math.PI / 6), y: sq1[0].y + s * Math.sin(rot - Math.PI / 6) }]
        });
        polys.push({
          polyType: "triangle",
          pts: [sq1[1], sq2[3], { x: sq1[1].x + s * Math.cos(rot + Math.PI / 3), y: sq1[1].y + s * Math.sin(rot + Math.PI / 3) }]
        });
        polys.push({
          polyType: "triangle",
          pts: [sq1[2], sq2[0], { x: sq1[2].x + s * Math.cos(rot + 5 * Math.PI / 6), y: sq1[2].y + s * Math.sin(rot + 5 * Math.PI / 6) }]
        });
        polys.push({
          polyType: "triangle",
          pts: [sq1[3], sq2[1], { x: sq1[3].x + s * Math.cos(rot - 2 * Math.PI / 3), y: sq1[3].y + s * Math.sin(rot - 2 * Math.PI / 3) }]
        });
      }
    }
  } else if (type === "3.3.3.3.6") {
    // Snub trihexagonal (hexágonos rodeados de triángulos)
    // Hexagons separated by rings of triangles
    const D = s * Math.sqrt(7);
    const ang = Math.atan2(Math.sqrt(3), 5); // ~19.1 deg
    const ux = D * Math.cos(ang), uy = D * Math.sin(ang);
    const vx = D * Math.cos(ang + Math.PI / 3), vy = D * Math.sin(ang + Math.PI / 3);
    const maxC = Math.ceil(boundX / D) + 1;
    const maxR = Math.ceil(boundY / D) + 1;

    for (let c = -maxC; c <= maxC; c++) {
      for (let r = -maxR; r <= maxR; r++) {
        const cx = c * ux + r * vx;
        const cy = c * uy + r * vy;
        if (Math.abs(cx) > boundX + D || Math.abs(cy) > boundY + D) continue;

        // Central Hexagon
        const hexPts = getRegularPolygon(cx, cy, s, 6, ang);
        polys.push({ polyType: "hexagon", pts: hexPts });

        // Ring of 6 triangles on the 6 edges
        for (let i = 0; i < 6; i++) {
          const p1 = hexPts[i];
          const p2 = hexPts[(i + 1) % 6];
          // Outward equilateral triangle
          const mx = (p1.x + p2.x) / 2;
          const my = (p1.y + p2.y) / 2;
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          // Normal pointing outward
          const nx = -dy * Math.sqrt(3) / 2;
          const ny = dx * Math.sqrt(3) / 2;
          polys.push({
            polyType: "triangle",
            pts: [p1, p2, { x: mx + nx, y: my + ny }]
          });

          // Second ring triangle between adjacent edge triangles
          const pPrev = hexPts[(i + 5) % 6];
          const mPrevX = (pPrev.x + p1.x) / 2;
          const mPrevY = (pPrev.y + p1.y) / 2;
          const dPrevX = p1.x - pPrev.x;
          const dPrevY = p1.y - pPrev.y;
          const tipPrev = { x: mPrevX - dPrevY * Math.sqrt(3) / 2, y: mPrevY + dPrevX * Math.sqrt(3) / 2 };
          const tipCur = { x: mx + nx, y: my + ny };
          polys.push({
            polyType: "triangle",
            pts: [p1, tipPrev, tipCur]
          });
        }
      }
    }
  } else if (type === "cairo") {
    // Cairo pentagonal tiling
    const a = s * (Math.sqrt(3) - 1) / Math.SQRT2;
    const b = s;
    const L = s * (1 + Math.sqrt(3));
    const maxC = Math.ceil(boundX / L) + 1;
    const maxR = Math.ceil(boundY / L) + 1;

    for (let c = -maxC; c <= maxC; c++) {
      for (let r = -maxR; r <= maxR; r++) {
        const cx = c * L;
        const cy = r * L;
        if (Math.abs(cx) > boundX + L || Math.abs(cy) > boundY + L) continue;

        // 4 pentagons meeting at (cx, cy)
        // Cairo pentagon has angles 120, 120, 90, 120, 90
        const d = L / 2;
        // Pent 1
        polys.push({
          polyType: "pentagon",
          pts: [
            { x: cx, y: cy },
            { x: cx + d, y: cy },
            { x: cx + d + s * 0.3, y: cy + d * 0.6 },
            { x: cx + d * 0.6, y: cy + d + s * 0.3 },
            { x: cx, y: cy + d }
          ]
        });
        // Pent 2
        polys.push({
          polyType: "pentagon",
          pts: [
            { x: cx, y: cy },
            { x: cx, y: cy + d },
            { x: cx - d * 0.6, y: cy + d + s * 0.3 },
            { x: cx - d - s * 0.3, y: cy + d * 0.6 },
            { x: cx - d, y: cy }
          ]
        });
        // Pent 3
        polys.push({
          polyType: "pentagon",
          pts: [
            { x: cx, y: cy },
            { x: cx - d, y: cy },
            { x: cx - d - s * 0.3, y: cy - d * 0.6 },
            { x: cx - d * 0.6, y: cy - d - s * 0.3 },
            { x: cx, y: cy - d }
          ]
        });
        // Pent 4
        polys.push({
          polyType: "pentagon",
          pts: [
            { x: cx, y: cy },
            { x: cx, y: cy - d },
            { x: cx + d * 0.6, y: cy - d - s * 0.3 },
            { x: cx + d + s * 0.3, y: cy - d * 0.6 },
            { x: cx + d, y: cy }
          ]
        });
      }
    }
  }

  return polys;
}

const types = ["4.8.8", "3.6.3.6", "3.12.12", "3.4.6.4", "4.6.12", "3.3.3.4.4", "3.3.4.3.4", "3.3.3.3.6", "cairo"];
for (const t of types) {
  const polys = generateTilings(t, 40, 200, 200);
  console.log(`Type ${t}: generated ${polys.length} polygons.`);
  let hasNaN = false;
  for (const p of polys) {
    for (const pt of p.pts) {
      if (isNaN(pt.x) || isNaN(pt.y)) hasNaN = true;
    }
  }
  if (hasNaN) console.error(`ERROR: NaN found in ${t}`);
}
console.log("ALL TESTS COMPLETED SUCCESSFULLY!");
