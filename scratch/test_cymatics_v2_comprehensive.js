const assert = require('assert');

// 1. Mock Canvas Context
class MockCanvasContext {
  constructor() {
    this.calls = [];
    this.lineWidth = 1;
    this.strokeStyle = "#000";
    this.fillStyle = "#000";
    this.globalAlpha = 1.0;
  }
  save() { this.calls.push("save"); }
  restore() { this.calls.push("restore"); }
  beginPath() { this.calls.push("beginPath"); }
  closePath() { this.calls.push("closePath"); }
  moveTo(x, y) {
    if (isNaN(x) || isNaN(y)) throw new Error("NaN in moveTo");
    this.calls.push("moveTo");
  }
  lineTo(x, y) {
    if (isNaN(x) || isNaN(y)) throw new Error("NaN in lineTo");
    this.calls.push("lineTo");
  }
  quadraticCurveTo(cx, cy, x, y) {
    if (isNaN(cx) || isNaN(cy) || isNaN(x) || isNaN(y)) throw new Error("NaN in quad");
    this.calls.push("quad");
  }
  arc(x, y, r, sa, ea) {
    if (isNaN(x) || isNaN(y) || isNaN(r)) throw new Error("NaN in arc");
    this.calls.push(`arc(${r.toFixed(1)})`);
  }
  stroke() { this.calls.push("stroke"); }
  fill() { this.calls.push("fill"); }
}

const state = {
  viewMode: "cyanotype",
  invert: false,
  strokeWidth: 3
};

const NOTE_DEFS = {
  "do":    { name: "Do",   m: 8,  k1: 3.2, k2: 7.2,  eyeR: 0.24, sharp: 2.2, color: "#e11d48", hue: 350, desc: "8 pétalos con pupila central" },
  "do_s":  { name: "Do#",  m: 8,  k1: 4.2, k2: 8.4,  eyeR: 0.16, sharp: 1.6, color: "#ea580c", hue: 25,  desc: "Rosetón octogonal de 8 lóbulos" },
  "re":    { name: "Re",   m: 8,  k1: 3.0, k2: 6.4,  eyeR: 0.18, sharp: 2.6, color: "#d97706", hue: 42,  desc: "Estrella de 8 puntas con núcleo radiante" },
  "re_s":  { name: "Re#",  m: 0,  k1: 5.5, k2: 11.0, eyeR: 0.08, sharp: 1.0, color: "#ca8a04", hue: 58,  desc: "Anillos concéntricos puros de Faraday" },
  "mi":    { name: "Mi",   m: 6,  k1: 3.2, k2: 6.8,  eyeR: 0.12, sharp: 3.0, color: "#65a30d", hue: 92,  desc: "Estrella cristalina de 6 vértices" },
  "fa":    { name: "Fa",   m: 6,  k1: 2.8, k2: 6.0,  eyeR: 0.22, sharp: 2.4, color: "#16a34a", hue: 142, desc: "Tríada y hexágono de espinas de agua" },
  "fa_s":  { name: "Fa#",  m: 12, k1: 4.2, k2: 9.0,  eyeR: 0.28, sharp: 1.8, color: "#0d9488", hue: 175, desc: "Corona de 12 pétalos finos" },
  "sol":   { name: "Sol",  m: 10, k1: 4.0, k2: 8.0,  eyeR: 0.16, sharp: 2.0, color: "#0284c7", hue: 205, desc: "Rosetón denso de 10 lóbulos" },
  "sol_s": { name: "Sol#", m: 10, k1: 4.5, k2: 9.5,  eyeR: 0.14, sharp: 2.4, color: "#1d4ed8", hue: 235, desc: "Margarita sónica de 10 pétalos" },
  "la":    { name: "La",   m: 2,  k1: 2.5, k2: 5.0,  eyeR: 0.26, sharp: 1.6, color: "#4f46e5", hue: 265, desc: "Simetría bilateral de 2 lóbulos (La 440 Hz)" },
  "la_s":  { name: "La#",  m: 10, k1: 3.8, k2: 7.5,  eyeR: 0.32, sharp: 1.8, color: "#7c3aed", hue: 290, desc: "Corona radiante de 10 aspas" },
  "si":    { name: "Si",   m: 6,  k1: 3.5, k2: 7.5,  eyeR: 0.18, sharp: 2.0, color: "#c026d3", hue: 320, desc: "Flor hexagonal de 6 pétalos de agua" }
};

