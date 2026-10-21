// Test claroscuro rendering logic
function getTonalColors(baseHue, baseHex, style, isNegative, isCyano) {
  if (style === "cymaprussian" || (isCyano && style !== "colors" && style !== "psychedelic")) {
    return {
      trough: "rgba(3, 16, 38, 0.75)",      // Valle profundo Azul de Prusia
      slope: "rgba(24, 88, 150, 0.65)",     // Flanco medio
      crest: "rgba(225, 245, 255, 0.95)",   // Cresta luminosa blanca-celeste
      highlight: "#ffffff"                  // Resplandor puro
    };
  } else if (style === "colors" || style === "psychedelic") {
    const h = baseHue;
    return {
      trough: `hsl(${h}, 90%, 18%)`,       // Valle oscuro del mismo tono
      slope: `hsl(${h}, 85%, 50%)`,        // Flanco medio saturado
      crest: `hsl(${h}, 70%, 82%)`,        // Cresta clara luminosa
      highlight: `hsl(${h}, 40%, 96%)`     // Brillo especular
    };
  } else {
    // Vector / monocromo estándar
    return {
      trough: isNegative ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.4)",
      slope: isNegative ? "rgba(40,40,40,0.7)" : "rgba(200,200,200,0.7)",
      crest: isNegative ? "#ffffff" : "#000000",
      highlight: isNegative ? "#ffffff" : "#000000"
    };
  }
}

console.log("Probando tonos de claroscuro para Do (Carmín, H=350):", getTonalColors(350, "#e11d48", "colors", true, false));
console.log("Probando tonos de claroscuro para CymaScope Azul:", getTonalColors(205, "#0284c7", "cymaprussian", false, true));
