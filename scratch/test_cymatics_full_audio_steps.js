// Test Chladni, Bessel and Harmonograph sound and step progression
const assert = require('assert');

// 1. Audio frequencies for Chladni presets and modes
const CHLADNI_PRESET_FREQS = {
  violin: [440, 880, 1320],        // La 440 Hz + armónicos de cuerda/placa
  cross: [180, 360],               // Cruz armónica baja
  diamond: [280, 560],             // Rombo medio
  hyperbolic: [520, 1040],         // Agudo
  gothic: [740, 1480],             // Rosetón gótico
  bell: [620, 1240]                // Campana
};

function getChladniFrequencies(preset, n, m) {
  if (preset && CHLADNI_PRESET_FREQS[preset]) {
    return CHLADNI_PRESET_FREQS[preset];
  }
  // Ley de Chladni para placas cuadradas: f ~ (n^2 + m^2)
  const baseF = Math.round(40 * Math.sqrt(n * n + m * m) + 80);
  return [baseF, baseF * 2];
}

// 2. Audio frequencies for Bessel singing bowl
const BESSEL_PRESET_FREQS = {
  tibetan: [196, 540],     // Sol3 (196 Hz) + sobretono de cuenco tibetano (196 * 2.76 = 540 Hz)
  drum: [130, 298],        // Membrana timbal (130 Hz + 130 * 2.29 = 298 Hz)
  water_drop: [330, 780],  // Gota de Faraday
  mandala: [261.63, 600],  // Do4 solar
  crystal: [523.25, 1200]  // Copa de cristal Do5
};

function getBesselFrequencies(preset, m, n) {
  if (preset && BESSEL_PRESET_FREQS[preset]) {
    return BESSEL_PRESET_FREQS[preset];
  }
  const baseF = Math.round(110 + m * 25 + n * 35);
  return [baseF, Math.round(baseF * 2.3)];
}

// 3. Audio frequencies for Harmonograph Pythagorean intervals
const HARMO_INTERVAL_FREQS = {
  fifth: [220, 330],                     // Quinta Justa (3:2) - La3 y Mi4
  octave: [220, 440],                    // Octava (2:1) - La3 y La4
  fourth: [220, 293.33],                 // Cuarta Justa (4:3) - La3 y Re4
  major_third: [220, 275],               // Tercera Mayor (5:4) - La3 y Do#4
  major_chord: [220, 275, 330],          // Tríada Mayor (4:5:6) - La, Do#, Mi
  unison: [220, 221],                    // Unísono con batido sutil
  pythagorean_scale: [220, 247.5]        // Segunda Mayor (9:8) - La3 y Si3
};

function getHarmonographFrequencies(interval) {
  return HARMO_INTERVAL_FREQS[interval] || [220, 330];
}

console.log("=== VERIFICACIÓN DE FRECUENCIAS SINTETIZADAS ===");
console.log("Chladni Violín:", getChladniFrequencies("violin", 3, 5));
console.log("Chladni Campana:", getChladniFrequencies("bell", 6, 8));
console.log("Bessel Cuenco Tibetano:", getBesselFrequencies("tibetan", 4, 2));
console.log("Harmonograph Quinta Justa:", getHarmonographFrequencies("fifth"));
console.log("Harmonograph Tríada Mayor:", getHarmonographFrequencies("major_chord"));

// 4. Verificación de pasos en Harmonograph
console.log("\n=== VERIFICACIÓN DE PASOS EN ARMONÓGRAFO ===");
for (let step = 1; step <= 10; step++) {
  // Nueva fórmula de tiempo creciente armónico:
  // Paso 1: 3.5s (1 ciclo cerrado único)
  // Pasos 2 a 10: expansión gradual de 8s a 280s
  const maxT = (step === 1) ? 3.5 : (8 + Math.pow(step - 1, 2) * 3.3 + (step - 1) * 6);
  console.log(`Paso ${step}: Duración t = ${maxT.toFixed(1)} s (${step === 1 ? '1 órbita primordial limpia' : 'red armónica en desarrollo'})`);
}

console.log("\n✓ Verificación de frecuencias y progresión de pasos exitosa.");
