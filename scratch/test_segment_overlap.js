const fs = require('fs');
const js = fs.readFileSync('js/app.js', 'utf8');
const startIdx = js.indexOf('function getHatPatches() {');
const endIdx = js.indexOf('return hatCache;\n  }', startIdx) + 'return hatCache;\n  }'.length;
const fn = new Function('let hatCache = null; return (' + js.substring(startIdx, endIdx) + ')();');
const patches = fn();

// Function to check if segment (a, b) and segment (c, d) overlap along a line of length > 0
function segmentOverlapLength(a, b, c, d) {
  // Check if all 4 points are collinear
  const cross1 = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const cross2 = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x);
  const eps = 1.0;
  const lenAB = Math.hypot(b.x - a.x, b.y - a.y);
  if (Math.abs(cross1) / lenAB > eps || Math.abs(cross2) / lenAB > eps) {
    return 0; // Not collinear
  }

  // Project points onto vector AB
  const ux = (b.x - a.x) / lenAB;
  const uy = (b.y - a.y) / lenAB;

  const tA = 0;
  const tB = lenAB;
  const tC = (c.x - a.x) * ux + (c.y - a.y) * uy;
  const tD = (d.x - a.x) * ux + (d.y - a.y) * uy;

  const minCD = Math.min(tC, tD);
  const maxCD = Math.max(tC, tD);

  const overlapStart = Math.max(tA, minCD);
  const overlapEnd = Math.min(tB, maxCD);

  const overlap = overlapEnd - overlapStart;
  return overlap > 0.5 ? overlap : 0;
}

[1, 2, 3].forEach(pIdx => {
  const hats = patches[pIdx];
  const adjSegments = Array.from({ length: hats.length }, () => new Set());
  const adjMidpoints = Array.from({ length: hats.length }, () => new Set());

  // Existing midpoint check
  const grid = new Map();
  hats.forEach((h, hIdx) => {
    const pts = h.shape;
    for (let i = 0; i < pts.length; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % pts.length];
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      const k = `${Math.round(mx/5)},${Math.round(my/5)}`;
      if (!grid.has(k)) grid.set(k, []);
      grid.get(k).push({ hIdx, mx, my });
    }
  });
  for (const list of grid.values()) {
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        if (list[i].hIdx !== list[j].hIdx && Math.hypot(list[i].mx - list[j].mx, list[i].my - list[j].my) < 0.5) {
          adjMidpoints[list[i].hIdx].add(list[j].hIdx);
          adjMidpoints[list[j].hIdx].add(list[i].hIdx);
        }
      }
    }
  }

  // True segment overlap check
  for (let i = 0; i < hats.length; i++) {
    const ptsI = hats[i].shape;
    for (let j = i + 1; j < hats.length; j++) {
      const ptsJ = hats[j].shape;
      let connected = false;
      for (let ei = 0; ei < ptsI.length && !connected; ei++) {
        const a = ptsI[ei];
        const b = ptsI[(ei + 1) % ptsI.length];
        for (let ej = 0; ej < ptsJ.length && !connected; ej++) {
          const c = ptsJ[ej];
          const d = ptsJ[(ej + 1) % ptsJ.length];
          if (segmentOverlapLength(a, b, c, d) > 1.0) {
            adjSegments[i].add(j);
            adjSegments[j].add(i);
            connected = true;
          }
        }
      }
    }
  }

  let totalMidpointPairs = 0;
  let totalSegmentPairs = 0;
  let missedPairs = 0;

  for (let i = 0; i < hats.length; i++) {
    for (let j = i + 1; j < hats.length; j++) {
      const byMid = adjMidpoints[i].has(j);
      const bySeg = adjSegments[i].has(j);
      if (byMid) totalMidpointPairs++;
      if (bySeg) totalSegmentPairs++;
      if (bySeg && !byMid) {
        missedPairs++;
      }
    }
  }

  console.log(`Patch ${pIdx} (${hats.length} hats):`);
  console.log(`  Adjacencies by midpoint: ${totalMidpointPairs}`);
  console.log(`  Adjacencies by true segment overlap: ${totalSegmentPairs}`);
  console.log(`  MISSED ADJACENCIES by midpoint check: ${missedPairs}`);
});
