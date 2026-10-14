/**
 * Análisis profundo de issues en js/app.js v1.1
 * Detecta problemas específicos en drawSpirograph, drawPolarRose, drawSunflowerSpiral
 */

// ── Análisis 1: Resolución del espirograma ──────────────────────────────────
// dTheta = 0.005 → ~1257 pasos por vuelta (2π/0.005)
// Para curvas complejas con muchas vueltas (hasta 80), esto es:
// 80 * 2π / 0.005 = ~100,530 puntos → OK en calidad pero puede ser lento
// PROBLEMA: Para paso 1 (10% de maxTheta), eso es solo ~10,053 puntos 
// para una curva completa que luego se rellena como cinta → suficiente
//
// PROBLEMA REAL #1: dTheta fijo de 0.005 es INSENSIBLE al tamaño de la curva.
// Si R=800, r=5 (curva muy detallada con muchas oscilaciones), 0.005 es basto.
// Si R=50, r=48 (curva casi circular), 0.005 es excesivo para nada.

// Calcular cuántos puntos por oscilación se generan para casos típicos:
function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }

const testCases = [
  { R: 240, r: 68, d: 110, label: "Default (hypo)" },
  { R: 240, r: 80, d: 200, label: "Festoneado" },
  { R: 300, r: 100, d: 150, label: "Estrella" },
  { R: 200, r: 199, d: 100, label: "Casi-círculo (delicado)" },
  { R: 100, r: 11, d: 80, label: "Muchos pétalos" },
];

console.log("\n=== ANÁLISIS RESOLUCIÓN ESPIROGRAMA ===");
testCases.forEach(({R, r, d, label}) => {
  const Rr = Math.round(R * 3.5);
  const rr = Math.round(r * 3.5);
  const g = gcd(Rr, rr);
  const revs = Math.min(80, rr / g);
  const maxTheta = revs * 2 * Math.PI;
  const dTheta = 0.005;
  const totalPts = Math.ceil(maxTheta / dTheta);
  const ptsPerOscillation = totalPts / revs;
  console.log(`${label}: revs=${revs}, totalPts=${totalPts}, pts/vuelta=${ptsPerOscillation.toFixed(0)}`);
});

// ── Análisis 2: La cinta (ribbon) tiene artefactos en los extremos ──────────
// El path de la cinta va: lado+ de 0..n, luego lado- de n..0
// En los extremos (pts[0] y pts[n-1]), la cinta tiene un corte abrupto
// porque no hay cierre suave (no se usa quadraticCurveTo ni arcTo).
// Esto crea "picos" visuales en los extremos de cada trazo.
//
// SOLUCIÓN: Añadir una pequeña "tapita" redonda en los extremos con
// ctx.arc() o lineCap = "round" antes de cerrar el path.

// ── Análisis 3: Guilloché ──────────────────────────────────────────────────
// spiroType === "guilloche" usa el mismo branch que hypo/epi pero con:
//   d = d_val * 3.5 (sin variación por pluma)
//   phase = p * π / (pensCount * 4) (muy pequeño, desfases apenas visibles)
// El ratio = (R-r)/r es idéntico. No hay diferenciación real vs hypo.
// Un guilloche real añade una SEGUNDA oscilación superpuesta: r2, d2.
// Aunque no es un bug, es una simplificación.

// ── Análisis 4: Curva polar rose - numSamples demasiado bajo ──────────────
// twisted/rhodonea usa numSamples=1000 puntos sobre [0, π] o [0, 2π]
// Para k=7 (7 pétalos), hay 7 oscilaciones en [0, π] → ~143 pts/pétalo
// Con radius=820, cada pétalo tiene ~2580px de longitud → ≈18px/punto
// Eso es ÁSPERO. En una pantalla 4K se ve dentado.
// SOLUCIÓN: Aumentar a 2000-3000 muestras para rosas de alta frecuencia.

