const fs = require('fs');

// We model the 2D water wave function h(r, theta) for any note
function evalNoteWave(noteKey, r, theta, maxR) {
  const normR = r / maxR;
  if (normR > 1.0) return 0;
  
  // Note specific parameters
  const PARAMS = {
    "do":   { m: 8, k1: 3.5, k2: 7.0, eyeR: 0.22, petalSharp: 2.0 },
    "do_s": { m: 8, k1: 4.0, k2: 8.5, eyeR: 0.15, petalSharp: 1.5 },
    "re":   { m: 8, k1: 3.0, k2: 6.5, eyeR: 0.18, petalSharp: 2.5 },
    "re_s": { m: 0, k1: 5.5, k2: 11.0, eyeR: 0.08, petalSharp: 1.0 }, // pure concentric
    "mi":   { m: 6, k1: 3.2, k2: 6.8, eyeR: 0.12, petalSharp: 3.0 },
    "fa":   { m: 6, k1: 2.8, k2: 6.0, eyeR: 0.20, petalSharp: 2.2 },
    "fa_s": { m: 12, k1: 4.2, k2: 9.0, eyeR: 0.28, petalSharp: 1.8 },
    "sol":  { m: 10, k1: 4.0, k2: 8.0, eyeR: 0.16, petalSharp: 2.0 },
    "sol_s":{ m: 10, k1: 4.5, k2: 9.5, eyeR: 0.14, petalSharp: 2.4 },
    "la":   { m: 2, k1: 2.5, k2: 5.0, eyeR: 0.25, petalSharp: 1.6 },
    "la_s": { m: 10, k1: 3.8, k2: 7.5, eyeR: 0.32, petalSharp: 1.8 },
    "si":   { m: 6, k1: 3.5, k2: 7.5, eyeR: 0.18, petalSharp: 2.0 }
  };
  
  const p = PARAMS[noteKey] || PARAMS["do"];
  const m = p.m;
  
  // Base standing wave in radial direction (Bessel-like harmonic envelope)
  const radialWave = Math.cos(p.k1 * Math.PI * normR) * Math.sin(Math.PI * normR);
  const overtoneWave = 0.45 * Math.cos(p.k2 * Math.PI * normR);
  
  // Angular petal modulation
  let angularMod;
  if (m === 0) {
    angularMod = 1.0 + 0.15 * Math.cos(24 * theta);
  } else {
    const rawCos = Math.cos(m * theta);
    angularMod = Math.pow(Math.abs(rawCos), p.petalSharp) * Math.sign(rawCos);
  }
  
  // Central eye / core node
  const eyeEnvelope = Math.exp(-Math.pow((normR - p.eyeR) / 0.12, 2));
  const coreEye = Math.cos(p.k1 * 2 * Math.PI * normR) * (1 - 0.5 * Math.abs(angularMod));
  
  // Outer boundary ripples (Faraday capillary edge)
  const edgeEnvelope = Math.pow(normR, 3) * Math.cos(m * 2 * theta) * 0.4;
  
  const total = radialWave * (0.6 + 0.7 * angularMod) + 0.5 * eyeEnvelope * coreEye + 0.3 * overtoneWave + edgeEnvelope;
  return total;
}

console.log("Evaluating note wave at various points:");
console.log("Do at (0.2, 0):", evalNoteWave("do", 160, 0, 800));
console.log("La at (0.2, 0):", evalNoteWave("la", 160, 0, 800));
console.log("Re# at (0.2, 0):", evalNoteWave("re_s", 160, 0, 800));
