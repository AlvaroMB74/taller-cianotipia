const fs = require('fs');

// Notes definition with Spanish notation, modal symmetries, frequencies, and synesthetic colors
const NOTES_ES = {
  "do":   { name: "Do",   pitch: 65.41,  m: 8,  rings: 3, color: "#ef4444", label: "Do (C)" },
  "do_s": { name: "Do#",  pitch: 69.30,  m: 8,  rings: 4, color: "#f97316", label: "Do# (C#)" },
  "re":   { name: "Re",   pitch: 73.42,  m: 8,  rings: 2, color: "#f59e0b", label: "Re (D)" },
  "re_s": { name: "Re#",  pitch: 77.78,  m: 0,  rings: 5, color: "#eab308", label: "Re# (D#)" }, // Concéntrico puro en la foto
  "mi":   { name: "Mi",   pitch: 82.41,  m: 6,  rings: 3, color: "#84cc16", label: "Mi (E)" },
  "fa":   { name: "Fa",   pitch: 87.31,  m: 6,  rings: 4, color: "#10b981", label: "Fa (F)" },
  "fa_s": { name: "Fa#",  pitch: 92.50,  m: 12, rings: 3, color: "#06b6d4", label: "Fa# (F#)" },
  "sol":  { name: "Sol",  pitch: 98.00,  m: 10, rings: 3, color: "#0284c7", label: "Sol (G)" },
  "sol_s":{ name: "Sol#", pitch: 103.83, m: 10, rings: 4, color: "#2563eb", label: "Sol# (G#)" },
  "la":   { name: "La",   pitch: 110.00, m: 2,  rings: 3, color: "#6366f1", label: "La (A)" }, // Bilateral en la foto (A2)
  "la_s": { name: "La#",  pitch: 116.54, m: 10, rings: 2, color: "#8b5cf6", label: "La# (A#)" },
  "si":   { name: "Si",   pitch: 123.47, m: 6,  rings: 4, color: "#d946ef", label: "Si (B)" }
};

const CHORDS_ES = {
  "single":      { name: "Nota Individual", notes: [] },
  "do_mayor":    { name: "Acorde Do Mayor (Do - Mi - Sol)", notes: ["do", "mi", "sol"] },
  "la_menor":    { name: "Acorde La Menor (La - Do - Mi)", notes: ["la", "do", "mi"] },
  "sol_septima": { name: "Acorde Sol 7ª Dominante (Sol - Si - Re - Fa)", notes: ["sol", "si", "re", "fa"] },
  "fa_mayor":    { name: "Acorde Fa Mayor (Fa - La - Do)", notes: ["fa", "la", "do"] },
  "quinta_do_sol":{ name: "Quinta Justa (Do - Sol)", notes: ["do", "sol"] },
  "octava_do":   { name: "Octava Pura (Do - Do)", notes: ["do"] }
};

console.log("Notas en notación española:", Object.values(NOTES_ES).map(n => n.name));
console.log("Acordes en notación española:", Object.values(CHORDS_ES).map(c => c.name));