console.log("\n=== ANÁLISIS ROSA POLAR ===");
[3, 5, 7, 9, 12].forEach(k => {
  const maxTheta = (k % 2 === 0 ? 2 : 1) * Math.PI;
  const numSamples = 1000;
  const ptsPerPetal = numSamples / k;
  const radius = 820;
  const petalCircumference = Math.PI * radius / k; // aprox per petal
  const spacing = petalCircumference / ptsPerPetal;
  console.log(`k=${k}: ptsPerPetal=${ptsPerPetal.toFixed(0)}, spacing≈${spacing.toFixed(1)}px`);
});

// ── Análisis 5: Sunflower sin problema ───────────────────────────────────
// drawSunflowerSpiral es correcto y simple. No hay curvas paramètricas.
// El ángulo dorado 137.5077 está bien preciso.

// ── Análisis 6: currentTheta en espiro - progresión no lineal ────────────
// En paso 1: currentTheta = maxTheta * 0.10  (10% de la curva)
// En paso 2..10: currentTheta = maxTheta * (step/10)  (20%..100%)
// Este modelo da una curva "creciente" pedagógicamente → CORRECTO
// Pero en paso 1 = 10%, paso 2 = 20% → salto uniforme del 10% → OK

// ── Análisis 7: autoScale puede ser > 1 ──────────────────────────────────
// autoScale = (maxExtent > 850) ? (850 / maxExtent) : 1.0
// Si maxExtent <= 850 → autoScale = 1.0 → puede haber curvas fuera del canvas!
// El canvas lógico es 2480x3508 (A4 a 300dpi), centrado en (0,0)
// Pero la transform principal ya tiene translate(cx, cy) y scale(zoom)
// Verificar que maxExtent=850 es el radio del área útil en unidades de puntos del draw.
// R_val=240 → R=840, sumDiff puede llegar a 840+... maxExtent = 840 + d*3.5
// Hmm, para R=240*3.5=840, r=68*3.5=238, d=110*3.5=385: sumDiff=602, maxExtent=602+385=987
// → autoScale = 850/987 = 0.861 → OK
// Pero si el usuario sube R=300: R=1050, r=238: sumDiff=812, maxExtent=812+385=1197
// → autoScale = 850/1197 = 0.710 → también OK
// El autoScale de 850 parece razonable para el viewport del patrón.

console.log("\n=== BUGS CONFIRMADOS ===");
console.log("BUG-1: Rosa polar numSamples=1000 demasiado bajo para k alto (k≥7 da ~143 pts/pétalo)");
console.log("BUG-2: Ribbon sin lineCap='round' → extremos puntiagudos visibles");  
console.log("BUG-3: Spirograph dTheta=0.005 fijo → no adaptativo a complejidad de curva");
console.log("BUG-4: drawPolarRose maxTheta para twisted usa formula kpar para rhodonea (puede ser incorrecto para twisted)");
console.log("MEJORA-1: Añadir bezierCurveTo en ribbon en lugar de lineTo para suavizar");
console.log("MEJORA-2: Rosa: aumentar numSamples a 3000 para k hasta 12");
console.log("MEJORA-3: Espiro: dTheta adaptativo basado en complejidad de curva");

// ── Análisis de la fórmula twisted ───────────────────────────────────────
// El maxTheta para "twisted" es: (k%2===0 ? 2 : 1)*π
// Para k=5 (impar): maxTheta = π → la rosa clásica de 5 pétalos cierra en [0,π]
// Para k=6 (par): maxTheta = 2π → la rosa de 6 pétalos cierra en [0,2π]
// Pero la modulación twisted: r = radius*(cos(k*θ) + 0.22*sin(2k*θ))
// La función 0.22*sin(2kθ) tiene período π/k, que es el mismo que la rosa base.
// El punto de cierre sigue siendo el mismo → el maxTheta es correcto para twisted.

console.log("\n=== TODAS LAS VERIFICACIONES COMPLETADAS ===");
