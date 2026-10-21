const fs = require('fs');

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
  moveTo(x, y) { this.calls.push(`moveTo`); }
  lineTo(x, y) { this.calls.push(`lineTo`); }
  quadraticCurveTo(cx, cy, x, y) { this.calls.push(`quad`); }
  arc(x, y, r, sa, ea) { this.calls.push(`arc(${r.toFixed(1)})`); }
  stroke() { this.calls.push("stroke"); }
  fill() { this.calls.push("fill"); }
  strokeRect(x, y, w, h) { this.calls.push(`strokeRect`); }
  fillRect(x, y, w, h) { this.calls.push(`fillRect`); }
}

const state = {
  viewMode: "negative",
  invert: false,
  strokeWidth: 3,
  patternParams: {
    noteMode: "single",
    noteSelect: "do",
    chordSelect: "do_mayor",
    cymaticOctave: 2,
    cymaticDetail: 12,
    cymaticStyle: "cymaprussian"
  }
};

const NOTE_DEFS = {
  "do":   { name: "Do",   m: 8,  k1: 3.2, k2: 7.2, eyeR: 0.24, sharp: 2.2, color: "#e11d48", desc: "8 pétalos con pupila central" },
  "do_s": { name: "Do#",  m: 8,  k1: 4.2, k2: 8.4, eyeR: 0.16, sharp: 1.6, color: "#ea580c", desc: "Rosetón octogonal de 8 lóbulos" },
  "re":   { name: "Re",   m: 8,  k1: 3.0, k2: 6.4, eyeR: 0.18, sharp: 2.6, color: "#d97706", desc: "Estrella de 8 puntas con núcleo radiante" },
  "re_s": { name: "Re#",  m: 0,  k1: 5.5, k2: 11.0, eyeR: 0.08, sharp: 1.0, color: "#ca8a04", desc: "Anillos concéntricos puros de Faraday" },
  "mi":   { name: "Mi",   m: 6,  k1: 3.2, k2: 6.8, eyeR: 0.12, sharp: 3.0, color: "#65a30d", desc: "Estrella cristalina de 6 vértices" },
  "fa":   { name: "Fa",   m: 6,  k1: 2.8, k2: 6.0, eyeR: 0.22, sharp: 2.4, color: "#16a34a", desc: "Tríada y hexágono de espinas de agua" },
  "fa_s": { name: "Fa#",  m: 12, k1: 4.2, k2: 9.0, eyeR: 0.28, sharp: 1.8, color: "#0d9488", desc: "Corona de 12 pétalos finos" },
  "sol":  { name: "Sol",  m: 10, k1: 4.0, k2: 8.0, eyeR: 0.16, sharp: 2.0, color: "#0284c7", desc: "Rosetón denso de 10 lóbulos" },
  "sol_s":{ name: "Sol#", m: 10, k1: 4.5, k2: 9.5, eyeR: 0.14, sharp: 2.4, color: "#1d4ed8", desc: "Margarita sónica de 10 pétalos" },
  "la":   { name: "La",   m: 2,  k1: 2.5, k2: 5.0, eyeR: 0.26, sharp: 1.6, color: "#4f46e5", desc: "Simetría bilateral de 2 lóbulos (La 440 Hz)" },
  "la_s": { name: "La#",  m: 10, k1: 3.8, k2: 7.5, eyeR: 0.32, sharp: 1.8, color: "#7c3aed", desc: "Corona radiante de 10 aspas" },
  "si":   { name: "Si",   m: 6,  k1: 3.5, k2: 7.5, eyeR: 0.18, sharp: 2.0, color: "#c026d3", desc: "Flor hexagonal de 6 pétalos de agua" }
};

