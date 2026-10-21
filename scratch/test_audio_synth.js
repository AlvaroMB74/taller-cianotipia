// Frecuencias base en 4ª octava (La 4 = 440 Hz)
const NOTE_FREQS = {
  "do": 261.63,
  "do_s": 277.18,
  "re": 293.66,
  "re_s": 311.13,
  "mi": 329.63,
  "fa": 349.23,
  "fa_s": 369.99,
  "sol": 392.00,
  "sol_s": 415.30,
  "la": 440.00,
  "la_s": 466.16,
  "si": 493.88
};

const CHORD_NOTES = {
  "do_mayor": ["do", "mi", "sol"],
  "la_menor": ["la", "do", "mi"],
  "sol_septima": ["sol", "si", "re", "fa"],
  "fa_mayor": ["fa", "la", "do"],
  "quinta_do_sol": ["do", "sol"],
  "octava_do": ["do", "do"]
};

function getFrequencies(mode, noteKey, chordKey, octave) {
  const octMultiplier = Math.pow(2, octave - 4);
  const notes = (mode === "chord")
    ? (CHORD_NOTES[chordKey] || ["do", "mi", "sol"])
    : [noteKey];

  return notes.map((k, idx) => {
    let base = NOTE_FREQS[k] || 261.63;
    // Si es octava_do y es la segunda nota, doblar frecuencia
    if (chordKey === "octava_do" && idx === 1) base *= 2;
    return +(base * octMultiplier).toFixed(2);
  });
}

console.log("Frecuencias en Octava 2 (Do Mayor):", getFrequencies("chord", "do", "do_mayor", 2));
console.log("Frecuencias en Octava 4 (La):", getFrequencies("single", "la", "do_mayor", 4));
console.log("Frecuencias en Octava 3 (Sol 7ª):", getFrequencies("chord", "sol", "sol_septima", 3));
console.log("Frecuencias en Octava 3 (Quinta Justa):", getFrequencies("chord", "do", "quinta_do_sol", 3));
