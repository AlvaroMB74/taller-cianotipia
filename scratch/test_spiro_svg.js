const fs = require('fs');

function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function computeSpirographPoints(type, R_val, r_val, d_val, penIdx, totalPens, maxPoints = 3500) {
  const R = R_val * 3.5;
  const r = r_val * 3.5;
  const d = (type === "guilloche") ? d_val * 3.5 : d_val * 3.5 * (1 - 0.16 * penIdx);
  const phase = (type === "guilloche") ? (penIdx * Math.PI / (totalPens * 4)) : (penIdx * Math.PI / 48);

  const g = gcd(Math.round(R), Math.round(r));
  const totalRevolutions = Math.min(60, Math.round(r) / g);
  const maxTheta = totalRevolutions * 2 * Math.PI;

  const pts = [];
  const dTheta = Math.max(0.005, maxTheta / maxPoints);

  const isEpi = (type === "epi");
  const sumDiff = isEpi ? (R + r) : (R - r);
  const ratio = sumDiff / r;

  const maxExtent = sumDiff + d;
  const scale = (maxExtent > 850) ? (850 / maxExtent) : 1.0;

  for (let theta = 0; theta <= maxTheta; theta += dTheta) {
    const t = theta + phase;
    let x, y;
    if (isEpi) {
      x = (sumDiff * Math.cos(t) - d * Math.cos(ratio * t)) * scale;
      y = (sumDiff * Math.sin(t) - d * Math.sin(ratio * t)) * scale;
    } else {
      x = (sumDiff * Math.cos(t) + d * Math.cos(ratio * t)) * scale;
      y = (sumDiff * Math.sin(t) - d * Math.sin(ratio * t)) * scale;
    }

    // Tangent angle
    const dx = isEpi ? (-sumDiff * Math.sin(t) + d * ratio * Math.sin(ratio * t)) : (-sumDiff * Math.sin(t) - d * ratio * Math.sin(ratio * t));
    const dy = isEpi ? (sumDiff * Math.cos(t) - d * ratio * Math.cos(ratio * t)) : (sumDiff * Math.cos(t) - d * ratio * Math.cos(ratio * t));
    const speed = Math.hypot(dx, dy);
    const nx = -dy / (speed || 1);
    const ny = dx / (speed || 1);
    const tangAngle = Math.atan2(dy, dx);

    pts.push({ x, y, nx, ny, speed, tangAngle, frac: theta / maxTheta });
  }

  return { pts, totalRevolutions };
}

const palette = ["#2563eb", "#10b981", "#f59e0b", "#ef4444"];

function renderSpiroSVG(type, pensCount, strokeStyle, filename) {
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-900 -900 1800 1800" width="900" height="900" style="background:#0f172a;">\n`;

  for (let p = 0; p < pensCount; p++) {
    const { pts } = computeSpirographPoints(type, 240, 68, 110, p, pensCount);
    const col = palette[p % palette.length];

    if (strokeStyle === "uniform") {
      let pathData = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        pathData += ` L ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
      }
      svg += `  <path d="${pathData}" fill="none" stroke="${col}" stroke-width="2.5" opacity="0.85" />\n`;
    } else if (strokeStyle === "ribbon") {
      // Variable width ribbon using quad strip or segments
      // Let's create outer and inner edges
      let pathUpper = `M ${(pts[0].x + pts[0].nx * 3).toFixed(1)} ${(pts[0].y + pts[0].ny * 3).toFixed(1)}`;
      let pathLower = ``;
      
      for (let i = 1; i < pts.length; i++) {
        const pt = pts[i];
        // Calligraphic width variation based on 45 deg angle
        const angleDiff = pt.tangAngle - Math.PI / 4;
        const w = 1.2 + 5.5 * Math.pow(Math.sin(angleDiff), 2);
        pathUpper += ` L ${(pt.x + pt.nx * w).toFixed(1)} ${(pt.y + pt.ny * w).toFixed(1)}`;
      }
      for (let i = pts.length - 1; i >= 0; i--) {
        const pt = pts[i];
        const angleDiff = pt.tangAngle - Math.PI / 4;
        const w = 1.2 + 5.5 * Math.pow(Math.sin(angleDiff), 2);
        pathLower += ` L ${(pt.x - pt.nx * w).toFixed(1)} ${(pt.y - pt.ny * w).toFixed(1)}`;
      }
      svg += `  <path d="${pathUpper} ${pathLower} Z" fill="${col}" opacity="0.7" />\n`;
    } else if (strokeStyle === "double_ribbon") {
      const w = 4.0;
      let path1 = `M ${(pts[0].x + pts[0].nx * w).toFixed(1)} ${(pts[0].y + pts[0].ny * w).toFixed(1)}`;
      let path2 = `M ${(pts[0].x - pts[0].nx * w).toFixed(1)} ${(pts[0].y - pts[0].ny * w).toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        path1 += ` L ${(pts[i].x + pts[i].nx * w).toFixed(1)} ${(pts[i].y + pts[i].ny * w).toFixed(1)}`;
        path2 += ` L ${(pts[i].x - pts[i].nx * w).toFixed(1)} ${(pts[i].y - pts[i].ny * w).toFixed(1)}`;
      }
      svg += `  <path d="${path1}" fill="none" stroke="${col}" stroke-width="1.8" opacity="0.9" />\n`;
      svg += `  <path d="${path2}" fill="none" stroke="${col}" stroke-width="1.8" opacity="0.9" />\n`;
    }
  }

  svg += `</svg>`;
  fs.writeFileSync(filename, svg, 'utf8');
}

renderSpiroSVG("hypo", 3, "ribbon", "scratch/spiro_ribbon.svg");
renderSpiroSVG("epi", 3, "ribbon", "scratch/spiro_epi_ribbon.svg");
renderSpiroSVG("guilloche", 4, "double_ribbon", "scratch/spiro_guilloche.svg");
console.log('Saved spirograph SVGs successfully.');
