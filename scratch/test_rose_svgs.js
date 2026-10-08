const fs = require('fs');

const palette = ["#2563eb", "#10b981", "#f59e0b", "#ef4444"];

function renderRoseSVG(type, k, layers, twistDeg, filename) {
  const maxRadius = 850;
  const maxTheta = (k % 2 === 0 ? 2 : 1) * Math.PI;
  const twistRad = (twistDeg * Math.PI) / 180;

  let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-900 -900 1800 1800" width="900" height="900" style="background:#0f172a;">\n`;

  for (let l = 1; l <= layers; l++) {
    const radius = (maxRadius / layers) * l;
    const layerPhase = (l - 1) * twistRad;
    const col = palette[(l - 1) % palette.length];

    if (type === "maurer") {
      const dDeg = 71;
      const dRad = (dDeg * Math.PI) / 180;
      let pathData = "";
      for (let i = 0; i <= 360; i++) {
        const theta = i * dRad;
        const r = radius * Math.sin(k * theta);
        const x = r * Math.cos(theta + layerPhase);
        const y = r * Math.sin(theta + layerPhase);
        pathData += (i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      svg += `  <path d="${pathData} Z" fill="none" stroke="${col}" stroke-width="2" opacity="0.85" />\n`;
    } else if (type === "petals_fill") {
      let pathData = "";
      const dTheta = 0.005;
      let isFirst = true;
      for (let theta = 0; theta <= maxTheta; theta += dTheta) {
        const r = radius * Math.cos(k * theta);
        const x = r * Math.cos(theta + layerPhase);
        const y = r * Math.sin(theta + layerPhase);
        if (isFirst) {
          pathData += `M ${x.toFixed(1)} ${y.toFixed(1)}`;
          isFirst = false;
        } else {
          pathData += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
        }
      }
      svg += `  <path d="${pathData} Z" fill="${col}" fill-opacity="0.25" stroke="${col}" stroke-width="3" />\n`;
    } else if (type === "twisted") {
      // Ribbon with twisted petals
      const dTheta = 0.005;
      const pts = [];
      for (let theta = 0; theta <= maxTheta; theta += dTheta) {
        const r = radius * (Math.cos(k * theta) + 0.25 * Math.sin(2 * k * theta));
        const angle = theta + layerPhase + 0.35 * (r / radius);
        const x = r * Math.cos(angle);
        const y = r * Math.sin(angle);
        const tangAngle = theta + Math.PI / 2;
        const nx = -Math.sin(tangAngle);
        const ny = Math.cos(tangAngle);
        pts.push({ x, y, nx, ny, tangAngle });
      }

      let pathUpper = `M ${(pts[0].x + pts[0].nx * 2).toFixed(1)} ${(pts[0].y + pts[0].ny * 2).toFixed(1)}`;
      let pathLower = ``;
      for (let i = 1; i < pts.length; i++) {
        const pt = pts[i];
        const w = 1.0 + 5.0 * Math.pow(Math.sin(pt.tangAngle), 2);
        pathUpper += ` L ${(pt.x + pt.nx * w).toFixed(1)} ${(pt.y + pt.ny * w).toFixed(1)}`;
      }
      for (let i = pts.length - 1; i >= 0; i--) {
        const pt = pts[i];
        const w = 1.0 + 5.0 * Math.pow(Math.sin(pt.tangAngle), 2);
        pathLower += ` L ${(pt.x - pt.nx * w).toFixed(1)} ${(pt.y - pt.ny * w).toFixed(1)}`;
      }
      svg += `  <path d="${pathUpper} ${pathLower} Z" fill="${col}" opacity="0.75" />\n`;
    } else {
      // Classic with ribbon
      let pathData = "";
      const dTheta = 0.005;
      let isFirst = true;
      for (let theta = 0; theta <= maxTheta; theta += dTheta) {
        const r = radius * Math.cos(k * theta);
        const x = r * Math.cos(theta + layerPhase);
        const y = r * Math.sin(theta + layerPhase);
        if (isFirst) {
          pathData += `M ${x.toFixed(1)} ${y.toFixed(1)}`;
          isFirst = false;
        } else {
          pathData += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
        }
      }
      svg += `  <path d="${pathData} Z" fill="none" stroke="${col}" stroke-width="3" opacity="0.9" />\n`;
    }
  }

  svg += `</svg>`;
  fs.writeFileSync(filename, svg, 'utf8');
}

renderRoseSVG("rhodonea", 5, 4, 18, "scratch/rose_rhodonea.svg");
renderRoseSVG("maurer", 6, 3, 10, "scratch/rose_maurer.svg");
renderRoseSVG("twisted", 5, 4, 15, "scratch/rose_twisted.svg");
renderRoseSVG("petals_fill", 7, 3, 25, "scratch/rose_petals_fill.svg");
console.log('Saved all 4 artistic rose SVGs successfully.');
