const fs = require('fs');

// Mathematical test of Spirograph multi-pen, ribbons, and gradients
function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function computeSpirographPoints(type, R_val, r_val, d_val, penIdx, totalPens, maxPoints = 5000) {
  const R = R_val * 3.5;
  const r = r_val * 3.5;
  // Offset d for each pen like holes in spirograph wheel
  const d = (type === "guilloche") ? d_val * 3.5 : d_val * 3.5 * (1 - 0.16 * penIdx);
  const phase = (type === "guilloche") ? (penIdx * Math.PI / (totalPens * 4)) : (penIdx * Math.PI / 48);

  const g = gcd(Math.round(R), Math.round(r));
  const totalRevolutions = Math.min(100, Math.round(r) / g);
  const maxTheta = totalRevolutions * 2 * Math.PI;

  const pts = [];
  const dTheta = Math.max(0.004, maxTheta / maxPoints);

  const isEpi = (type === "epi");
  const sign = isEpi ? 1 : -1;
  const sumDiff = isEpi ? (R + r) : (R - r);
  const ratio = sumDiff / r;

  // Scale factor to fit 1800x1800 viewport
  const maxExtent = sumDiff + d;
  const scale = (maxExtent > 850) ? (850 / maxExtent) : 1.0;

  for (let theta = 0; theta <= maxTheta; theta += dTheta) {
    const t = theta + phase;
    let x, y;
    if (isEpi) {
      x = (sumDiff * Math.cos(t) - d * Math.cos(ratio * t)) * scale;
      y = (sumDiff * Math.sin(t) - d * Math.sin(ratio * t)) * scale;
    } else {
      // Hypo or Guilloche
      x = (sumDiff * Math.cos(t) + d * Math.cos(ratio * t)) * scale;
      y = (sumDiff * Math.sin(t) - d * Math.sin(ratio * t)) * scale;
    }

    // Derivative / tangent vector for ribbon thickness
    const dx = -sumDiff * Math.sin(t) - sign * d * ratio * Math.sin(ratio * t);
    const dy = sumDiff * Math.cos(t) - d * ratio * Math.cos(ratio * t);
    const speed = Math.hypot(dx, dy);
    const nx = -dy / (speed || 1);
    const ny = dx / (speed || 1);

    pts.push({ x, y, nx, ny, speed, theta, frac: theta / maxTheta });
  }

  return { pts, totalRevolutions };
}

console.log('Testing spirograph math:');
const resHypo = computeSpirographPoints("hypo", 240, 68, 110, 0, 3);
console.log('Hypo revs:', resHypo.totalRevolutions, 'points:', resHypo.pts.length);
const resEpi = computeSpirographPoints("epi", 200, 60, 90, 0, 3);
console.log('Epi revs:', resEpi.totalRevolutions, 'points:', resEpi.pts.length);
