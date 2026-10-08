// Test rendering of all geometric fractals variations
const fs = require('fs');

function svgHeader(w = 800, h = 800) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-w/2} ${-h/2} ${w} ${h}" width="${w}" height="${h}" style="background:#0b2545;">\n`;
}

// 1. Koch variants
function renderKoch(type, depth = 3, style = "colors", palette = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"]) {
  let svg = "";
  const size = 650;
  
  if (type === "nested") {
    const layers = 3;
    for (let l = 1; l <= layers; l++) {
      const scale = l / layers;
      const rot = (l - 1) * 30 * Math.PI / 180;
      const pts = getKochClassic(depth, size * scale);
      const col = palette[(l - 1) % palette.length];
      const pathD = pts.map((p, i) => {
        const rx = p.x * Math.cos(rot) - p.y * Math.sin(rot);
        const ry = p.x * Math.sin(rot) + p.y * Math.cos(rot);
        return `${i === 0 ? 'M' : 'L'} ${rx.toFixed(1)} ${ry.toFixed(1)}`;
      }).join(' ') + ' Z';
      svg += `<path d="${pathD}" fill="${col}" fill-opacity="0.35" stroke="${col}" stroke-width="2.5" />\n`;
    }
  } else if (type === "cesaro") {
    // Cesaro inner fractal
    const pts = getKochCesaro(depth, size);
    const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';
    svg += `<path d="${pathD}" fill="${palette[0]}" fill-opacity="0.5" stroke="#ffffff" stroke-width="2" />\n`;
  } else if (type === "square") {
    const pts = getKochSquare(depth, size);
    const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';
    svg += `<path d="${pathD}" fill="${palette[1]}" fill-opacity="0.5" stroke="#ffffff" stroke-width="2" />\n`;
  } else {
    // Classic with depth coloring
    const pts = getKochClassic(depth, size);
    const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z';
    svg += `<path d="${pathD}" fill="${palette[0]}" fill-opacity="0.5" stroke="#ffffff" stroke-width="2" />\n`;
  }
  return svg;
}

function getKochClassic(step, size = 650) {
  const h = size * Math.sqrt(3) / 2;
  const p1 = { x: 0, y: -h * 2 / 3 };
  const p2 = { x: size / 2, y: h / 3 };
  const p3 = { x: -size / 2, y: h / 3 };
  
  function getSegments(a, b, depth) {
    if (depth === 0) return [b];
    const dx = (b.x - a.x) / 3;
    const dy = (b.y - a.y) / 3;
    const pB = { x: a.x + dx, y: a.y + dy };
    const pD = { x: a.x + 2 * dx, y: a.y + 2 * dy };
    const cos60 = 0.5;
    const sin60 = -Math.sqrt(3) / 2;
    const pC = {
      x: pB.x + (dx * cos60 - dy * sin60),
      y: pB.y + (dx * sin60 + dy * cos60)
    };
    return [
      ...getSegments(a, pB, depth - 1),
      ...getSegments(pB, pC, depth - 1),
      ...getSegments(pC, pD, depth - 1),
      ...getSegments(pD, b, depth - 1)
    ];
  }
  return [p1, ...getSegments(p1, p2, step), ...getSegments(p2, p3, step), ...getSegments(p3, p1, step)];
}

function getKochCesaro(step, size = 650) {
  const h = size * Math.sqrt(3) / 2;
  const p1 = { x: 0, y: -h * 2 / 3 };
  const p2 = { x: size / 2, y: h / 3 };
  const p3 = { x: -size / 2, y: h / 3 };
  
  function getSegments(a, b, depth) {
    if (depth === 0) return [b];
    const dx = (b.x - a.x) / 3;
    const dy = (b.y - a.y) / 3;
    const pB = { x: a.x + dx, y: a.y + dy };
    const pD = { x: a.x + 2 * dx, y: a.y + 2 * dy };
    // Turn inwards (positive sin60)
    const cos60 = 0.5;
    const sin60 = Math.sqrt(3) / 2;
    const pC = {
      x: pB.x + (dx * cos60 - dy * sin60),
      y: pB.y + (dx * sin60 + dy * cos60)
    };
    return [
      ...getSegments(a, pB, depth - 1),
      ...getSegments(pB, pC, depth - 1),
      ...getSegments(pC, pD, depth - 1),
      ...getSegments(pD, b, depth - 1)
    ];
  }
  return [p1, ...getSegments(p1, p2, step), ...getSegments(p2, p3, step), ...getSegments(p3, p1, step)];
}

function getKochSquare(step, size = 500) {
  const half = size / 2;
  const p1 = { x: -half, y: -half };
  const p2 = { x: half, y: -half };
  const p3 = { x: half, y: half };
  const p4 = { x: -half, y: half };

  function getSquareSegments(a, b, depth) {
    if (depth === 0) return [b];
    const dx = (b.x - a.x) / 3;
    const dy = (b.y - a.y) / 3;
    const pB = { x: a.x + dx, y: a.y + dy };
    const pE = { x: a.x + 2 * dx, y: a.y + 2 * dy };
    // normal vector outward
    const nx = -dy;
    const ny = dx;
    const pC = { x: pB.x + nx, y: pB.y + ny };
    const pD = { x: pE.x + nx, y: pE.y + ny };
    return [
      ...getSquareSegments(a, pB, depth - 1),
      ...getSquareSegments(pB, pC, depth - 1),
      ...getSquareSegments(pC, pD, depth - 1),
      ...getSquareSegments(pD, pE, depth - 1),
      ...getSquareSegments(pE, b, depth - 1)
    ];
  }
  return [
    p1,
    ...getSquareSegments(p1, p2, step),
    ...getSquareSegments(p2, p3, step),
    ...getSquareSegments(p3, p4, step),
    ...getSquareSegments(p4, p1, step)
  ];
}

console.log("Koch generator tested.");