const CHORD_DEFS = {
  "do_mayor":    { name: "Do Mayor", notes: ["do", "mi", "sol"] },
  "la_menor":    { name: "La Menor", notes: ["la", "do", "mi"] },
  "sol_septima": { name: "Sol 7ª",   notes: ["sol", "si", "re", "fa"] },
  "fa_mayor":    { name: "Fa Mayor", notes: ["fa", "la", "do"] },
  "quinta_do_sol":{ name: "Quinta Justa", notes: ["do", "sol"] },
  "octava_do":   { name: "Octava Do",    notes: ["do", "do"] }
};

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

  // 1. Plato circular del cimascopio (recipiente de agua)
  ctx.lineWidth = Math.max(2.2, state.strokeWidth * 1.5);
  ctx.strokeStyle = (style === "colors")
    ? NOTE_DEFS[activeNotes[0]].color
    : (isNegative ? (isInv ? "#ffffff" : "#000000") : (isCyano ? "#dcf4ff" : inkColor));

  // Aro exterior del cuenco con dientes capilares de Faraday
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

  // Borde externo concéntrico del cimascopio
  ctx.lineWidth = Math.max(0.8, state.strokeWidth * 0.4);
  ctx.globalAlpha = 0.40;
  ctx.beginPath();
  ctx.arc(0, 0, maxR + 16, 0, 2 * Math.PI);
  ctx.stroke();
  ctx.globalAlpha = 1.0;

  // Progresión de pasos (1 a 10):
  // Paso 1: Núcleo y pupila de la nota fundamental
  // Pasos 2 a 4: Despliegue de los pétalos nodales principales de cada nota
  // Pasos 5 a 10: Ondulaciones de interferencia de Faraday y armónicos concéntricos
  const ringsCount = Math.min(detail, Math.max(2, Math.round(detail * (step / 10))));
  const angularResolution = 240;

  activeNotes.forEach((nKey, nIdx) => {
    const nDef = NOTE_DEFS[nKey] || NOTE_DEFS["do"];
    const m = nDef.m;
    const noteColor = (style === "colors")
      ? nDef.color
      : (isNegative ? (isInv ? "#ffffff" : "#000000") : (isCyano ? "#dcf4ff" : inkColor));

    const noteWeight = 1.0 / activeNotes.length;
    const phaseOffset = (nIdx * Math.PI) / (activeNotes.length * (m || 2));

    ctx.strokeStyle = noteColor;
    ctx.fillStyle = noteColor;

    // A) Anillos y pétalos de cresta de onda (Lóbulos característicos de la nota)
    for (let rIdx = 1; rIdx <= ringsCount; rIdx++) {
      const fracR = rIdx / ringsCount;
      const baseR = maxR * (0.10 + 0.86 * fracR);

      ctx.beginPath();
      ctx.lineWidth = (rIdx % 2 === 0)
        ? Math.max(1.6, state.strokeWidth * (1.2 - fracR * 0.4))
        : Math.max(0.9, state.strokeWidth * 0.6);

      if (style === "cymaprussian" || style === "caustics") {
        ctx.globalAlpha = 0.55 + 0.45 * Math.sin(fracR * Math.PI);
      }

      for (let a = 0; a <= angularResolution; a++) {
        const th = (a / angularResolution) * 2 * Math.PI;
        const thMod = th + phaseOffset;

        // Modulación polar característica de la nota
        let waveH;
        if (m === 0) {
          // Re# (concentric)
          waveH = 0.045 * Math.cos(24 * thMod) + 0.02 * Math.cos(48 * thMod);
        } else if (m === 2) {
          // La (bilateral - 2 lóbulos elípticos alargados)
          const cos2 = Math.cos(2 * thMod);
          waveH = 0.18 * Math.pow(Math.abs(cos2), nDef.sharp) * Math.sign(cos2)
                + 0.05 * Math.cos(6 * thMod);
        } else {
          // Do, Re, Mi, Fa, Sol, Si, etc.
          const cosM = Math.cos(m * thMod);
          const petalEnv = Math.pow(Math.abs(cosM), nDef.sharp) * Math.sign(cosM);
          const subFreq = Math.cos(m * 2 * thMod) * 0.04;
          waveH = 0.14 * petalEnv + subFreq;
        }

        // Torsión y sobretonos según la octava
        const octMod = (octave > 2) ? 0.03 * Math.cos(m * octave * thMod) : 0;
        const totalR = baseR * (1 + (waveH + octMod) * Math.sin(fracR * Math.PI));

        const px = totalR * Math.cos(th);
        const py = totalR * Math.sin(th);

        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }

    // B) Pupila / Rosetón central de la nota (el "ojo" del cimascopio)
    const eyeRadius = maxR * nDef.eyeR;
    ctx.lineWidth = Math.max(1.8, state.strokeWidth * 1.3);
    ctx.beginPath();
    if (m === 0) {
      ctx.arc(0, 0, eyeRadius, 0, 2 * Math.PI);
    } else {
      const eyePts = 120;
      for (let i = 0; i <= eyePts; i++) {
        const th = (i / eyePts) * 2 * Math.PI + phaseOffset;
        const r = eyeRadius * (1 + 0.18 * Math.cos(m * th));
        const px = r * Math.cos(th);
        const py = r * Math.sin(th);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }
    ctx.stroke();

    // Pequeño núcleo brillante en el centro
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(4, eyeRadius * 0.28), 0, 2 * Math.PI);
    ctx.stroke();

    // C) Crestas de agua radiales (aristas de los pétalos para pasos 4 a 10)
    if (step >= 4 && m > 0) {
      const nSpokes = (step >= 7) ? (2 * m) : m;
      ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.65);
      ctx.globalAlpha = 0.70;

      for (let s = 0; s < nSpokes; s++) {
        const ang = (s * 2 * Math.PI / nSpokes) + phaseOffset;
        ctx.beginPath();
        ctx.moveTo(eyeRadius * 0.8 * Math.cos(ang), eyeRadius * 0.8 * Math.sin(ang));

        // Curva ondulada hacia el borde del cuenco
        const midR = maxR * 0.55;
        const endR = maxR * 0.95;
        const waveOffset = (s % 2 === 0 ? 0.04 : -0.04);
        const midX = midR * Math.cos(ang + waveOffset);
        const midY = midR * Math.sin(ang + waveOffset);
        const endX = endR * Math.cos(ang);
        const endY = endR * Math.sin(ang);

        ctx.quadraticCurveTo(midX, midY, endX, endY);
        ctx.stroke();
      }
    }

    ctx.globalAlpha = 1.0;
  });

  ctx.restore();
}

console.log("=== PRUEBA DE TODAS LAS 12 NOTAS MUSICALES EN ESPAÑOL ===");
const notesKeys = Object.keys(NOTE_DEFS);
notesKeys.forEach(nKey => {
  const ctx = new MockCanvasContext();
  drawCymaticNotes(ctx, 5, "single", nKey, "do_mayor", 2, 12, "colors", "#000", "#fff");
  console.log(`Nota ${NOTE_DEFS[nKey].name.padEnd(4)} (${NOTE_DEFS[nKey].color}): ${ctx.calls.length} llamadas`);
});

console.log("=== PRUEBA DE ACORDES POLIFÓNICOS ===");
const chordKeys = Object.keys(CHORD_DEFS);
chordKeys.forEach(cKey => {
  const ctx = new MockCanvasContext();
  drawCymaticNotes(ctx, 6, "chord", "do", cKey, 2, 12, "colors", "#000", "#fff");
  console.log(`Acorde ${CHORD_DEFS[cKey].name.padEnd(16)}: ${ctx.calls.length} llamadas`);
});

console.log("¡Todas las notas y acordes generaron con 100% de éxito!");
