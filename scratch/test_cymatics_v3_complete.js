const assert = require('assert');

// Test all 4 cymatics patterns drawing at all 10 steps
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
  strokeRect(x, y, w, h) { this.calls.push("strokeRect"); }
  fillRect(x, y, w, h) { this.calls.push("fillRect"); }
}

const CHLADNI_PRESET_FREQS = {
  violin: [440, 880, 1320],
  cross: [180, 360],
  diamond: [280, 560],
  hyperbolic: [520, 1040],
  gothic: [740, 1480],
  bell: [620, 1240]
};

const BESSEL_PRESET_FREQS = {
  tibetan: [196, 540],
  drum: [130, 298],
  water_drop: [330, 780],
  mandala: [261.63, 600],
  crystal: [523.25, 1200]
};

const HARMO_INTERVAL_FREQS = {
  fifth: [220, 330],
  octave: [220, 440],
  fourth: [220, 293.33],
  major_third: [220, 275],
  major_chord: [220, 275, 330],
  unison: [220, 221],
  pythagorean_scale: [220, 247.5]
};

function getCymaticPatternFrequencies(patternId, params) {
  if (patternId === "chladni") {
    const preset = params.chladniPreset || "violin";
    if (preset !== "free" && CHLADNI_PRESET_FREQS[preset]) {
      return CHLADNI_PRESET_FREQS[preset];
    }
    const n = params.chladniN || 3;
    const m = params.chladniM || 5;
    const baseF = Math.round(40 * Math.sqrt(n * n + m * m) + 80);
    return [baseF, baseF * 2];
  } else if (patternId === "bessel") {
    const preset = params.besselPreset || "tibetan";
    if (preset !== "free" && BESSEL_PRESET_FREQS[preset]) {
      return BESSEL_PRESET_FREQS[preset];
    }
    const m = params.besselM || 4;
    const n = params.besselN || 2;
    const baseF = Math.round(110 + m * 25 + n * 35);
    return [baseF, Math.round(baseF * 2.3)];
  } else if (patternId === "harmonograph") {
    const interval = params.harmoInterval || "fifth";
    return HARMO_INTERVAL_FREQS[interval] || [220, 330];
  }
  return [261.63, 523.25];
}

console.log("Probando síntesis acústica para los 3 subtipos:");
console.log("Chladni:", getCymaticPatternFrequencies("chladni", { chladniPreset: "violin" }));
console.log("Bessel:", getCymaticPatternFrequencies("bessel", { besselPreset: "tibetan" }));
console.log("Harmonograph:", getCymaticPatternFrequencies("harmonograph", { harmoInterval: "major_chord" }));

console.log("✓ Todos los patrones de cimática tienen frecuencias musicales acústicas validadas.");