const CHORD_DEFS = {
  "do_mayor":     { name: "Do Mayor", notes: ["do", "mi", "sol"] },
  "la_menor":     { name: "La Menor", notes: ["la", "do", "mi"] },
  "sol_septima":  { name: "Sol 7ª",   notes: ["sol", "si", "re", "fa"] },
  "fa_mayor":     { name: "Fa Mayor", notes: ["fa", "la", "do"] },
  "quinta_do_sol":{ name: "Quinta Justa", notes: ["do", "sol"] },
  "octava_do":    { name: "Octava Do",    notes: ["do", "do"] }
};

const NOTE_FREQS = {
  "do": 261.63, "do_s": 277.18, "re": 293.66, "re_s": 311.13,
  "mi": 329.63, "fa": 349.23, "fa_s": 369.99, "sol": 392.00,
  "sol_s": 415.30, "la": 440.00, "la_s": 466.16, "si": 493.88
};

function getCymaticFrequencies(mode, noteKey, chordKey, octave) {
  const octOffset = Math.max(-1, Math.min(1, octave - 3));
  const mult = Math.pow(2, octOffset);
  const notes = (mode === "chord")
    ? (CHORD_DEFS[chordKey] ? CHORD_DEFS[chordKey].notes : ["do", "mi", "sol"])
    : [noteKey];

  return notes.map((k, idx) => {
    let base = NOTE_FREQS[k] || 261.63;
    if (chordKey === "octava_do" && idx === 1) base *= 2;
    return +(base * mult).toFixed(2);
  });
}

