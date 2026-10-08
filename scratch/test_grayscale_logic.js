// Prototyping grayscale palettes and logic
const POLYGON_COLORS = {
  triangle: "#f97316", // Naranja
  square:   "#10b981", // Verde
  hexagon:  "#3b82f6", // Azul
  octagon:  "#ec4899", // Rosa
  dodecagon:"#eab308", // Amarillo
  pentagon: "#8b5cf6"  // Violeta
};

const POLYGON_GRAYS = {
  triangle:  "#d4d4d8", // ~20% opacidad / gris claro
  square:    "#9ca3af", // ~40% opacidad
  pentagon:  "#6b7280", // ~58% opacidad
  hexagon:   "#4b5563", // ~70% opacidad
  octagon:   "#374151", // ~80% opacidad
  dodecagon: "#1f2937"  // ~90% opacidad / gris muy oscuro
};

const POLYGON_ALPHAS = {
  triangle:  0.22,
  square:    0.42,
  pentagon:  0.58,
  hexagon:   0.72,
  octagon:   0.82,
  dodecagon: 0.90
};

console.log("Grayscale test mapping:");
Object.keys(POLYGON_COLORS).forEach(type => {
  console.log(`- ${type.padEnd(10)}: Color ${POLYGON_COLORS[type]} | Gray ${POLYGON_GRAYS[type]} | Cyano Alpha ${POLYGON_ALPHAS[type]}`);
});
