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
    else triangles.push({ type: 0, a, b: c, c: b });
  }
  const iters = Math.max(1, Math.min(6, step));
  for (let s = 0; s < iters; s++) {
    triangles = subdivide(triangles);
  }
  return triangles;
}

// In P3:
// Thick rhomb: pair type 0 triangles sharing edge (b, c) [the short base]
// Thin rhomb: pair type 1 triangles sharing edge (a, b) or (a, c) [the short sides]
function buildP3Polygons(triangles) {
  const used = new Uint8Array(triangles.length);
  const polygons = [];

  // Group type 0 by base edge (b, c)
  const baseMap0 = {};
  triangles.forEach((t, i) => {
    if (t.type === 0) {
      const k = edgeKey(t.b, t.c);
      baseMap0[k] = baseMap0[k] || [];
      baseMap0[k].push(i);
    }
  });

  for (const k in baseMap0) {
    const pair = baseMap0[k];
    if (pair.length === 2) {
      const t1 = triangles[pair[0]];
      const t2 = triangles[pair[1]];
      used[pair[0]] = 1;
      used[pair[1]] = 1;
      // Vertices: t1.a, shared 1, t2.a, shared 2
      polygons.push({
        polyType: "thick_rhomb",
        pts: [t1.a, t1.b, t2.a, t1.c]
      });
    }
  }

  // Group type 1 by short legs (a,b) or (a,c)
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
      // Quad of thin rhomb
      polygons.push({
        polyType: "thin_rhomb",
        pts: [t1.a, t1.c, t2.a, t1.b]
      });
    }
  }

  // Any remaining unpaired (at outer perimeter) can stay as half-rhombs
  triangles.forEach((t, i) => {
    if (!used[i]) {
      polygons.push({
        polyType: t.type === 0 ? "thick_rhomb" : "thin_rhomb",
        pts: [t.a, t.b, t.c]
      });
    }
  });

  return polygons;
}

const tris = getPenroseTriangles(3);
const polys = buildP3Polygons(tris);
console.log(`Step 3: ${tris.length} triangles -> ${polys.length} polygons (mostly full rhombs)`);
console.log(`Thick rhombs: ${polys.filter(p=>p.polyType==='thick_rhomb').length}, Thin rhombs: ${polys.filter(p=>p.polyType==='thin_rhomb').length}`);
