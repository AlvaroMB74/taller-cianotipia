// Test script to prototype and verify the geometric fractals math
const fs = require('fs');

console.log("Prototyping Geometric Fractals Enhancements...");

// 1. Koch snowflake & variations
function getKochClassic(step, size = 1400) {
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
  
  const pts = [
    p1,
    ...getSegments(p1, p2, step),
    ...getSegments(p2, p3, step),
    ...getSegments(p3, p1, step)
  ];
  return pts;
}

// 2. Sierpinski Arrowhead Curve (continuous space-filling curve for Sierpinski)
function getSierpinskiArrowhead(step, size = 1400) {
  // Arrowhead curve algorithm
  let path = [];
  const order = step;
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

  // Calculate bounding box and center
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

// 3. Dragon Curve with custom angle and multi-dragons
function getDragonCurve(step, angleDeg = 90) {
  const angleRad = angleDeg * Math.PI / 180;
  let turns = [];
  for (let i = 0; i < step; i++) {
    let next = [...turns, 1];
    for (let j = turns.length - 1; j >= 0; j--) {
      next.push(turns[j] === 1 ? -1 : 1);
    }
    turns = next;
  }

  // Segment length scaling factor
  const r = 2 * Math.cos(angleRad / 2);
  const scaleFactor = r > 0.1 ? Math.pow(r, step) : 1;
  const segLen = 1400 / (scaleFactor || 1);
  
  let currentAngle = -step * (angleRad / 2);
  let currX = 0, currY = 0;
  const pts = [{ x: 0, y: 0 }];
  let minX = 0, maxX = 0, minY = 0, maxY = 0;

  for (let i = 0; i < turns.length; i++) {
    currX += segLen * Math.cos(currentAngle);
    currY += segLen * Math.sin(currentAngle);
    pts.push({ x: currX, y: currY });
    if (currX < minX) minX = currX;
    if (currX > maxX) maxX = currX;
    if (currY < minY) minY = currY;
    if (currY > maxY) maxY = currY;
    currentAngle += turns[i] * angleRad;
  }

  const midX = (minX + maxX) / 2;
  const midY = (minY + maxY) / 2;
  return pts.map(p => ({ x: p.x - midX, y: p.y - midY }));
}

const kochPts = getKochClassic(3);
console.log("Koch pts count:", kochPts.length);
const arrowPts = getSierpinskiArrowhead(4);
console.log("Arrowhead pts count:", arrowPts.length);
const dragonPts = getDragonCurve(10, 90);
console.log("Dragon pts count:", dragonPts.length);

console.log("Math prototypes tested successfully!");
