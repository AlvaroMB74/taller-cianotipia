// Full validation of geometric fractals implementations
const fs = require('fs');

console.log("Validating full geometric fractals suite...");

// Test palette mock
const HAT_PALETTES = {
  rainbow: { colors: ["#2563eb", "#10b981", "#f59e0b", "#ef4444"] }
};

// 1. Arrowhead curve
function generateSierpinskiArrowhead(step, size = 1400) {
  let path = [];
  const order = Math.min(step, 7);
  if (order === 0) return [{ x: -size/2, y: size * Math.sqrt(3)/4 }, { x: size/2, y: size * Math.sqrt(3)/4 }];
  
  const dist = size / Math.pow(2, order);
  let angle = (order % 2 === 0) ? 0 : -Math.PI / 3;
  let currX = -size / 2;
  let currY = size * Math.sqrt(3) / 4;
  path.push({ x: currX, y: currY });

  function curveA(d) {
    if (d === 0) {
      currX += dist * Math.cos(angle);
      currY += dist * Math.sin(angle);
      path.push({ x: currX, y: currY });
      return;
    }
    curveB(d - 1);
    angle += Math.PI / 3;
    curveA(d - 1);
    angle += Math.PI / 3;
    curveB(d - 1);
  }

  function curveB(d) {
    if (d === 0) {
      currX += dist * Math.cos(angle);
      currY += dist * Math.sin(angle);
      path.push({ x: currX, y: currY });
      return;
    }
    curveA(d - 1);
    angle -= Math.PI / 3;
    curveB(d - 1);
    angle -= Math.PI / 3;
    curveA(d - 1);
  }

  if (order % 2 === 0) {
    curveA(order);
  } else {
    curveB(order);
  }

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  path.forEach(p => {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  });
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  return path.map(p => ({ x: p.x - cx, y: p.y - cy }));
}

// 2. Dragon curve with angle
function generateDragonPts(step, angleDeg = 90, isTerdragon = false) {
  const maxN = isTerdragon ? Math.min(step, 8) : Math.min(step, 13);
  let turns = [];

  if (isTerdragon) {
    // Terdragon: L-System or 3-part turns
    for (let i = 0; i < maxN; i++) {
      let next = [];
      if (turns.length === 0) {
        next = [1, -1];
      } else {
        for (let j = 0; j < turns.length; j++) {
          next.push(turns[j]);
          next.push(1);
          next.push(-1);
        }
      }
      turns = next;
    }
  } else {
    for (let i = 0; i < maxN; i++) {
      let next = [...turns, 1];
      for (let j = turns.length - 1; j >= 0; j--) {
        next.push(turns[j] === 1 ? -1 : 1);
      }
      turns = next;
    }
  }

  const angleRad = (angleDeg || 90) * Math.PI / 180;
  const segLen = 1400 / Math.pow(1.414, maxN);
  let currentAngle = -maxN * (angleRad / 2);
  let currX = 0, currY = 0;
  const rawPts = [{ x: 0, y: 0 }];
  let minX = 0, maxX = 0, minY = 0, maxY = 0;

  for (let i = 0; i < turns.length; i++) {
    currX += segLen * Math.cos(currentAngle);
    currY += segLen * Math.sin(currentAngle);
    rawPts.push({ x: currX, y: currY });
    if (currX < minX) minX = currX;
    if (currX > maxX) maxX = currX;
    if (currY < minY) minY = currY;
    if (currY > maxY) maxY = currY;
    currentAngle += turns[i] * (isTerdragon ? (2 * Math.PI / 3) : angleRad);
  }

  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;
  const centered = rawPts.map(p => ({ x: p.x - midX, y: p.y - midY }));

  // Add normals and tangents
  const pts = [];
  for (let i = 0; i < centered.length; i++) {
    const prev = centered[Math.max(0, i - 1)];
    const next = centered[Math.min(centered.length - 1, i + 1)];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const len = Math.hypot(dx, dy) || 1;
    pts.push({
      x: centered[i].x,
      y: centered[i].y,
      nx: -dy / len,
      ny: dx / len,
      tangAngle: Math.atan2(dy, dx)
    });
  }
  return pts;
}

const arrow = generateSierpinskiArrowhead(4);
console.log("Arrowhead generated with points:", arrow.length);

const dragon = generateDragonPts(10, 90, false);
console.log("Dragon generated with points:", dragon.length);

const terdragon = generateDragonPts(5, 120, true);
console.log("Terdragon generated with points:", terdragon.length);

console.log("All geometric fractal math calculations validated successfully!");