function drawCymaticNotes(ctx, step, noteMode_param, noteSelect_param, chordSelect_param, octave_param, detail_param, style_param, inkColor, bgColor) {
  if (step === 0) return;

  const mode = noteMode_param || "single";
  const noteKey = noteSelect_param || "do";
  const chordKey = chordSelect_param || "do_mayor";
  const octave = Math.max(1, Math.min(4, parseInt(octave_param || "2", 10)));
  const detail = Math.max(5, Math.min(25, parseInt(detail_param || "12", 10)));
  const style = style_param || "cymaprussian";

  const isNegative = (state.viewMode === "negative");
  const isCyano = (state.viewMode === "cyanotype");
  const isInv = state.invert;

  const activeNotes = (mode === "chord")
    ? (CHORD_DEFS[chordKey] ? CHORD_DEFS[chordKey].notes : ["do", "mi", "sol"])
    : [noteKey];

  ctx.save();
  const maxR = 800;

  // 1. Plato circular del cimascopio
  if (style === "psychedelic") {
    ctx.strokeStyle = "hsl(280, 100%, 75%)";
  } else if (style === "colors") {
    ctx.strokeStyle = NOTE_DEFS[activeNotes[0]].color;
  } else if (isCyano || style === "cymaprussian") {
    ctx.strokeStyle = "#dcf4ff";
  } else {
    ctx.strokeStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
  }

  ctx.lineWidth = Math.max(2.2, state.strokeWidth * 1.5);
  ctx.beginPath();
  const rimSteps = 360;
  const primM = NOTE_DEFS[activeNotes[0]].m || 8;
  for (let i = 0; i <= rimSteps; i++) {
    const th = (i / rimSteps) * 2 * Math.PI;
    const rimWave = 0.025 * Math.cos(primM * th) + 0.012 * Math.cos(primM * 3 * th);
    const r = maxR * (1 + rimWave);
    const px = r * Math.cos(th);
    const py = r * Math.sin(th);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  // Borde concéntrico exterior
  ctx.lineWidth = Math.max(0.8, state.strokeWidth * 0.4);
  ctx.globalAlpha = 0.40;
  ctx.beginPath();
  ctx.arc(0, 0, maxR + 16, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.globalAlpha = 1.0;

  const ringsCount = Math.min(detail, Math.max(2, Math.round(detail * (step / 10))));
  const angularResolution = 240;

  function evalWavePoint(rFrac, th) {
    let totalH = 0;
    let vx = 0;
    let vy = 0;

    activeNotes.forEach((nKey, nIdx) => {
      const nDef = NOTE_DEFS[nKey] || NOTE_DEFS["do"];
      const m = nDef.m;
      const phaseOffset = (nIdx * Math.PI) / (activeNotes.length * (m || 2));
      const thMod = th + phaseOffset;

      let waveH;
      if (m === 0) {
        waveH = 0.045 * Math.cos(24 * thMod) + 0.02 * Math.cos(48 * thMod);
      } else if (m === 2) {
        const cos2 = Math.cos(2 * thMod);
        waveH = 0.18 * Math.pow(Math.abs(cos2), nDef.sharp) * Math.sign(cos2) + 0.05 * Math.cos(6 * thMod);
      } else {
        const cosM = Math.cos(m * thMod);
        const petalEnv = Math.pow(Math.abs(cosM), nDef.sharp) * Math.sign(cosM);
        waveH = 0.14 * petalEnv + Math.cos(m * 2 * thMod) * 0.04;
      }
      const octMod = (octave > 2) ? 0.03 * Math.cos(m * octave * thMod) : 0;
      const hContrib = waveH + octMod;
      totalH += hContrib;

      const hRad = ((nDef.hue || 0) * Math.PI) / 180;
      const w = 0.5 + 0.5 * (m === 0 ? Math.cos(16 * thMod) : Math.cos(m * thMod));
      vx += Math.cos(hRad) * w;
      vy += Math.sin(hRad) * w;
    });

    const avgH = totalH / activeNotes.length;
    let hue = (Math.atan2(vy, vx) * 180) / Math.PI;
    if (hue < 0) hue += 360;

    return { avgH, hue };
  }

  // A) RINGS CON CLAROSCURO Y MEZCLA PSICODÉLICA
  for (let rIdx = 1; rIdx <= ringsCount; rIdx++) {
    const fracR = rIdx / ringsCount;
    const baseR = maxR * (0.10 + 0.86 * fracR);

    const ringPts = [];
    for (let a = 0; a <= angularResolution; a++) {
      const th = (a / angularResolution) * 2 * Math.PI;
      const wave = evalWavePoint(fracR, th);
      const totalR = baseR * (1 + wave.avgH * Math.sin(fracR * Math.PI));
      ringPts.push({
        x: totalR * Math.cos(th),
        y: totalR * Math.sin(th),
        waveH: wave.avgH,
        hue: wave.hue,
        th: th
      });
    }

    if (style === "cymaprussian" || style === "caustics") {
      // 1. Valle en sombra (Trough) - Azul de Prusia profundo
      ctx.lineWidth = Math.max(12, state.strokeWidth * 4.2);
      ctx.strokeStyle = "rgba(3, 16, 38, 0.65)";
      ctx.beginPath();
      ctx.moveTo(ringPts[0].x, ringPts[0].y);
      for (let i = 1; i < ringPts.length; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
      ctx.closePath();
      ctx.stroke();

      // 2. Flanco (Slope) - Azul medio de agua
      ctx.lineWidth = Math.max(5.5, state.strokeWidth * 2.0);
      ctx.strokeStyle = "rgba(28, 105, 175, 0.70)";
      ctx.beginPath();
      ctx.moveTo(ringPts[0].x, ringPts[0].y);
      for (let i = 1; i < ringPts.length; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
      ctx.closePath();
      ctx.stroke();

      // 3. Cresta reflectante (Peak highlight) - Blanco luminoso
      ctx.lineWidth = (rIdx % 2 === 0) ? Math.max(1.8, state.strokeWidth * 1.1) : Math.max(1.0, state.strokeWidth * 0.6);
      ctx.strokeStyle = "rgba(235, 250, 255, 0.95)";
      ctx.beginPath();
      ctx.moveTo(ringPts[0].x, ringPts[0].y);
      for (let i = 1; i < ringPts.length; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
      ctx.closePath();
      ctx.stroke();

    } else if (style === "psychedelic") {
      const segCount = 48;
      const ptsPerSeg = Math.floor(ringPts.length / segCount);

      for (let s = 0; s < segCount; s++) {
        const startIdx = s * ptsPerSeg;
        const endIdx = (s === segCount - 1) ? ringPts.length - 1 : (s + 1) * ptsPerSeg;
        const midPt = ringPts[Math.floor((startIdx + endIdx) / 2)];

        const hShift = (midPt.hue + fracR * 140) % 360;
        const light = 50 + midPt.waveH * 35;
        const sat = 95;

        // Valle oscuro psicodélico
        ctx.lineWidth = Math.max(10, state.strokeWidth * 3.8);
        ctx.strokeStyle = `hsla(${hShift}, ${sat}%, ${Math.max(15, light - 30)}%, 0.50)`;
        ctx.beginPath();
        ctx.moveTo(ringPts[startIdx].x, ringPts[startIdx].y);
        for (let i = startIdx + 1; i <= endIdx; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
        ctx.stroke();

        // Cresta brillante
        ctx.lineWidth = Math.max(2.0, state.strokeWidth * 1.2);
        ctx.strokeStyle = `hsla(${hShift}, 80%, ${Math.min(95, light + 20)}%, 0.95)`;
        ctx.beginPath();
        ctx.moveTo(ringPts[startIdx].x, ringPts[startIdx].y);
        for (let i = startIdx + 1; i <= endIdx; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
        ctx.stroke();
      }

    } else if (style === "colors") {
      const primHue = NOTE_DEFS[activeNotes[0]].hue || 350;

      // Valle del mismo color
      ctx.lineWidth = Math.max(9, state.strokeWidth * 3.2);
      ctx.strokeStyle = `hsla(${primHue}, 85%, 20%, 0.60)`;
      ctx.beginPath();
      ctx.moveTo(ringPts[0].x, ringPts[0].y);
      for (let i = 1; i < ringPts.length; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
      ctx.closePath();
      ctx.stroke();

      // Flanco saturado
      ctx.lineWidth = Math.max(4.5, state.strokeWidth * 1.8);
      ctx.strokeStyle = `hsla(${primHue}, 90%, 50%, 0.75)`;
      ctx.beginPath();
      ctx.moveTo(ringPts[0].x, ringPts[0].y);
      for (let i = 1; i < ringPts.length; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
      ctx.closePath();
      ctx.stroke();

      // Cresta luminosa
      ctx.lineWidth = Math.max(1.6, state.strokeWidth * 1.0);
      ctx.strokeStyle = `hsla(${primHue}, 70%, 88%, 0.95)`;
      ctx.beginPath();
      ctx.moveTo(ringPts[0].x, ringPts[0].y);
      for (let i = 1; i < ringPts.length; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
      ctx.closePath();
      ctx.stroke();

    } else {
      ctx.lineWidth = (rIdx % 2 === 0) ? Math.max(1.8, state.strokeWidth * 1.1) : Math.max(1.0, state.strokeWidth * 0.6);
      ctx.strokeStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
      ctx.beginPath();
      ctx.moveTo(ringPts[0].x, ringPts[0].y);
      for (let i = 1; i < ringPts.length; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
      ctx.closePath();
      ctx.stroke();
    }
  }

  // B) Pupila central con claroscuro
  const primDef = NOTE_DEFS[activeNotes[0]];
  const eyeRadius = maxR * primDef.eyeR;
  const primM2 = primDef.m;

  ctx.lineWidth = Math.max(2.0, state.strokeWidth * 1.4);
  ctx.strokeStyle = (style === "cymaprussian" || isCyano)
    ? "#ffffff"
    : (style === "colors" ? primDef.color : (style === "psychedelic" ? "hsl(50, 100%, 80%)" : inkColor));

  ctx.beginPath();
  if (primM2 === 0) {
    ctx.arc(0, 0, eyeRadius, 0, 2 * Math.PI);
  } else {
    const eyePts = 120;
    for (let i = 0; i <= eyePts; i++) {
      const th = (i / eyePts) * 2 * Math.PI;
      const r = eyeRadius * (1 + 0.18 * Math.cos(primM2 * th));
      const px = r * Math.cos(th);
      const py = r * Math.sin(th);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, Math.max(4, eyeRadius * 0.28), 0, 2 * Math.PI);
  ctx.stroke();

  // C) Crestas radiales (para pasos 4 a 10)
  if (step >= 4 && primM2 > 0) {
    const nSpokes = (step >= 7) ? (2 * primM2) : primM2;
    for (let s = 0; s < nSpokes; s++) {
      const ang = (s * 2 * Math.PI / nSpokes);
      const midR = maxR * 0.55;
      const endR = maxR * 0.95;
      const waveOffset = (s % 2 === 0 ? 0.04 : -0.04);
      const midX = midR * Math.cos(ang + waveOffset);
      const midY = midR * Math.sin(ang + waveOffset);
      const endX = endR * Math.cos(ang);
      const endY = endR * Math.sin(ang);

      // Flanco sombra
      ctx.lineWidth = Math.max(4, state.strokeWidth * 1.5);
      ctx.globalAlpha = 0.40;
      ctx.strokeStyle = (style === "cymaprussian" || isCyano) ? "rgba(10, 40, 90, 0.6)" : "rgba(0,0,0,0.3)";
      ctx.beginPath();
      ctx.moveTo(eyeRadius * 0.8 * Math.cos(ang), eyeRadius * 0.8 * Math.sin(ang));
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();

      // Cresta de luz
      ctx.lineWidth = Math.max(1.2, state.strokeWidth * 0.7);
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = (style === "cymaprussian" || isCyano) ? "#ffffff" : (style === "psychedelic" ? "hsl(180, 100%, 85%)" : primDef.color);
      ctx.beginPath();
      ctx.moveTo(eyeRadius * 0.8 * Math.cos(ang), eyeRadius * 0.8 * Math.sin(ang));
      ctx.quadraticCurveTo(midX, midY, endX, endY);
      ctx.stroke();
    }
  }

  ctx.globalAlpha = 1.0;
  ctx.restore();
}

console.log("=== COMPREHENSIVE TEST: ALL NOTES & CHORDS IN ALL STYLES ===");
const notes = Object.keys(NOTE_DEFS);
const chords = Object.keys(CHORD_DEFS);
const styles = ["cymaprussian", "colors", "psychedelic", "caustics", "vector"];

let totalSuccess = 0;
styles.forEach(st => {
  notes.forEach(n => {
    const ctx = new MockCanvasContext();
    drawCymaticNotes(ctx, 5, "single", n, "do_mayor", 2, 12, st, "#000", "#fff");
    assert(ctx.calls.length > 50, `Style ${st} note ${n} should make canvas calls`);
    totalSuccess++;
  });
  chords.forEach(c => {
    const ctx = new MockCanvasContext();
    drawCymaticNotes(ctx, 6, "chord", "do", c, 2, 12, st, "#000", "#fff");
    assert(ctx.calls.length > 50, `Style ${st} chord ${c} should make canvas calls`);
    totalSuccess++;
  });
});

console.log(`✓ Verificados ${totalSuccess} combinaciones de notas, acordes y estilos.`);

// Test audio frequencies
console.log("=== COMPREHENSIVE TEST: AUDIO FREQUENCIES ===");
notes.forEach(n => {
  const f = getCymaticFrequencies("single", n, "do_mayor", 2);
  assert(f.length === 1 && f[0] > 0, `Frequency for ${n} should be > 0`);
});
chords.forEach(c => {
  const f = getCymaticFrequencies("chord", "do", c, 2);
  assert(f.length >= 2, `Chord ${c} should have at least 2 frequencies`);
});
console.log("✓ Todas las frecuencias de audio sintetizadas con éxito.");
console.log("=== TODOS LOS TESTS PASARON AL 100% ===");
