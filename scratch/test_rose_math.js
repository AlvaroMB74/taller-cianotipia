const fs = require('fs');

function computeRosePoints(type, k, layers, twistDeg, maxRadius = 850) {
  const layerData = [];
  const maxTheta = (k % 2 === 0 ? 2 : 1) * Math.PI;
  const twistRad = (twistDeg * Math.PI) / 180;

  for (let l = 1; l <= layers; l++) {
    const radius = (maxRadius / layers) * l;
    const layerPhase = (l - 1) * twistRad;
    const pts = [];

    if (type === "maurer") {
      // Maurer Rose with d = 29 or 71 or parameterized
      const dDeg = 71;
      const dRad = (dDeg * Math.PI) / 180;
      for (let i = 0; i <= 360; i++) {
        const theta = i * dRad;
        const r = radius * Math.sin(k * theta);
        const x = r * Math.cos(theta + layerPhase);
        const y = r * Math.sin(theta + layerPhase);
        pts.push({ x, y, frac: i / 360, theta });
      }
    } else if (type === "twisted") {
      // Twisted organic rose: r(theta) modulated with golden torsion
      const dTheta = 0.005;
      for (let theta = 0; theta <= maxTheta; theta += dTheta) {
        const r = radius * (Math.cos(k * theta) + 0.28 * Math.sin(2 * k * theta));
        // Spiral twist: angle rotated as function of r
        const angle = theta + layerPhase + 0.35 * (r / radius);
        const x = r * Math.cos(angle);
        const y = r * Math.sin(angle);
        const tangAngle = theta + Math.PI / 2;
        const nx = -Math.sin(tangAngle);
        const ny = Math.cos(tangAngle);
        pts.push({ x, y, nx, ny, tangAngle, frac: theta / maxTheta, theta });
      }
    } else {
      // Classic Rhodonea with interlayer phase
      const dTheta = 0.005;
      for (let theta = 0; theta <= maxTheta; theta += dTheta) {
        const r = radius * Math.cos(k * theta);
        const x = r * Math.cos(theta + layerPhase);
        const y = r * Math.sin(theta + layerPhase);
        const dx = -radius * k * Math.sin(k * theta) * Math.cos(theta + layerPhase) - r * Math.sin(theta + layerPhase);
        const dy = -radius * k * Math.sin(k * theta) * Math.sin(theta + layerPhase) + r * Math.cos(theta + layerPhase);
        const speed = Math.hypot(dx, dy) || 1;
        const nx = -dy / speed;
        const ny = dx / speed;
        const tangAngle = Math.atan2(dy, dx);
        pts.push({ x, y, nx, ny, tangAngle, frac: theta / maxTheta, theta });
      }
    }

    layerData.push({ layerIndex: l - 1, radius, pts });
  }

  return layerData;
}

const res = computeRosePoints("twisted", 5, 3, 15);
console.log('Generated layers:', res.length, 'points in layer 0:', res[0].pts.length);
