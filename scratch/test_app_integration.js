const fs = require('fs');

// Read app.js
const code = fs.readFileSync('js/app.js', 'utf8');

// Check that getRegularPolyPts and renderTessellationPolygons are present
console.log("Checking function presence in app.js:");
console.log("getRegularPolyPts:", code.includes("function getRegularPolyPts"));
console.log("renderTessellationPolygons:", code.includes("function renderTessellationPolygons"));
console.log("drawSemiregularTessellation:", code.includes("function drawSemiregularTessellation"));

// Extract drawSemiregularTessellation function and helper to execute in sandbox
const funcMatch = code.match(/function drawSemiregularTessellation\([\s\S]*?\n  \}/);
if (!funcMatch) {
  throw new Error("Could not find drawSemiregularTessellation");
}

function getRegularPolyPts(cx, cy, r, n, startAngle = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = startAngle + (i * 2 * Math.PI) / n;
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
}

// Test each of the 9 types by simulating drawSemiregularTessellation:
const types = [
  "4.8.8",
  "3.6.3.6",
  "3.12.12",
  "3.4.6.4",
  "4.6.12",
  "3.3.3.4.4",
  "3.3.4.3.4",
  "3.3.3.3.6",
  "cairo"
];

// Evaluate inside an environment that captures polygons
const captured = {};

types.forEach(type => {
  let capturedPolys = [];
  const fakeCtx = {
    save() {},
    restore() {}
  };
  const fakeRender = (ctx, polys) => {
    capturedPolys = polys;
  };

  // Build runner for this type
  const sandbox = new Function(
    'getRegularPolyPts',
    'renderTessellationPolygons',
    'ctx',
    'step',
    'type',
    'fillMode',
    'inkColor',
    'bgColor',
    funcMatch[0] + '\n drawSemiregularTessellation(ctx, step, type, fillMode, inkColor, bgColor);'
  );

  sandbox(getRegularPolyPts, fakeRender, fakeCtx, 3, type, 'colors', '#000', '#fff');
  captured[type] = capturedPolys;
});

function getEdges(poly) {
  const edges = [];
  const pts = poly.pts;
  for (let i = 0; i < pts.length; i++) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    const k1 = `${p1.x.toFixed(2)},${p1.y.toFixed(2)}`;
    const k2 = `${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
    const edgeKey = k1 < k2 ? `${k1} -> ${k2}` : `${k2} -> ${k1}`;
    edges.push(edgeKey);
  }
  return edges;
}

console.log("\n--- Full App.js Semiregular Tessellation Integration Results ---");
let allPass = true;
types.forEach((type, idx) => {
  const polys = captured[type];
  const edgeMap = new Map();
  polys.forEach(p => {
    getEdges(p).forEach(e => {
      edgeMap.set(e, (edgeMap.get(e) || 0) + 1);
    });
  });

  let shared = 0, boundary = 0, overlap = 0;
  for (const count of edgeMap.values()) {
    if (count === 2) shared++;
    else if (count === 1) boundary++;
    else overlap++;
  }

  const ok = overlap === 0 && shared > 0;
  if (!ok) allPass = false;
  console.log(`[${idx + 1}] Type: "${type.padEnd(9)}" | Polys: ${polys.length.toString().padStart(4)} | Shared edges: ${shared.toString().padStart(5)} | Boundary: ${boundary.toString().padStart(4)} | Overlaps: ${overlap} ${ok ? '✅ PASS' : '❌ FAIL'}`);
});

if (allPass) {
  console.log("\n🎉 ALL 9 TESSELLATIONS IN JS/APP.JS ARE FULLY VERIFIED AND PASS WITH 0 OVERLAPS!");
} else {
  console.error("\n❌ Some tessellations failed!");
  process.exit(1);
}
