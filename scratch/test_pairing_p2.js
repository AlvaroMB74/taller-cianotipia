const phi = (1 + Math.sqrt(5)) / 2;

function round(v) { return Math.round(v * 10) / 10; }
function ptKey(p) { return `${round(p.x)},${round(p.y)}`; }
function edgeKey(p1, p2) {
  const k1 = ptKey(p1), k2 = ptKey(p2);
  return k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`;
}
function dist(p1, p2) { return Math.hypot(p1.x - p2.x, p1.y - p2.y); }

function subdivide(triangles) {
  const next = [];
  for (const tri of triangles) {
    const { type, a, b, c } = tri;
    if (type === 0) {
      const p = { x: a.x + (b.x - a.x) / phi, y: a.y + (b.y - a.y) / phi };
      next.push({ type: 0, a: c, b: p, c: b });
      next.push({ type: 1, a: p, b: c, c: a });
    } else {
      const q = { x: b.x + (c.x - b.x) / phi, y: b.y + (c.y - b.y) / phi };
      next.push({ type: 0, a: b, b: q, c: a });
      next.push({ type: 1, a: q, b: a, c: c });
    }
  }
  return next;
}

function getPenroseTriangles(step, R = 800) {
  let triangles = [];
  for (let i = 0; i < 10; i++) {
    const a1 = (i * 36) * Math.PI / 180;
    const a2 = ((i + 1) * 36) * Math.PI / 180;
    const b = { x: R * Math.cos(a1), y: R * Math.sin(a1) };
    const c = { x: R * Math.cos(a2), y: R * Math.sin(a2) };
    const a = { x: 0, y: 0 };
    if (i % 2 === 0) triangles.push({ type: 0, a, b, c });
    else triangles.push({ type: 0, a, b, c: b });
  }
  const iters = Math.max(1, Math.min(6, step));
  for (let s = 0; s < iters; s++) {
    triangles = subdivide(triangles);
  }
  return triangles;
}

function buildP2Polygons(triangles) {
  // In P2:
  // Kites (Cometas): formed by pairs of type 0 sharing long leg (from a to b or a to c)
  // Darts (Dardos): formed by pairs of type 1 sharing short leg (from a to b or a to c)
  const used = new Uint8Array(triangles.length);
  const polygons = [];

  // Group type 0 by long leg
  const longMap0 = {};
  triangles.forEach((t, i) => {
    if (t.type === 0) {
      [ edgeKey(t.a, t.b), edgeKey(t.a, t.c) ].forEach(k => {
        longMap0[k] = longMap0[k] || [];
        longMap0[k].push(i);
      });
    }
  });

  for (const k in longMap0) {
    const pair = longMap0[k];
    if (pair.length === 2 && !used[pair[0]] && !used[pair[1]]) {
      const t1 = triangles[pair[0]];
      const t2 = triangles[pair[1]];
      used[pair[0]] = 1;
      used[pair[1]] = 1;
      // Kite has 4 vertices:
      // Apex t1.a (which is same or shared with t2.a)
      // Base corner of t1, shared opposite base corner, base corner of t2
      const sharedEdge = k;
      // find which of t1.b, t1.c is on the shared edge
      const pShared = edgeKey(t1.a, t1.b) === sharedEdge ? t1.b : t1.c;
      const pOther1 = edgeKey(t1.a, t1.b) === sharedEdge ? t1.c : t1.b;
      const pOther2 = edgeKey(t2.a, t2.b) === sharedEdge ? t2.c : t2.b;
      polygons.push({
        polyType: "kite",
        pts: [t1.a, pOther1, pShared, pOther2]
      });
    }
  }

  // Group type 1 by short leg
  const shortMap1 = {};
  triangles.forEach((t, i) => {
    if (t.type === 1) {
      [ edgeKey(t.a, t.b), edgeKey(t.a, t.c) ].forEach(k => {
        shortMap1[k] = shortMap1[k] || [];
        shortMap1[k].push(i);
      });
    }
  });

  for (const k in shortMap1) {
    const pair = shortMap1[k];
    if (pair.length === 2 && !used[pair[0]] && !used[pair[1]]) {
      const t1 = triangles[pair[0]];
      const t2 = triangles[pair[1]];
      used[pair[0]] = 1;
      used[pair[1]] = 1;
      const sharedEdge = k;
      const pShared = edgeKey(t1.a, t1.b) === sharedEdge ? t1.b : t1.c;
      const pOther1 = edgeKey(t1.a, t1.b) === sharedEdge ? t1.c : t1.b;
      const pOther2 = edgeKey(t2.a, t2.b) === sharedEdge ? t2.c : t2.b;
      // Dart vertices: [tip (pShared), wing1 (pOther1), reflex_notch (t1.a), wing2 (pOther2)]
      polygons.push({
        polyType: "dart",
        pts: [pShared, pOther1, t1.a, pOther2]
      });
    }
  }

  // Remaining at boundary
  triangles.forEach((t, i) => {
    if (!used[i]) {
      polygons.push({
        polyType: t.type === 0 ? "kite" : "dart",
        pts: [t.a, t.b, t.c]
      });
    }
  });

  return polygons;
}

const tris = getPenroseTriangles(3);
const polys = buildP2Polygons(tris);
console.log(`P2 Step 3: ${tris.length} triangles -> ${polys.length} polygons (Kites and Darts)`);
console.log(`Kites: ${polys.filter(p=>p.polyType==='kite').length}, Darts: ${polys.filter(p=>p.polyType==='dart').length}`);
