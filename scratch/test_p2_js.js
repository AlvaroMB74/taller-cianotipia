// JavaScript port of Penrose P2 (Kites & Darts) inflation algorithm
const f = (Math.sqrt(5) - 1) / 2.0;
const d = 2 * Math.cos(3 * Math.PI / 10);

function generatePenroseP2(n = 3, l = 700) {
  let curr = { x: 0.0, y: 0.0, h: 0.0 };

  function fd(dist) {
    const rad = curr.h * Math.PI / 180;
    curr.x += dist * Math.sin(rad);
    curr.y += dist * Math.cos(rad);
  }
  function lt(ang) { curr.h = (curr.h - ang + 360) % 360; }
  function rt(ang) { curr.h = (curr.h + ang) % 360; }

  const tiledict = new Map();

  function inflatekite(length, depth) {
    if (depth === 0) {
      const h = Math.round(curr.h) % 360;
      const x = Math.round(curr.x * 10) / 10;
      const y = Math.round(curr.y * 10) / 10;
      tiledict.set(`${h}|${x}|${y}`, { h, x, y, isKite: true });
      return;
    }
    const fl = f * length;
    lt(36); inflatedart(fl, depth - 1);
    fd(length); rt(144); inflatekite(fl, depth - 1);
    lt(18); fd(length * d); rt(162); inflatekite(fl, depth - 1);
    lt(36); fd(length); rt(180); inflatedart(fl, depth - 1);
    lt(36);
  }

  function inflatedart(length, depth) {
    if (depth === 0) {
      const h = Math.round(curr.h) % 360;
      const x = Math.round(curr.x * 10) / 10;
      const y = Math.round(curr.y * 10) / 10;
      tiledict.set(`${h}|${x}|${y}`, { h, x, y, isKite: false });
      return;
    }
    const fl = f * length;
    inflatekite(fl, depth - 1);
    lt(36); fd(length); rt(180); inflatedart(fl, depth - 1);
    lt(54); fd(length * d); rt(126); inflatedart(fl, depth - 1);
    fd(length); rt(144);
  }

  for (let i = 0; i < 5; i++) {
    inflatekite(l, n);
    lt(72);
  }

  const lFinal = l * Math.pow(f, n);

  function getKitePts(x, y, h, length) {
    const pts = [{ x, y }];
    let cx = x, cy = y, ch = h;
    const step = (dist) => {
      const rad = ch * Math.PI / 180;
      cx += dist * Math.sin(rad);
      cy += dist * Math.cos(rad);
      return { x: cx, y: cy };
    };
    const fl = f * length;
    ch = (ch - 36 + 360) % 360; pts.push(step(length));
    ch = (ch + 108) % 360; pts.push(step(fl));
    ch = (ch + 36) % 360; pts.push(step(fl));
    ch = (ch + 108) % 360; pts.push(step(length));
    return pts;
  }

  function getDartPts(x, y, h, length) {
    const pts = [{ x, y }];
    let cx = x, cy = y, ch = h;
    const step = (dist) => {
      const rad = ch * Math.PI / 180;
      cx += dist * Math.sin(rad);
      cy += dist * Math.cos(rad);
      return { x: cx, y: cy };
    };
    const fl = f * length;
    ch = (ch - 36 + 360) % 360; pts.push(step(length));
    ch = (ch + 144) % 360; pts.push(step(fl));
    ch = (ch - 36 + 360) % 360; pts.push(step(fl));
    ch = (ch + 144) % 360; pts.push(step(length));
    return pts;
  }

  const polygons = [];
  tiledict.forEach(tile => {
    if (tile.isKite) {
      polygons.push({ type: "kite", pts: getKitePts(tile.x, tile.y, tile.h, lFinal) });
    } else {
      polygons.push({ type: "dart", pts: getDartPts(tile.x, tile.y, tile.h, lFinal) });
    }
  });

  return polygons;
}

const polys = generatePenroseP2(3, 700);
console.log(`Generated ${polys.length} polygons for P2 step 3:`);
console.log(`Kites: ${polys.filter(p => p.type === 'kite').length}, Darts: ${polys.filter(p => p.type === 'dart').length}`);
