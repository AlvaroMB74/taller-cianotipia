const NOTE_HUES = {
  "do": 350,   // Carmín / Rojo
  "do_s": 25,  // Rojo fuego
  "re": 42,    // Ámbar
  "re_s": 58,  // Oro
  "mi": 92,    // Lima
  "fa": 142,   // Verde
  "fa_s": 175, // Turquesa
  "sol": 205,  // Celeste
  "sol_s": 235, // Índigo
  "la": 265,   // Ultramar / Violeta
  "la_s": 290, // Púrpura
  "si": 320    // Magenta
};

function computePsychedelicColor(notes, rFraction, theta, style, isNegative) {
  let vx = 0;
  let vy = 0;
  let totalWeight = 0;
  let interference = 0;

  notes.forEach((nKey, idx) => {
    const hue = NOTE_HUES[nKey] || 0;
    const rad = (hue * Math.PI) / 180;
    // Simetría m
    const m = (nKey === "la") ? 2 : (nKey === "mi" || nKey === "fa" || nKey === "si") ? 6 : (nKey === "do" || nKey === "do_s" || nKey === "re") ? 8 : (nKey === "re_s") ? 0 : (nKey === "fa_s") ? 12 : 10;
    const wave = (m === 0) ? Math.cos(16 * theta) : Math.cos(m * theta);
    
    // Contribución vectorial cromática
    const weight = 0.5 + 0.5 * wave;
    vx += Math.cos(rad) * weight;
    vy += Math.sin(rad) * weight;
    totalWeight += weight;
    interference += wave;
  });

  // Ángulo cromático resultante en el espacio psicodélico
  let resHue = (Math.atan2(vy, vx) * 180) / Math.PI;
  if (resHue < 0) resHue += 360;

  // Modulación psicodélica por radio (iridiscencia acústica de Faraday)
  resHue = (resHue + rFraction * 180) % 360;

  // Claroscuro de crestas y valles:
  // Cresta (interferencia > 0): muy luminoso
  // Valle (interferencia < 0): profundo y saturado
  const normInterf = interference / notes.length; // [-1, 1]
  const lightness = (style === "psychedelic")
    ? (50 + normInterf * 35) // 15% (valle oscuro) a 85% (cresta brillante)
    : (40 + normInterf * 40);
  
  const saturation = 90 + normInterf * 10;

  return {
    hue: Math.round(resHue),
    sat: Math.round(Math.max(40, Math.min(100, saturation))),
    light: Math.round(Math.max(15, Math.min(95, lightness))),
    css: `hsl(${Math.round(resHue)}, ${Math.round(saturation)}%, ${Math.round(lightness)}%)`
  };
}

console.log("Probando mezcla cromática para Do Mayor (Do + Mi + Sol):");
const chord = ["do", "mi", "sol"];
for (let step = 0; step <= 8; step++) {
  const th = (step / 8) * 2 * Math.PI;
  const col = computePsychedelicColor(chord, 0.5, th, "psychedelic", true);
  console.log(`θ = ${(th * 180 / Math.PI).toFixed(0)}° -> Hue: ${col.hue}°, Sat: ${col.sat}%, Light: ${col.light}% (${col.css})`);
}
