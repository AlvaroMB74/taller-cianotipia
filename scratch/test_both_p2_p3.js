const phi = (1 + Math.sqrt(5)) / 2;

function round(v) { return Math.round(v * 10) / 10; }
function ptKey(p) { return `${round(p.x)},${round(p.y)}`; }
function edgeKey(p1, p2) {
  const k1 = ptKey(p1), k2 = ptKey(p2);
  return k1 < k2 ? `${k1}|${k2}` : `${k2}|${k1}`;
}

function subdivide(triangles) {
  const next = [];
  for (const tri of triangles) {
    const { type, a, b, c } = tri;
    if (type === 0) {
      // Acute (36, 72, 72)
      const p = { x: a.x + (b.x - a.x) / phi, y: a.y + (b.y - a.y) / phi };
      next.push({ type: 0, a: c, b: p, c: b });
      next.push({ type: 1, a: p, b: c, c: a });
    } else {
      // Obtuse (108, 36, 36)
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
    else triangles.push({ type: 0, a, b: c, c: b });
  }
  const iters = Math.max(1, Math.min(6, step));
  for (let s = 0; s < iters; s++) {
    triangles = subdivide(triangles);
  }
  return triangles;
}

// P3 Rhombs
function buildP3Rhombs(triangles) {
  const used = new Uint8Array(triangles.length);
  const polys = [];
  
  const map0 = {}, map1 = {};
  triangles.forEach((t, i) => {
    const k = edgeKey(t.b, t.c);
    if (t.type === 0) {
      map0[k] = map0[k] || [];
      map0[k].push(i);
    } else {
      map1[k] = map1[k] || [];
      map1[k].push(i);
    }
  });

  for (const k in map0) {
    const p = map0[k];
    if (p.length === 2) {
      used[p[0]] = 1; used[p[1]] = 1;
      const t1 = triangles[p[0]], t2 = triangles[p[1]];
      polys.push({ type: 'thick_rhomb', pts: [t1.a, t1.b, t2.a, t1.c] });
    }
  }

  for (const k in map1) {
    const p = map1[k];
    if (p.length === 2) {
      used[p[0]] = 1; used[p[1]] = 1;
      const t1 = triangles[p[0]], t2 = triangles[p[1]];
      polys.push({ type: 'thin_rhomb', pts: [t1.a, t1.b, t2.a, t1.c] });
    }
  }

  triangles.forEach((t, i) => {
    if (!used[i]) polys.push({ type: t.type === 0 ? 'thick_half' : 'thin_half', pts: [t.a, t.b, t.c] });
  });

  return polys;
}

// P2 Kites and Darts
function buildP2Polygons(triangles) {
  const used = new Uint8Array(triangles.length);
  const polys = [];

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
      const sharedEdge = k;
      const pShared = edgeKey(t1.a, t1.b) === sharedEdge ? t1.b : t1.c;
      const pOther1 = edgeKey(t1.a, t1.b) === sharedEdge ? t1.c : t1.b;
      const pOther2 = edgeKey(t2.a, t2.b) === sharedEdge ? t2.c : t2.b;
      polys.push({
        type: "kite",
        pts: [t1.a, pOther1, pShared, pOther2]
      });
    }
  }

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
      polys.push({
        type: "dart",
        pts: [pShared, pOther1, t1.a, pOther2]
      });
    }
  }

  triangles.forEach((t, i) => {
    if (!used[i]) {
      polys.push({
        type: t.type === 0 ? "kite_half" : "dart_half",
        pts: [t.a, t.b, t.c]
      });
    }
  });

  return polys;
}

for (let s = 1; s <= 4; s++) {
  const tris = getPenroseTriangles(s);
  const p3 = buildP3Rhombs(tris);
  const thick = p3.filter(p=>p.type==='thick_rhomb').length;
  const thin = p3.filter(p=>p.type==='thin_rhomb').length;
  const halfP3 = p3.filter(p=>p.type.includes('half')).length;
  
  const p2 = buildP2Polygons(tris);
  const kites = p2.filter(p=>p.type==='kite').length;
  const darts = p2.filter(p=>p.type==='dart').length;
  const halfP2 = p2.filter(p=>p.type.includes('half')).length;

  console.log(`Step ${s}: ${tris.length} triangles`);
  console.log(`  P3: ${thick} thick rhombs, ${thin} thin rhombs, ${halfP3} halves.`);
  console.log(`  P2: ${kites} kites, ${darts} darts, ${halfP2} halves.`);
}
