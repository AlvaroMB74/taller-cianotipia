/**
 * Taller de Cianotipia Matemática - CPI Ponte Carreira
 * Motor de generación y visualización de patrones matemáticos
 */

(function () {
  'use strict';

  // ==========================================================================
  // Catálogo de Paletas de 4 Colores (Teorema de los 4 Colores / Coloración de Grafos)
  // ==========================================================================
  const HAT_PALETTES = {
    rainbow: {
      id: "rainbow",
      name: "Arcoíris Matemático (Vivos: Azul, Verde, Ámbar, Rojo)",
      colors: ["#2563eb", "#10b981", "#f59e0b", "#ef4444"]
    },
    ocean: {
      id: "ocean",
      name: "Cianotipia & Océano (Azul Prusia, Celeste, Cian, Cielo)",
      colors: ["#0d3153", "#0284c7", "#06b6d4", "#38bdf8"]
    },
    warm: {
      id: "warm",
      name: "Tierra & Botánica (Terracota, Ocre, Oliva, Granate)",
      colors: ["#b45309", "#d97706", "#65a30d", "#991b1b"]
    },
    neon: {
      id: "neon",
      name: "Neón Pop (Rosa Neón, Cian Eléctrico, Violeta, Lima)",
      colors: ["#f43f5e", "#06b6d4", "#a855f7", "#eab308"]
    },
    pastel: {
      id: "pastel",
      name: "Nórdico Pastel (Lavanda, Menta, Rosa, Vainilla)",
      colors: ["#818cf8", "#5eead4", "#f472b6", "#fcd34d"]
    }
  };

  // ==========================================================================
  // Constantes y Utilidades Globales de Color, Veladuras y Matemáticas (DRY)
  // ==========================================================================
  const VELADURA_GRAYS = Object.freeze(["#27272a", "#52525b", "#71717a", "#a1a1aa", "#d4d4d8", "#e4e4e7"]);
  const VELADURA_GRAYS_INV = Object.freeze(["#f4f4f5", "#d4d4d8", "#a1a1aa", "#71717a", "#52525b", "#3f3f46"]);
  const CYANO_ALPHAS = Object.freeze([0.90, 0.70, 0.50, 0.35, 0.22, 0.14]);

  function hexToRgb(hex) {
    let c = hex.replace("#", "");
    if (c.length === 3) c = c.split("").map(x => x + x).join("");
    const num = parseInt(c, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  function lerpColor(c1, c2, t) {
    const rgb1 = hexToRgb(c1);
    const rgb2 = hexToRgb(c2);
    const r = Math.round(rgb1.r + (rgb2.r - rgb1.r) * t);
    const g = Math.round(rgb1.g + (rgb2.g - rgb1.g) * t);
    const b = Math.round(rgb1.b + (rgb2.b - rgb1.b) * t);
    return `rgb(${r}, ${g}, ${b})`;
  }

  function getMultiPaletteColor(palette, frac) {
    if (!palette || palette.length === 0) return "#000000";
    if (palette.length === 1) return palette[0];
    const clamped = Math.max(0, Math.min(1, frac));
    const segment = clamped * (palette.length - 1);
    const idx = Math.floor(segment);
    const t = segment - idx;
    if (idx >= palette.length - 1) return palette[palette.length - 1];
    return lerpColor(palette[idx], palette[idx + 1], t);
  }

  function createLCG(seed = 123456789) {
    let s = seed >>> 0;
    return function() {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // ==========================================================================
  // 1. DEFINICIÓN DE CATÁLOGO DE PATRONES Y METADATOS DIDÁCTICOS
  // ==========================================================================
  const PATTERN_CATALOG = {
    tessellation: {
      name: "Teselaciones del Plano",
      patterns: {
        regular: {
          id: "regular",
          name: "Teselaciones Regulares (Figuras Únicas)",
          isBase: true,
          description: "Las 3 únicas teselaciones regulares del plano euclídeo descritas por Kepler. Formadas por un único polígono regular idéntico en cada vértice: Hexágonos (6.6.6), Cuadrados (4.4.4.4) o Triángulos equiláteros (3.3.3.3.3.3).",
          formula: "\\sum_{i=1}^k \\frac{(n_i-2) \\cdot 180^\\circ}{n_i} = 360^\\circ \\implies \\{6,6,6\\}, \\; \\{4,4,4,4\\}, \\; \\{3,3,3,3,3,3\\}",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 8,
          controls: [
            {
              id: "regType",
              type: "select",
              label: "Polígono regular:",
              options: [
                { value: "triangle", label: "1. Triangular (3.3.3.3.3.3 - Red Delta)" },
                { value: "square", label: "2. Cuadrada (4.4.4.4 - Enlosado regular)" },
                { value: "hex", label: "3. Hexagonal (6.6.6 - Panal de abeja)" }
              ],
              default: "triangle"
            },
            {
              id: "regFill",
              type: "select",
              label: "Acabado gráfico:",
              options: [
                { value: "colors", label: "Vista en Colores Vivos (Visualización didáctica)" },
                { value: "grayscale", label: "Escala de grises (Veladuras para cianotipia)" },
                { value: "outline", label: "Solo bordes / aristas (Cianotipia B/N)" }
              ],
              default: "colors"
            },
            {
              id: "regPalette",
              type: "palette-picker",
              label: "Paleta cromática:",
              defaultPalette: "rainbow",
              defaultColors: ["#2563eb", "#10b981", "#f59e0b", "#ef4444"],
              options: [
                { value: "rainbow", label: "Arcoíris Matemático (Vivos: Azul, Verde, Ámbar, Rojo)" },
                { value: "ocean", label: "Cianotipia & Océano (Azul Prusia, Celeste, Cian, Cielo)" },
                { value: "warm", label: "Tierra & Botánica (Terracota, Ocre, Oliva, Granate)" },
                { value: "neon", label: "Neón Pop (Rosa Neón, Cian Eléctrico, Violeta, Lima)" },
                { value: "pastel", label: "Nórdico Pastel (Lavanda, Menta, Rosa, Vainilla)" },
                { value: "custom", label: "Personalizada (Elegir colores a tu gusto)" }
              ]
            }
          ]
        },
        semiregular: {
          id: "semiregular",
          name: "Las 8 Teselaciones Semirregulares (Arquimedianas)",
          isBase: false,
          description: "Las 8 únicas teselaciones semirregulares posibles del plano euclídeo (Kepler, 1619), donde dos o más polígonos regulares comparten la misma secuencia exacta en cada vértice, más el teselado pentagonal de El Cairo.",
          formula: "\\text{Las 8 combinaciones de Kepler: } 4.8.8, \\; 3.6.3.6, \\; 3.12.12, \\; 3.4.6.4, \\; 4.6.12, \\; 3.3.3.4.4, \\; 3.3.4.3.4, \\; 3.3.3.3.6",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 8,
          controls: [
            {
              id: "semiType",
              type: "select",
              label: "Teselación Arquimediana:",
              options: [
                { value: "4.8.8", label: "1. Cuadrado truncado (4.8.8) — Octógonos y Cuadrados" },
                { value: "3.6.3.6", label: "2. Trihexagonal Kagome (3.6.3.6) — Hexágonos y Triángulos" },
                { value: "3.12.12", label: "3. Hexagonal truncado (3.12.12) — Dodecágonos y Triángulos" },
                { value: "3.4.6.4", label: "4. Rombitrihexagonal (3.4.6.4) — Hexágonos, Cuadrados y Triángulos" },
                { value: "4.6.12", label: "5. Trihexagonal truncado (4.6.12) — Dodecágonos, Hexágonos y Cuadrados" },
                { value: "3.3.3.4.4", label: "6. Triangular alargado (3.3.3.4.4) — Bandas de Cuadrados y Triángulos" },
                { value: "3.3.4.3.4", label: "7. Cuadrado romo / Snub (3.3.4.3.4) — Cuadrados girados y Triángulos" },
                { value: "3.3.3.3.6", label: "8. Hexagonal romo / Snub (3.3.3.3.6) — Hexágonos girados y Triángulos" },
                { value: "cairo", label: "9. Pentagonal de El Cairo — Pentágonos entrelazados (Dual)" }
              ],
              default: "4.8.8"
            },
            {
              id: "semiFill",
              type: "select",
              label: "Acabado gráfico:",
              options: [
                { value: "colors", label: "Vista en Colores Vivos (Un color por figura)" },
                { value: "grayscale", label: "Escala de grises (Veladuras para cianotipia)" },
                { value: "outline", label: "Solo bordes / aristas (Cianotipia B/N)" }
              ],
              default: "colors"
            },
            {
              id: "semiPalette",
              type: "palette-picker",
              label: "Paleta cromática (por figura):",
              defaultPalette: "rainbow",
              defaultColors: ["#2563eb", "#10b981", "#f59e0b", "#ef4444"],
              options: [
                { value: "rainbow", label: "Arcoíris Matemático (Vivos: Azul, Verde, Ámbar, Rojo)" },
                { value: "ocean", label: "Cianotipia & Océano (Azul Prusia, Celeste, Cian, Cielo)" },
                { value: "warm", label: "Tierra & Botánica (Terracota, Ocre, Oliva, Granate)" },
                { value: "neon", label: "Neón Pop (Rosa Neón, Cian Eléctrico, Violeta, Lima)" },
                { value: "pastel", label: "Nórdico Pastel (Lavanda, Menta, Rosa, Vainilla)" },
                { value: "custom", label: "Personalizada (Elegir colores a tu gusto)" }
              ]
            }
          ]
        },
        penrose_p2: {
          id: "penrose_p2",
          name: "Teselación de Penrose P2 (Cometas y Dardos)",
          isBase: false,
          description: "La célebre teselación cuasiperiódica descubierta por Sir Roger Penrose en 1974 compuesta por dos cuadriláteros áureos: Cometas (Kites, ángulos de 72°, 72°, 72°, 144°) y Dardos (Darts, con ángulo reflex cóncavo de 216°). Posee simetría rotacional 5-fold y una proporción de cometas a dardos que converge exactamente al número áureo \\(\\phi \\approx 1.618\\).",
          formula: "\\phi = \\frac{1+\\sqrt{5}}{2} \\approx 1.618 \\quad | \\quad \\lim_{n\\to\\infty} \\frac{N_\\text{cometas}}{N_\\text{dardos}} = \\phi",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 6,
          controls: [
            {
              id: "p2Style",
              type: "select",
              label: "Acabado gráfico:",
              options: [
                { value: "colors", label: "Vista en Colores Vivos (Cometas y Dardos)" },
                { value: "grayscale", label: "Escala de grises (Veladuras para cianotipia)" },
                { value: "outline", label: "Solo bordes / aristas (Cianotipia B/N)" },
                { value: "circular", label: "Arcos circulares continuos de Penrose" }
              ],
              default: "colors"
            },
            {
              id: "p2Palette",
              type: "palette-picker",
              label: "Paleta cromática (Cometas y Dardos):",
              defaultPalette: "rainbow",
              defaultColors: ["#2563eb", "#10b981", "#f59e0b", "#ef4444"],
              options: [
                { value: "rainbow", label: "Arcoíris Matemático (Vivos: Azul, Verde, Ámbar, Rojo)" },
                { value: "ocean", label: "Cianotipia & Océano (Azul Prusia, Celeste, Cian, Cielo)" },
                { value: "warm", label: "Tierra & Botánica (Terracota, Ocre, Oliva, Granate)" },
                { value: "neon", label: "Neón Pop (Rosa Neón, Cian Eléctrico, Violeta, Lima)" },
                { value: "pastel", label: "Nórdico Pastel (Lavanda, Menta, Rosa, Vainilla)" },
                { value: "custom", label: "Personalizada (Elegir colores a tu gusto)" }
              ]
            }
          ]
        },
        penrose: {
          id: "penrose",
          name: "Teselación de Penrose P3 (Rombos Áureos)",
          isBase: false,
          description: "Descubierta por Sir Roger Penrose (1977). Utiliza dos rombos áureos: Rombo grueso (ángulos de 72° y 108°) y Rombo fino (ángulos de 36° y 144°) en base a la sección áurea \\(\\phi \\approx 1.618\\). Posee simetría rotacional quíntuple (orden 5), base geométrica de los cuasicristales galardonados con el Nobel de Química en 2011.",
          formula: "\\phi = \\frac{1+\\sqrt{5}}{2} \\approx 1.618 \\quad | \\quad \\lim_{n\\to\\infty} \\frac{N_\\text{gruesos}}{N_\\text{finos}} = \\phi",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 6,
          controls: [
            {
              id: "penroseStyle",
              type: "select",
              label: "Acabado gráfico:",
              options: [
                { value: "colors", label: "Vista en Colores Vivos (Rombos áureos)" },
                { value: "grayscale", label: "Escala de grises (Veladuras para cianotipia)" },
                { value: "outline", label: "Solo bordes / aristas (Cianotipia B/N)" },
                { value: "ammann", label: "Arcos de Ammann (Bandas de cuasicristal)" }
              ],
              default: "colors"
            },
            {
              id: "penrosePalette",
              type: "palette-picker",
              label: "Paleta cromática (Rombos áureos):",
              defaultPalette: "rainbow",
              defaultColors: ["#2563eb", "#10b981", "#f59e0b", "#ef4444"],
              options: [
                { value: "rainbow", label: "Arcoíris Matemático (Vivos: Azul, Verde, Ámbar, Rojo)" },
                { value: "ocean", label: "Cianotipia & Océano (Azul Prusia, Celeste, Cian, Cielo)" },
                { value: "warm", label: "Tierra & Botánica (Terracota, Ocre, Oliva, Granate)" },
                { value: "neon", label: "Neón Pop (Rosa Neón, Cian Eléctrico, Violeta, Lima)" },
                { value: "pastel", label: "Nórdico Pastel (Lavanda, Menta, Rosa, Vainilla)" },
                { value: "custom", label: "Personalizada (Elegir colores a tu gusto)" }
              ]
            }
          ]
        },
        einstein: {
          id: "einstein",
          name: "Tesela Monotile 'El Sombrero' (Einstein, 2023)",
          isBase: false,
          description: "¡El descubrimiento matemático de 2023! Resuelve el 'Problema de Einstein' (del alemán ein Stein: 'una sola piedra'): encontrar una única tesela capaz de embaldosar el plano entero de manera aperiódica (sin repetirse periódicamente jamás por traslación). Descubierto por David Smith, Joseph Myers, Craig Kaplan y Chaim Goodman-Strauss.",
          formula: "\\text{Monotile Aperiódico 'El Sombrero' (2023) + Teorema de los 4 Colores (DSatur)}",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 9,
          controls: [
            {
              id: "hatStyle",
              type: "select",
              label: "Estilo visual:",
              options: [
                { value: "colors", label: "Vista en Colores Vivos (Visualización didáctica)" },
                { value: "grayscale", label: "Escala de grises (Veladuras para cianotipia)" },
                { value: "outline", label: "Solo bordes / contornos (Cianotipia B/N)" },
                { value: "centers", label: "Contorno con centroides geométricos" }
              ],
              default: "colors"
            },
            {
              id: "hatPalette",
              type: "palette-picker",
              label: "Paleta (Teorema 4 Colores):",
              defaultPalette: "rainbow",
              defaultColors: ["#2563eb", "#10b981", "#f59e0b", "#ef4444"],
              options: [
                { value: "rainbow", label: "Arcoíris Matemático (Vivos: Azul, Verde, Ámbar, Rojo)" },
                { value: "ocean", label: "Cianotipia & Océano (Azul Prusia, Celeste, Cian, Cielo)" },
                { value: "warm", label: "Tierra & Botánica (Terracota, Ocre, Oliva, Granate)" },
                { value: "neon", label: "Neón Pop (Rosa Neón, Cian Eléctrico, Violeta, Lima)" },
                { value: "pastel", label: "Nórdico Pastel (Lavanda, Menta, Rosa, Vainilla)" },
                { value: "custom", label: "Personalizada (Elegir 4 colores a tu gusto)" }
              ]
            }
          ]
        }
      }
    },

    polar: {
      name: "Espirógrafo (Curvas Polares)",
      patterns: {
        spirograph: {
          id: "spirograph",
          name: "Curva Espirográfica (Base)",
          isBase: true,
          description: "Simula el rodamiento de una rueda con un lápiz a distancia d. Permite trazar hipotrocoides (interior), epitrocoides (exterior) y rosetones Guilloché con múltiples plumas, efecto cinta caligráfica y paletas armónicas.",
          formula: "x(\\theta)=(R \\mp r)\\cos\\theta \\pm d\\cos\\left(\\frac{R \\mp r}{r}\\theta\\right), \\; y(\\theta)=(R \\mp r)\\sin\\theta - d\\sin\\left(\\frac{R \\mp r}{r}\\theta\\right)",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 10,
          controls: [
            {
              id: "spiroType",
              type: "select",
              label: "Tipo de curva espirográfica:",
              options: [
                { value: "hypo", label: "1. Hipotrocoide (Rueda interior — Lazos y estrellas)" },
                { value: "epi", label: "2. Epitrocoide (Rueda exterior — Flores y dalias)" },
                { value: "guilloche", label: "3. Rosetón Guilloché (Desfase de fase — Billete / Muaré)" }
              ],
              default: "hypo"
            },
            {
              id: "spiroPens",
              type: "select",
              label: "Número de plumas / capas:",
              options: [
                { value: "1", label: "1 pluma (Curva simple)" },
                { value: "2", label: "2 plumas (Doble trazo armónico)" },
                { value: "3", label: "3 plumas (Tríada cromática)" },
                { value: "4", label: "4 plumas (Polifonía de 4 colores)" }
              ],
              default: "3"
            },
            {
              id: "spiroStroke",
              type: "select",
              label: "Efecto de trazo:",
              options: [
                { value: "ribbon", label: "Efecto Cinta caligráfica (Grosor variable según velocidad)" },
                { value: "double_ribbon", label: "Banda doble sombreada (Lazo tridimensional)" },
                { value: "uniform", label: "Línea fina uniforme de precisión" }
              ],
              default: "ribbon"
            },
            { id: "spiroR", type: "range", label: "Radio Aro Mayor (R):", min: 120, max: 320, step: 5, default: 240, unit: " mm" },
            { id: "spiror", type: "range", label: "Radio Rueda Menor (r):", min: 20, max: 180, step: 2, default: 68, unit: " mm" },
            { id: "spirod", type: "range", label: "Posición Lápiz (d):", min: 20, max: 180, step: 2, default: 110, unit: " mm" },
            {
              id: "spiroStyle",
              type: "select",
              label: "Acabado gráfico:",
              options: [
                { value: "colors", label: "Vista en Colores Vivos (Plumas multicolor)" },
                { value: "gradient", label: "Degradado continuo a lo largo del trazo" },
                { value: "grayscale", label: "Escala de grises (Veladuras para cianotipia)" },
                { value: "outline", label: "Solo bordes / aristas (Cianotipia B/N)" }
              ],
              default: "colors"
            },
            {
              id: "spiroPalette",
              type: "palette-picker",
              label: "Paleta cromática:",
              defaultPalette: "rainbow",
              defaultColors: ["#2563eb", "#10b981", "#f59e0b", "#ef4444"],
              options: [
                { value: "rainbow", label: "Arcoíris Matemático (Vivos: Azul, Verde, Ámbar, Rojo)" },
                { value: "ocean", label: "Cianotipia & Océano (Azul Prusia, Celeste, Cian, Cielo)" },
                { value: "warm", label: "Tierra & Botánica (Terracota, Ocre, Oliva, Granate)" },
                { value: "neon", label: "Neón Pop (Rosa Neón, Cian Eléctrico, Violeta, Lima)" },
                { value: "pastel", label: "Nórdico Pastel (Lavanda, Menta, Rosa, Vainilla)" },
                { value: "custom", label: "Personalizada (Elegir colores a tu gusto)" }
              ]
            }
          ]
        },
        sunflower: {
          id: "sunflower",
          name: "Filotaxis Áurea (Girasol)",
          isBase: false,
          description: "Puntos distribuidos en coordenadas polares usando el ángulo áureo (137.5077°), idéntico al empaquetamiento óptimo de semillas en girasoles y piñas.",
          formula: "r = c\\sqrt{n}, \\quad \\theta = n \\cdot 137.5077^\\circ",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 10,
          controls: [
            { id: "seedSize", type: "range", label: "Tamaño semilla:", min: 2, max: 14, step: 1, default: 6, unit: " px" },
            {
              id: "sunflowerStyle",
              type: "select",
              label: "Acabado gráfico:",
              options: [
                { value: "solid", label: "Puntos sólidos B/N (Clásico)" },
                { value: "grayscale", label: "Escala de grises (Veladura radial para cianotipia)" },
                { value: "colors", label: "Vista en Colores Vivos (Ángulo áureo)" },
                { value: "outline", label: "Solo anillos / bordes circulares" }
              ],
              default: "solid"
            }
          ]
        },
        rose: {
          id: "rose",
          name: "Rosa Polar Armónica y Áurea",
          isBase: false,
          description: "Curvas polares sinusoidales de Rhodonea, rosas de Maurer y espirales orgánicas con modulación áurea. Si k es impar tiene k pétalos; si k es par tiene 2k pétalos. Permite desfases angulares de torsión entre corolas, efectos caligráficos y paletas cromáticas.",
          formula: "r(\\theta) = A \\cdot \\cos(k\\theta + \\phi_l) \\quad | \\quad \\text{Rosa de Maurer: } (r_n, \\theta_n) = (A \\sin(k n d), n d)",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 8,
          controls: [
            {
              id: "roseType",
              type: "select",
              label: "Morfología y geometría:",
              options: [
                { value: "twisted", label: "1. Rosa Espiral Orgánica (Pétalos con torsión áurea)" },
                { value: "rhodonea", label: "2. Rosa Armónica Clásica (Rhodonea en flor)" },
                { value: "maurer", label: "3. Rosa de Maurer (Malla poligonal estrellada / Mandala)" },
                { value: "petals_fill", label: "4. Corola con Pétalos Rellenos (Acuarela / Veladuras)" }
              ],
              default: "twisted"
            },
            { id: "roseK", type: "range", label: "Número armónico / Pétalos (k):", min: 2, max: 14, step: 1, default: 5, unit: "" },
            { id: "roseLayers", type: "range", label: "Capas concéntricas / Corolas:", min: 1, max: 10, step: 1, default: 5, unit: "" },
            { id: "roseRotation", type: "range", label: "Torsión / Desfase entre capas:", min: 0, max: 45, step: 1, default: 12, unit: "°" },
            {
              id: "roseStroke",
              type: "select",
              label: "Efecto de trazo:",
              options: [
                { value: "ribbon", label: "Efecto Cinta caligráfica (Grosor variable según radio)" },
                { value: "double_ribbon", label: "Banda doble sombreada (Lazo tridimensional)" },
                { value: "uniform", label: "Línea fina uniforme de precisión" }
              ],
              default: "ribbon"
            },
            {
              id: "roseStyle",
              type: "select",
              label: "Acabado gráfico:",
              options: [
                { value: "colors", label: "Vista en Colores Vivos (Capas multicolor)" },
                { value: "gradient", label: "Degradado continuo a lo largo del trazo" },
                { value: "grayscale", label: "Escala de grises (Veladuras para cianotipia)" },
                { value: "outline", label: "Solo bordes / aristas (Cianotipia B/N)" }
              ],
              default: "colors"
            },
            {
              id: "rosePalette",
              type: "palette-picker",
              label: "Paleta cromática:",
              defaultPalette: "rainbow",
              defaultColors: ["#2563eb", "#10b981", "#f59e0b", "#ef4444"],
              options: [
                { value: "rainbow", label: "Arcoíris Matemático (Vivos: Azul, Verde, Ámbar, Rojo)" },
                { value: "ocean", label: "Cianotipia & Océano (Azul Prusia, Celeste, Cian, Cielo)" },
                { value: "warm", label: "Tierra & Botánica (Terracota, Ocre, Oliva, Granate)" },
                { value: "neon", label: "Neón Pop (Rosa Neón, Cian Eléctrico, Violeta, Lima)" },
                { value: "pastel", label: "Nórdico Pastel (Lavanda, Menta, Rosa, Vainilla)" },
                { value: "custom", label: "Personalizada (Elegir colores a tu gusto)" }
              ]
            }
          ]
        }
      }
    },

    geometric: {
      name: "Fractales Geométricos",
      patterns: {
        koch: {
          id: "koch",
          name: "Copo de Nieve de Koch & Encajes",
          isBase: true,
          description: "Descubierto por Helge von Koch (1904). Parte de un polígono inicial y reemplaza iterativamente el tercio central de cada lado por una estructura fractal. En cada paso el perímetro se multiplica por 4/3 hacia el infinito mientras el área permanece finita.",
          formula: "L_{n} = L_0 \\cdot (4/3)^n \\quad | \\quad \\text{Perímetro } \\infty, \\text{ Área finita } A = \\frac{8}{5}A_0",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 6,
          controls: [
            {
              id: "kochType",
              type: "select",
              label: "Morfología y geometría:",
              options: [
                { value: "classic", label: "1. Copo Clásico de Koch (Crecimiento exterior)" },
                { value: "cesaro", label: "2. Encaje / Concha de Cesàro (Crecimiento interior)" },
                { value: "nested", label: "3. Copo Multicapa Anidado (Mandala concéntrico)" },
                { value: "square", label: "4. Isla Cuadrática de Minkowski (Fractal 90°)" }
              ],
              default: "classic"
            },
            { id: "kochLayers", type: "range", label: "Capas concéntricas (Modo anidado):", min: 1, max: 5, step: 1, default: 3, unit: "" },
            {
              id: "kochStroke",
              type: "select",
              label: "Efecto de trazo:",
              options: [
                { value: "ribbon", label: "Efecto Cinta caligráfica (Grosor orgánico continuo)" },
                { value: "double_ribbon", label: "Banda doble sombreada (Lazo tridimensional)" },
                { value: "uniform", label: "Línea fina uniforme de precisión" }
              ],
              default: "ribbon"
            },
            {
              id: "kochStyle",
              type: "select",
              label: "Acabado gráfico:",
              options: [
                { value: "colors", label: "Vista en Colores Vivos (Generaciones cromáticas)" },
                { value: "gradient", label: "Degradado continuo a lo largo del contorno" },
                { value: "grayscale", label: "Escala de grises (Veladuras para cianotipia)" },
                { value: "outline", label: "Solo bordes / aristas (Cianotipia B/N)" }
              ],
              default: "colors"
            },
            {
              id: "kochPalette",
              type: "palette-picker",
              label: "Paleta cromática:",
              defaultPalette: "rainbow",
              defaultColors: ["#2563eb", "#10b981", "#f59e0b", "#ef4444"],
              options: [
                { value: "rainbow", label: "Arcoíris Matemático (Vivos: Azul, Verde, Ámbar, Rojo)" },
                { value: "ocean", label: "Cianotipia & Océano (Azul Prusia, Celeste, Cian, Cielo)" },
                { value: "warm", label: "Tierra & Botánica (Terracota, Ocre, Oliva, Granate)" },
                { value: "neon", label: "Neón Pop (Rosa Neón, Cian Eléctrico, Violeta, Lima)" },
                { value: "pastel", label: "Nórdico Pastel (Lavanda, Menta, Rosa, Vainilla)" },
                { value: "custom", label: "Personalizada (Elegir colores a tu gusto)" }
              ]
            }
          ]
        },
        sierpinski: {
          id: "sierpinski",
          name: "Triángulo y Curvas de Sierpinski",
          isBase: false,
          description: "Wacław Sierpiński (1915). Autosimilitud exacta con dimensión fractal \\(D = \\frac{\\ln 3}{\\ln 2} \\approx 1.585\\). Incluye la subdivisión fractal ternaria, la curva continua unilínea de flecha (Arrowhead), la alfombra de Sierpinski (Menger 2D) y el mandala hexagonal.",
          formula: "N_n = 3^n, \\quad D = \\frac{\\log 3}{\\log 2} \\approx 1.585 \\quad | \\quad \\text{Curva Flecha: Trazo continuo unilínea}",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 7,
          controls: [
            {
              id: "sierpinskiType",
              type: "select",
              label: "Morfología y geometría:",
              options: [
                { value: "triangle", label: "1. Triángulo Clásico (Subdivisión ternaria)" },
                { value: "arrowhead", label: "2. Curva Flecha Unilínea (Trazo continuo de cinta)" },
                { value: "carpet", label: "3. Alfombra de Sierpinski (Tapiz Menger 2D)" },
                { value: "mandala", label: "4. Hexa-Mandala Fractal (Flor de 6 triángulos)" }
              ],
              default: "triangle"
            },
            {
              id: "sierpinskiColorMode",
              type: "select",
              label: "Modo de distribución cromática:",
              options: [
                { value: "depth", label: "Por nivel de profundidad / Generación" },
                { value: "lobes", label: "Por ramas / Lóbulos espaciales" },
                { value: "unified", label: "Color uniforme / Monocromático" }
              ],
              default: "depth"
            },
            {
              id: "sierpinskiStroke",
              type: "select",
              label: "Efecto de trazo:",
              options: [
                { value: "ribbon", label: "Efecto Cinta caligráfica (Grosor variable)" },
                { value: "double_ribbon", label: "Banda doble sombreada (Lazo tridimensional)" },
                { value: "uniform", label: "Línea fina uniforme de precisión" }
              ],
              default: "ribbon"
            },
            {
              id: "sierpinskiStyle",
              type: "select",
              label: "Acabado gráfico:",
              options: [
                { value: "colors", label: "Vista en Colores Vivos" },
                { value: "gradient", label: "Degradado continuo" },
                { value: "grayscale", label: "Escala de grises (Veladuras para cianotipia)" },
                { value: "outline", label: "Solo bordes / alambre (Cianotipia B/N)" }
              ],
              default: "colors"
            },
            {
              id: "sierpinskiPalette",
              type: "palette-picker",
              label: "Paleta cromática:",
              defaultPalette: "rainbow",
              defaultColors: ["#2563eb", "#10b981", "#f59e0b", "#ef4444"],
              options: [
                { value: "rainbow", label: "Arcoíris Matemático (Vivos: Azul, Verde, Ámbar, Rojo)" },
                { value: "ocean", label: "Cianotipia & Océano (Azul Prusia, Celeste, Cian, Cielo)" },
                { value: "warm", label: "Tierra & Botánica (Terracota, Ocre, Oliva, Granate)" },
                { value: "neon", label: "Neón Pop (Rosa Neón, Cian Eléctrico, Violeta, Lima)" },
                { value: "pastel", label: "Nórdico Pastel (Lavanda, Menta, Rosa, Vainilla)" },
                { value: "custom", label: "Personalizada (Elegir colores a tu gusto)" }
              ]
            }
          ]
        },
        dragon: {
          id: "dragon",
          name: "Curva del Dragón & Mandalas de Pliegue",
          isBase: false,
          description: "Descubierta por John Heighway, Bruce Banks y William Harter (NASA, 1966). Surge al doblar repetidamente una tira de papel y abrir los pliegues en ángulo recto. ¡Dos o cuatro dragones se entrelazan a la perfección embaldosando el plano!",
          formula: "G_n = G_{n-1} + R + \\text{rev}(G_{n-1}) \\quad | \\quad \\text{Embaldosado Twindragon / Simetría rotacional}",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 13,
          controls: [
            {
              id: "dragonType",
              type: "select",
              label: "Morfología y geometría:",
              options: [
                { value: "heighway", label: "1. Dragón Clásico de Heighway (Curva individual)" },
                { value: "twin", label: "2. Dragones Gemelos Entrelazados (Twindragon bicolor)" },
                { value: "quad", label: "3. Flor / Mandala de 4 Dragones (Cuádruple rotación)" },
                { value: "terdragon", label: "4. Terdragón Tripartito (Pliegues a 120° / Davis-Knuth)" }
              ],
              default: "twin"
            },
            { id: "dragonAngle", type: "range", label: "Ángulo de pliegue / Despliegue orgánico:", min: 60, max: 120, step: 1, default: 90, unit: "°" },
            {
              id: "dragonStroke",
              type: "select",
              label: "Efecto de trazo:",
              options: [
                { value: "ribbon", label: "Efecto Cinta caligráfica (Grosor variable según vector tangente)" },
                { value: "double_ribbon", label: "Banda doble sombreada (Lazo tridimensional)" },
                { value: "uniform", label: "Línea fina uniforme de precisión" }
              ],
              default: "ribbon"
            },
            {
              id: "dragonStyle",
              type: "select",
              label: "Acabado gráfico:",
              options: [
                { value: "colors", label: "Vista en Colores Vivos (Dragones multicolor)" },
                { value: "gradient", label: "Degradado continuo a lo largo del pliegue" },
                { value: "grayscale", label: "Escala de grises (Veladuras para cianotipia)" },
                { value: "outline", label: "Solo bordes / aristas (Cianotipia B/N)" }
              ],
              default: "colors"
            },
            {
              id: "dragonPalette",
              type: "palette-picker",
              label: "Paleta cromática:",
              defaultPalette: "rainbow",
              defaultColors: ["#2563eb", "#10b981", "#f59e0b", "#ef4444"],
              options: [
                { value: "rainbow", label: "Arcoíris Matemático (Vivos: Azul, Verde, Ámbar, Rojo)" },
                { value: "ocean", label: "Cianotipia & Océano (Azul Prusia, Celeste, Cian, Cielo)" },
                { value: "warm", label: "Tierra & Botánica (Terracota, Ocre, Oliva, Granate)" },
                { value: "neon", label: "Neón Pop (Rosa Neón, Cian Eléctrico, Violeta, Lima)" },
                { value: "pastel", label: "Nórdico Pastel (Lavanda, Menta, Rosa, Vainilla)" },
                { value: "custom", label: "Personalizada (Elegir colores a tu gusto)" }
              ]
            }
          ]
        }
      }
    },

    branching: {
      name: "Patrones de Ramificación y Caos",
      patterns: {
        barnsley: {
          id: "barnsley",
          name: "Helecho de Barnsley (Base)",
          isBase: true,
          description: "Homenaje a Anna Atkins (1843), pionera de la cianotipia botánica. Se genera mediante el 'Juego del Caos' (Michael Barnsley, 1988) aplicando 4 transformaciones afines estocásticas que modelan el tallo, los foliolos y las frondas laterales.",
          formula: "w_i(x, y) = \\begin{pmatrix} a_i & b_i \\\\ c_i & d_i \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} + \\begin{pmatrix} e_i \\\\ f_i \\end{pmatrix} \\quad [p_1=0.01, \\, p_2=0.85, \\, p_3=0.07, \\, p_4=0.07]",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 8,
          controls: [
            {
              id: "fernType",
              type: "select",
              label: "Variedad botánica:",
              options: [
                { value: "classic", label: "1. Helecho Común (Black Spleenwort)" },
                { value: "culcita", label: "2. Helecho de Culcita (Fragas do Eume)" },
                { value: "mutant", label: "3. Helecho Leptosporangiado (Esbelto)" },
                { value: "cycloid", label: "4. Helecho Cíclico en Espiral" }
              ],
              default: "classic"
            },
            {
              id: "fernStyle",
              type: "select",
              label: "Estilo y acabado botánico:",
              options: [
                { value: "colors", label: "1. Paleta Botánica (Tallo, Fronda y Foliolos)" },
                { value: "gradient", label: "2. Degradado Vertical Suelo-Cielo" },
                { value: "density", label: "3. Acuarela por Densidad (Veladura Cianotipia)" },
                { value: "silhouette", label: "4. Silueta Botánica Pura (Anna Atkins)" }
              ],
              default: "colors"
            },
            {
              id: "fernParticle",
              type: "select",
              label: "Textura de las esporas / trazo:",
              options: [
                { value: "soft_dots", label: "Puntos suaves de acuarela" },
                { value: "needles", label: "Micro-agujas botánicas texturizadas" },
                { value: "fine_spores", label: "Esporas microscópicas finas" }
              ],
              default: "soft_dots"
            },
            {
              id: "fernPalette",
              type: "palette-picker",
              label: "Paleta Cromática Botánica:",
              options: [
                { value: "warm", label: "Otoño & Bosque (Tierra, Ocre, Oliva, Granate)" },
                { value: "ocean", label: "Cianotipia & Algas (Azul Prusia, Celeste, Aguamarina)" },
                { value: "rainbow", label: "Arcoíris Botánico Vivo" },
                { value: "neon", label: "Neón Clorofila (Verde Eléctrico, Lima, Rosa)" },
                { value: "pastel", label: "Nórdico Floral (Lavanda, Menta, Rosa)" }
              ],
              defaultPalette: "warm",
              defaultColors: HAT_PALETTES.warm.colors
            }
          ]
        },
        tree: {
          id: "tree",
          name: "Árbol Fractal & Ramificación Viva",
          isBase: false,
          description: "Estructura arbórea viva basada en la ley alométrica de Da Vinci ($d_{\\text{tronco}}^2 \\approx \\sum d_{\\text{ramas}}^2$). Un tronco leñoso se bifurca sucesivamente reduciendo su longitud y grosor, vistiendo sus brotes terminales con follaje y floraciones primaverales.",
          formula: "N_n = 2^n \\text{ ramas} \\quad | \\quad L_n = L_0 \\cdot r^n \\quad | \\quad w_n = w_0 \\cdot (0.75)^n",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 10,
          controls: [
            {
              id: "treeType",
              type: "select",
              label: "Morfología del árbol:",
              options: [
                { value: "organic", label: "1. Árbol Orgánico Vivo (Curvatura y Brisa)" },
                { value: "symmetric", label: "2. Árbol Fractal Clásico (Simétrico)" },
                { value: "canopy", label: "3. Árbol Frondoso con Copa Trifurcada" },
                { value: "weeping", label: "4. Sauce Llorón Fractal (Ramas Péndulas)" }
              ],
              default: "organic"
            },
            {
              id: "treeFoliage",
              type: "select",
              label: "Follaje y floración apical:",
              options: [
                { value: "leaves", label: "1. Hojas lanceoladas translúcidas" },
                { value: "blossom", label: "2. Floración de cerezo (Sakura / Yemas)" },
                { value: "berries", label: "3. Bayas silvestres / Frutos rojos" },
                { value: "none", label: "4. Sin follaje (Estructura leñosa de invierno)" }
              ],
              default: "leaves"
            },
            {
              id: "treeAngle",
              type: "range",
              label: "Ángulo de bifurcación:",
              min: 15,
              max: 60,
              step: 1,
              default: 28,
              unit: "°"
            },
            {
              id: "treeRatio",
              type: "range",
              label: "Razón de longitud:",
              min: 0.55,
              max: 0.85,
              step: 0.01,
              default: 0.72,
              unit: ""
            },
            {
              id: "treeStroke",
              type: "select",
              label: "Efecto de tallo / tronco:",
              options: [
                { value: "tapered", label: "Grosor cónico natural (Tronco a ramitas)" },
                { value: "ribbon", label: "Trazo de cinta caligráfica" },
                { value: "uniform", label: "Trazo uniforme geométrico" }
              ],
              default: "tapered"
            },
            {
              id: "treeStyle",
              type: "select",
              label: "Estilo y acabado cromático:",
              options: [
                { value: "colors", label: "1. Paleta Cromática por Generación" },
                { value: "gradient", label: "2. Degradado Vertical Suelo-Cielo" },
                { value: "grayscale", label: "3. Escala de grises (Veladuras para cianotipia)" },
                { value: "outline", label: "4. Solo Contornos / Silueta nítida" }
              ],
              default: "colors"
            },
            {
              id: "treePalette",
              type: "palette-picker",
              label: "Paleta Cromática del Árbol:",
              options: [
                { value: "warm", label: "Bosque & Roble (Corteza, Ocre, Oliva, Rubí)" },
                { value: "ocean", label: "Cianotipia & Niebla (Azul Prusia, Aguamarina)" },
                { value: "rainbow", label: "Arcoíris Botánico Vivo" },
                { value: "pastel", label: "Cerezo en Flor / Sakura Pastel" },
                { value: "neon", label: "Neón Futurista" }
              ],
              defaultPalette: "warm",
              defaultColors: HAT_PALETTES.warm.colors
            }
          ]
        },
        lsystem: {
          id: "lsystem",
          name: "Planta L-System (Lindenmayer & Atkins)",
          isBase: false,
          description: "Gramática formal de desarrollo biológico propuesta por Aristid Lindenmayer (1968). Modela el crecimiento celular y la morfogénesis vegetal sustituyendo cadenas de caracteres que guían el trazado botánico, con brotes de hojas en cada ramificación.",
          formula: "\\text{Axioma: } X \\quad | \\quad \\text{Regla: } X \\to F+[[X]-X]-F[-FX]+X, \\; F \\to FF",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 6,
          controls: [
            {
              id: "lsystemType",
              type: "select",
              label: "Especie botánica formal:",
              options: [
                { value: "plant", label: "1. Planta Botánica Clásica (Lindenmayer)" },
                { value: "bush", label: "2. Arbusto Fractal Denso" },
                { value: "weed", label: "3. Hierba Espigada / Helecho Acuático" },
                { value: "flower", label: "4. Tallo con Inflorescencia Lateral" },
                { value: "algae", label: "5. Alga Marina Filamentosa (Anna Atkins)" }
              ],
              default: "plant"
            },
            {
              id: "lsystemFoliage",
              type: "select",
              label: "Follaje y yemas en nudos:",
              options: [
                { value: "leaves", label: "1. Hojas botánicas en nudos y ápices" },
                { value: "dots", label: "2. Yemas florales translúcidas" },
                { value: "none", label: "3. Sin follaje (Estructura de alambre)" }
              ],
              default: "leaves"
            },
            {
              id: "lsystemStroke",
              type: "select",
              label: "Efecto de trazo y tallo:",
              options: [
                { value: "tapered", label: "Adelgazamiento progresivo por nivel" },
                { value: "ribbon", label: "Trazo caligráfico de cinta" },
                { value: "uniform", label: "Trazo uniforme de alambre" }
              ],
              default: "tapered"
            },
            {
              id: "lsystemStyle",
              type: "select",
              label: "Estilo y acabado cromático:",
              options: [
                { value: "colors", label: "1. Paleta Cromática por Nivel" },
                { value: "gradient", label: "2. Degradado Continuo Raíz-Ápice" },
                { value: "grayscale", label: "3. Escala de grises (Veladuras para cianotipia)" },
                { value: "outline", label: "4. Solo Contornos nítidos" }
              ],
              default: "colors"
            },
            {
              id: "lsystemPalette",
              type: "palette-picker",
              label: "Paleta Botánica L-System:",
              options: [
                { value: "ocean", label: "Cianotipia & Algas (Azul Prusia, Celeste, Aguamarina)" },
                { value: "warm", label: "Botánica Terrosa (Oliva, Ocre, Granate)" },
                { value: "rainbow", label: "Arcoíris Botánico Vivo" },
                { value: "neon", label: "Neón Clorofila" },
                { value: "pastel", label: "Pastel Botánico" }
              ],
              defaultPalette: "ocean",
              defaultColors: HAT_PALETTES.ocean.colors
            }
          ]
        }
      }
    },

    automata: {
      name: "Autómatas Celulares & Vida Artificial",
      patterns: {
        wolfram: {
          id: "wolfram",
          name: "Autómata 1D de Wolfram (Vida Artificial)",
          isBase: true,
          description: "Morfogénesis y vida artificial celular (Stephen Wolfram, 1983). Cada célula evoluciona según el estado de sus 3 vecinas superiores. La Regla 30 reproduce el patrón biomimético del caracol marino Conus textile; la Regla 90 genera el fractal de Sierpinski; la Regla 110 es Turing-completa.",
          formula: "C_{t+1}(i) = f(C_t(i-1), C_t(i), C_t(i+1)) \\quad [0 \\dots 255 \\text{ reglas posibles}]",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 10,
          controls: [
            {
              id: "wolframRule",
              type: "select",
              label: "Regla de evolución celular:",
              options: [
                { value: "30", label: "1. Regla 30 (Caracol Marino Conus textile / Caos)" },
                { value: "90", label: "2. Regla 90 (Fractal de Sierpinski / XOR)" },
                { value: "110", label: "3. Regla 110 (Vida Artificial / Turing Universal)" },
                { value: "182", label: "4. Regla 182 (Cristalización Coralina & Laberinto)" },
                { value: "150", label: "5. Regla 150 (Encaje Textil Anidado / Triple XOR)" },
                { value: "22", label: "6. Regla 22 (Pigmentación Epidérmica / Bio-mallas)" },
                { value: "73", label: "7. Regla 73 (Paredes Celulares & Membranas)" },
                { value: "105", label: "8. Regla 105 (Escamas Fractales Inversas)" }
              ],
              default: "30"
            },
            {
              id: "wolframCellShape",
              type: "select",
              label: "Geometría de la célula viva:",
              options: [
                { value: "conus", label: "1. Concha Marina de Nácar (Células Triangulares)" },
                { value: "hex", label: "2. Colmena Biomimética (Células Hexagonales)" },
                { value: "dots", label: "3. Gotas Celulares / Acuarela Translúcida" },
                { value: "woven", label: "4. Trama Textil / Telar Jacquard" },
                { value: "square", label: "5. Malla Clásica de Píxeles Cuadráticos" }
              ],
              default: "conus"
            },
            {
              id: "wolframInit",
              type: "select",
              label: "Condición Inicial (Génesis):",
              options: [
                { value: "single", label: "1. Semilla Única Central (Génesis)" },
                { value: "triple", label: "2. Trifurcación (3 Células Semilla)" },
                { value: "random", label: "3. Sopa Primordial (Aleatoria)" },
                { value: "sparse", label: "4. Colonias Espaciadas (Constelación)" }
              ],
              default: "single"
            },
            {
              id: "wolframStyle",
              type: "select",
              label: "Estilo y acabado cromático:",
              options: [
                { value: "colors", label: "1. Paleta Cromática por Tiempo / Edad Celular" },
                { value: "gradient", label: "2. Degradado Temporal Raíz-Frontera" },
                { value: "grayscale", label: "3. Escala de grises (Veladura temporal para cianotipia)" },
                { value: "outline", label: "4. Solo Membranas Celulares (Celosía de alambre)" },
                { value: "solid", label: "5. Silueta de Alto Contraste B/N puro" }
              ],
              default: "colors"
            },
            {
              id: "wolframPalette",
              type: "palette-picker",
              label: "Paleta Celular de Vida Artificial:",
              options: [
                { value: "warm", label: "Concha & Coral (Terracota, Ocre, Oliva, Granate)" },
                { value: "ocean", label: "Cianotipia & Océano Profundo (Azul Prusia, Celeste, Cian)" },
                { value: "rainbow", label: "Arcoíris Matemático Vivo" },
                { value: "neon", label: "Neón Bioluminiscente (Células Eléctricas)" },
                { value: "pastel", label: "Pastel Orgánico Suave" }
              ],
              defaultPalette: "warm",
              defaultColors: HAT_PALETTES.warm.colors
            }
          ]
        }
      }
    },

    cymatics: {
      name: "Cimática y Música (Patrones del Sonido)",
      patterns: {
        cymatic_notes: {
          id: "cymatic_notes",
          name: "Notas Musicales y Acordes (CymaScope en Agua)",
          isBase: true,
          description: "Representación visual de las notas musicales y acordes mediante cimática de agua en un CymaScope. Al vibrar una fina película de agua a la frecuencia exacta de cada nota del piano, surgen ondas estacionarias de Faraday y cáusticas circulares con simetrías matemáticas únicas (bilateral en La, hexagonal en Mi/Fa/Si, octogonal en Do/Re, decagonal en Sol y concéntrica en Re#).",
          formula: "r(\\theta) = R_0 \\cdot \\left[ 1 + A \\cdot \\text{sgn}(\\cos(m\\theta)) |\\cos(m\\theta)|^p \\right], \\quad m \\in \\{0, 2, 6, 8, 10, 12\\}",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 10,
          controls: [
            {
              id: "noteMode",
              type: "select",
              label: "Modo de afinación:",
              options: [
                { value: "single", label: "Nota individual (Monofónica)" },
                { value: "chord", label: "Acorde armónico (Polifónico)" }
              ],
              default: "single"
            },
            {
              id: "noteSelect",
              type: "select",
              label: "Nota musical (Español):",
              options: [
                { value: "do", label: "Do (8 pétalos con pupila central)" },
                { value: "do_s", label: "Do# (Rosetón octogonal denso)" },
                { value: "re", label: "Re (Estrella de 8 puntas radiante)" },
                { value: "re_s", label: "Re# (Anillos concéntricos puros)" },
                { value: "mi", label: "Mi (Estrella cristalina de 6 vértices)" },
                { value: "fa", label: "Fa (Hexágono con tríadas de agua)" },
                { value: "fa_s", label: "Fa# (Corona de 12 pétalos finos)" },
                { value: "sol", label: "Sol (Rosetón denso de 10 lóbulos)" },
                { value: "sol_s", label: "Sol# (Margarita sónica de 10 pétalos)" },
                { value: "la", label: "La (Simetría bilateral - 2 lóbulos)" },
                { value: "la_s", label: "La# (Corona radiante de 10 aspas)" },
                { value: "si", label: "Si (Flor hexagonal de 6 pétalos)" }
              ],
              default: "do"
            },
            {
              id: "chordSelect",
              type: "select",
              label: "Acorde polifónico:",
              options: [
                { value: "do_mayor", label: "Do Mayor (Do - Mi - Sol)" },
                { value: "la_menor", label: "La Menor (La - Do - Mi)" },
                { value: "sol_septima", label: "Sol 7ª (Sol - Si - Re - Fa)" },
                { value: "fa_mayor", label: "Fa Mayor (Fa - La - Do)" },
                { value: "quinta_do_sol", label: "Quinta Justa (Do - Sol)" },
                { value: "octava_do", label: "Octava Completa (Do - Do)" }
              ],
              default: "do_mayor"
            },
            { id: "cymaticOctave", type: "range", label: "Octava acústica:", min: 1, max: 4, step: 1, default: 2, unit: "ª" },
            { id: "cymaticDetail", type: "range", label: "Densidad de crestas capilares:", min: 5, max: 25, step: 1, default: 12, unit: " crestas" },
            {
              id: "cymaticStyle",
              type: "select",
              label: "Estilo visual:",
              options: [
                { value: "cymaprussian", label: "CymaScope Azul de Prusia (Relieve y claroscuro de agua)" },
                { value: "colors", label: "Sinestesia musical (Claroscuro de color por nota)" },
                { value: "psychedelic", label: "Psicodelia armónica (Mapeo espectral e interferencia)" },
                { value: "caustics", label: "Cáusticas luminosas de difracción" },
                { value: "vector", label: "Líneas de contorno limpias (Negativo puro)" }
              ],
              default: "cymaprussian"
            },
            {
              id: "cymaticAudioEnable",
              type: "checkbox",
              label: "🔊 Reproducir tono o acorde con la animación",
              default: true
            }
          ]
        },
        chladni: {
          id: "chladni",
          name: "Placa de Chladni (Ondas Estacionarias 2D)",
          isBase: false,
          description: "Figuras acústicas descubiertas por Ernst Chladni (1787). Al frotar una placa con un arco de violín, las ondas mecánicas interfieren formando nodos inmóviles donde se acumula la arena, dibujando complejas geometrías simétricas según los armónicos n y m.",
          formula: "w(x, y) = a \\cos\\left(\\frac{n \\pi x}{L}\\right) \\cos\\left(\\frac{m \\pi y}{L}\\right) - b \\cos\\left(\\frac{m \\pi x}{L}\\right) \\cos\\left(\\frac{n \\pi y}{L}\\right) = 0",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 10,
          controls: [
            {
              id: "chladniPreset",
              type: "select",
              label: "Preset acústico / Sonido:",
              options: [
                { value: "free", label: "Ajuste libre personalizado" },
                { value: "violin", label: "1. Cuerda de Violín (n=3, m=5)" },
                { value: "cross", label: "2. Cruz Armónica Fundamental (n=1, m=2)" },
                { value: "diamond", label: "3. Rombo Clásico de Chladni (n=2, m=3)" },
                { value: "hyperbolic", label: "4. Encaje Hiperbólico (n=4, m=6)" },
                { value: "gothic", label: "5. Rosetón Gótico de Alta Frecuencia (n=5, m=7)" },
                { value: "bell", label: "6. Campana Catedralicia (n=6, m=8)" }
              ],
              default: "violin"
            },
            { id: "chladniN", type: "range", label: "Modo armónico horizontal (n):", min: 1, max: 10, step: 1, default: 3, unit: "" },
            { id: "chladniM", type: "range", label: "Modo armónico vertical (m):", min: 1, max: 10, step: 1, default: 5, unit: "" },
            { id: "chladniCoupling", type: "range", label: "Factor de acoplamiento (a/b):", min: 0.1, max: 2.0, step: 0.05, default: 1.0, unit: "" },
            {
              id: "chladniStyle",
              type: "select",
              label: "Acabado gráfico acústico:",
              options: [
                { value: "sand", label: "1. Arena Chladni (Partículas estocásticas)" },
                { value: "vector", label: "2. Líneas nodales vectoriales nítidas (Bézier)" },
                { value: "waves", label: "3. Campo de ondas continuas (Veladuras Zinc)" },
                { value: "colors", label: "4. Vista en Colores Vivos (Energía multicolor)" },
                { value: "grayscale", label: "5. Escala de grises (Veladuras para cianotipia)" },
                { value: "outline", label: "6. Solo bordes / aristas B/N" }
              ],
              default: "sand"
            },
            {
              id: "chladniPalette",
              type: "palette-picker",
              label: "Paleta cromática acústica:",
              defaultPalette: "ocean",
              defaultColors: ["#0d3153", "#0284c7", "#06b6d4", "#38bdf8"],
              options: [
                { value: "ocean", label: "Cianotipia & Océano (Azul Prusia, Celeste, Cian, Cielo)" },
                { value: "rainbow", label: "Arcoíris Matemático (Vivos: Azul, Verde, Ámbar, Rojo)" },
                { value: "warm", label: "Tierra & Botánica (Terracota, Ocre, Oliva, Granate)" },
                { value: "neon", label: "Neón Pop (Rosa Neón, Cian Eléctrico, Violeta, Lima)" },
                { value: "pastel", label: "Nórdico Pastel (Lavanda, Menta, Rosa, Vainilla)" },
                { value: "custom", label: "Personalizada (Elegir colores a tu gusto)" }
              ]
            },
            {
              id: "cymaticAudioEnable",
              type: "checkbox",
              label: "🔊 Sonido de la placa metálica con la animación",
              default: true
            }
          ]
        },
        bessel: {
          id: "bessel",
          name: "Resonancia Circular & Cuenco Tibetano",
          isBase: false,
          description: "Ondas estacionarias polares en placas circulares, cuencos tibetanos y parches de tambor. Se rigen por la ecuación de onda en coordenadas polares mediante funciones de Bessel J_m. Los nodos forman fascinantes mandalas acústicos compuestos por círculos concéntricos y radios diagonales.",
          formula: "w(r, \\theta) = J_m\\left(k_{m,n} \\frac{r}{R}\\right) \\cos(m \\theta + \\phi) = 0",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 10,
          controls: [
            {
              id: "besselPreset",
              type: "select",
              label: "Preset resonador / Membrana:",
              options: [
                { value: "free", label: "Ajuste libre personalizado" },
                { value: "tibetan", label: "1. Cuenco Tibetano Meditativo (m=4, n=2)" },
                { value: "drum", label: "2. Timbal de Orquesta (m=1, n=3)" },
                { value: "water_drop", label: "3. Gota de Faraday en Agua (m=6, n=3)" },
                { value: "mandala", label: "4. Mandala Sónico Solar (m=8, n=4)" },
                { value: "crystal", label: "5. Copa de Cristal Frotada (m=5, n=1)" }
              ],
              default: "tibetan"
            },
            { id: "besselM", type: "range", label: "Diámetros nodales / Rayos (m):", min: 0, max: 12, step: 1, default: 4, unit: "" },
            { id: "besselN", type: "range", label: "Círculos concéntricos nodales (n):", min: 1, max: 8, step: 1, default: 2, unit: "" },
            { id: "besselRim", type: "range", label: "Ondulación perimetral (Faraday):", min: 0, max: 100, step: 5, default: 25, unit: " %" },
            {
              id: "besselStyle",
              type: "select",
              label: "Acabado gráfico acústico:",
              options: [
                { value: "vector", label: "1. Mandalas vectoriales limpios (Bézier)" },
                { value: "sand", label: "2. Arena Chladni circular (Partículas)" },
                { value: "waves", label: "3. Campo de ondas concéntricas (Veladuras Zinc)" },
                { value: "colors", label: "4. Vista en Colores Vivos (Mosaico acústico)" },
                { value: "grayscale", label: "5. Escala de grises (Veladuras para cianotipia)" },
                { value: "outline", label: "6. Solo bordes / aristas B/N" }
              ],
              default: "vector"
            },
            {
              id: "besselPalette",
              type: "palette-picker",
              label: "Paleta cromática acústica:",
              defaultPalette: "ocean",
              defaultColors: ["#0d3153", "#0284c7", "#06b6d4", "#38bdf8"],
              options: [
                { value: "ocean", label: "Cianotipia & Océano (Azul Prusia, Celeste, Cian, Cielo)" },
                { value: "rainbow", label: "Arcoíris Matemático (Vivos: Azul, Verde, Ámbar, Rojo)" },
                { value: "warm", label: "Tierra & Botánica (Terracota, Ocre, Oliva, Granate)" },
                { value: "neon", label: "Neón Pop (Rosa Neón, Cian Eléctrico, Violeta, Lima)" },
                { value: "pastel", label: "Nórdico Pastel (Lavanda, Menta, Rosa, Vainilla)" },
                { value: "custom", label: "Personalizada (Elegir colores a tu gusto)" }
              ]
            },
            {
              id: "cymaticAudioEnable",
              type: "checkbox",
              label: "🔊 Sonido del cuenco tibetano con la animación",
              default: true
            }
          ]
        },
        harmonograph: {
          id: "harmonograph",
          name: "Armonógrafo Musical (Intervalos de Pitágoras)",
          isBase: false,
          description: "Aparato mecánico del siglo XIX que traduce la armonía y los intervalos musicales en arte visual mediante péndulos acoplados con amortiguamiento. Al afinar los péndulos en razones de números enteros simples (3:2, 2:1, 4:3, 5:4) se dibujan curvas envolventes de infinita delicadeza.",
          formula: "x(t) = \\sum_{i=1}^2 A_i \\sin(2\\pi f_i t + p_i) e^{-d t}, \\quad y(t) = \\sum_{j=3}^4 A_j \\sin(2\\pi f_j t + p_j) e^{-d t}",
          minStep: 0,
          defaultStep: 0,
          maxSteps: 10,
          controls: [
            {
              id: "harmoInterval",
              type: "select",
              label: "Intervalo musical / Afinación:",
              options: [
                { value: "fifth", label: "1. Quinta Justa Do-Sol (3:2) — Pitágoras" },
                { value: "octave", label: "2. Octava Do-Do (2:1) — Doble frecuencia" },
                { value: "fourth", label: "3. Cuarta Justa Do-Fa (4:3)" },
                { value: "major_third", label: "4. Tercera Mayor Do-Mi (5:4)" },
                { value: "major_chord", label: "5. Acorde Mayor Triada Do-Mi-Sol (4:5:6)" },
                { value: "unison", label: "6. Unísono / Desfase elíptico (1:1)" },
                { value: "pythagorean_scale", label: "7. Escala Pentatónica Compleja (9:8)" }
              ],
              default: "fifth"
            },
            { id: "harmoDamping", type: "range", label: "Amortiguamiento del péndulo:", min: 0, max: 30, step: 1, default: 12, unit: " %" },
            { id: "harmoPhase", type: "range", label: "Desfase inicial entre campanas:", min: 0, max: 180, step: 5, default: 45, unit: "°" },
            {
              id: "harmoStroke",
              type: "select",
              label: "Efecto de trazo caligráfico:",
              options: [
                { value: "ribbon", label: "Efecto Cinta caligráfica (Grosor variable según vector tangente)" },
                { value: "uniform", label: "Línea fina uniforme de precisión" }
              ],
              default: "ribbon"
            },
            {
              id: "harmoStyle",
              type: "select",
              label: "Acabado gráfico:",
              options: [
                { value: "colors", label: "1. Vista en Colores Vivos (Plumas armónicas)" },
                { value: "gradient", label: "2. Degradado continuo a lo largo del tiempo" },
                { value: "grayscale", label: "3. Escala de grises (Veladuras para cianotipia)" },
                { value: "outline", label: "4. Solo bordes / aristas B/N" }
              ],
              default: "colors"
            },
            {
              id: "harmoPalette",
              type: "palette-picker",
              label: "Paleta cromática armónica:",
              defaultPalette: "ocean",
              defaultColors: ["#0d3153", "#0284c7", "#06b6d4", "#38bdf8"],
              options: [
                { value: "ocean", label: "Cianotipia & Océano (Azul Prusia, Celeste, Cian, Cielo)" },
                { value: "rainbow", label: "Arcoíris Matemático (Vivos: Azul, Verde, Ámbar, Rojo)" },
                { value: "warm", label: "Tierra & Botánica (Terracota, Ocre, Oliva, Granate)" },
                { value: "neon", label: "Neón Pop (Rosa Neón, Cian Eléctrico, Violeta, Lima)" },
                { value: "pastel", label: "Nórdico Pastel (Lavanda, Menta, Rosa, Vainilla)" },
                { value: "custom", label: "Personalizada (Elegir colores a tu gusto)" }
              ]
            },
            {
              id: "cymaticAudioEnable",
              type: "checkbox",
              label: "🔊 Sonido del intervalo musical con la animación",
              default: true
            }
          ]
        }
      }
    }
  };

  // ==========================================================================
  // 2. ESTADO DE LA APLICACIÓN
  // ==========================================================================
  const state = {
    currentCategory: "tessellation",
    currentPatternId: "regular",
    currentStep: 4,
    strokeWidth: 3,
    scale: 1.0,
    offsetX: 0, // Desplazamiento X en coordenadas de canvas
    offsetY: 0, // Desplazamiento Y en coordenadas de canvas
    rotation: 0,// Giro del plano en grados (-180° a 180°)
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    invert: false,
    viewMode: "negative", // "negative" (B/N) | "cyanotype" (Azul Prusia)
    showSheetMeta: false, // false por defecto: lámina limpia sin encabezado ni pie de página
    repeatMode: "none",   // "none" | "frieze_h" | "frieze_v" | "grid" | "radial"
    repeatCount: 3,
    repeatSpacingX: 100,  // Separación horizontal (%)
    repeatSpacingY: 100,  // Separación vertical (%)
    repeatAlternate: true,// Invertir filas/figuras alternas
    repeatStagger: false, // Entrelazar al tresbolillo
    isAnimating: false,
    animInterval: null,
    patternParams: {}
  };

  // ==========================================================================
  // 3. ELEMENTOS DOM
  // ==========================================================================
  const dom = {
    catTabs: document.querySelectorAll(".cat-tab"),
    patternSelect: document.getElementById("patternSelect"),
    mathDescription: document.getElementById("mathDescription"),
    mathFormula: document.getElementById("mathFormula"),
    dynamicControls: document.getElementById("dynamicControls"),
    strokeWidth: document.getElementById("strokeWidth"),
    strokeWidthVal: document.getElementById("strokeWidthVal"),
    patternScale: document.getElementById("patternScale"),
    patternScaleVal: document.getElementById("patternScaleVal"),
    patternRotation: document.getElementById("patternRotation"),
    patternRotationVal: document.getElementById("patternRotationVal"),
    btnRotateMinus45: document.getElementById("btnRotateMinus45"),
    btnRotateReset: document.getElementById("btnRotateReset"),
    btnRotatePlus45: document.getElementById("btnRotatePlus45"),
    btnRotate90: document.getElementById("btnRotate90"),
    btnResetPos: document.getElementById("btnResetPos"),
    repeatMode: document.getElementById("repeatMode"),
    repeatLockedNotice: document.getElementById("repeatLockedNotice"),
    compositionSection: document.getElementById("compositionSection"),
    repeatExtraControls: document.getElementById("repeatExtraControls"),
    repeatCount: document.getElementById("repeatCount"),
    repeatCountRow: document.getElementById("repeatCountRow"),
    repeatCountLabel: document.getElementById("repeatCountLabel"),
    repeatCountVal: document.getElementById("repeatCountVal"),
    repeatSpacingX: document.getElementById("repeatSpacingX"),
    repeatSpacingXRow: document.getElementById("repeatSpacingXRow"),
    repeatSpacingXLabel: document.getElementById("repeatSpacingXLabel"),
    repeatSpacingXVal: document.getElementById("repeatSpacingXVal"),
    repeatSpacingY: document.getElementById("repeatSpacingY"),
    repeatSpacingYRow: document.getElementById("repeatSpacingYRow"),
    repeatSpacingYLabel: document.getElementById("repeatSpacingYLabel"),
    repeatSpacingYVal: document.getElementById("repeatSpacingYVal"),
    repeatAlternate: document.getElementById("repeatAlternate"),
    repeatAlternateRow: document.getElementById("repeatAlternateRow"),
    repeatStagger: document.getElementById("repeatStagger"),
    repeatStaggerRow: document.getElementById("repeatStaggerRow"),
    invertNegative: document.getElementById("invertNegative"),
    studentName: document.getElementById("studentName"),
    studentGroup: document.getElementById("studentGroup"),
    showSheetMeta: document.getElementById("showSheetMeta"),
    printModal: document.getElementById("printModal"),
    optPrintClean: document.getElementById("optPrintClean"),
    optPrintMeta: document.getElementById("optPrintMeta"),
    lblOptClean: document.getElementById("lblOptClean"),
    lblOptMeta: document.getElementById("lblOptMeta"),
    chkRememberPrintPref: document.getElementById("chkRememberPrintPref"),
    btnPrintModalCancel: document.getElementById("btnPrintModalCancel"),
    btnPrintModalConfirm: document.getElementById("btnPrintModalConfirm"),
    btnPrintModalClose: document.getElementById("btnPrintModalClose"),
    btnViewNegative: document.getElementById("btnViewNegative"),
    btnViewPrussian: document.getElementById("btnViewPrussian"),
    btnDownload: document.getElementById("btnDownload"),
    btnPrint: document.getElementById("btnPrint"),
    stepSlider: document.getElementById("stepSlider"),
    stepCounter: document.getElementById("stepCounter"),
    btnStepPrev: document.getElementById("btnStepPrev"),
    btnStepNext: document.getElementById("btnStepNext"),
    btnStepAnimate: document.getElementById("btnStepAnimate"),
    sheetA4: document.getElementById("sheetA4"),
    sheetPatternTitle: document.getElementById("sheetPatternTitle"),
    sheetAuthorTag: document.getElementById("sheetAuthorTag"),
    sheetGroupTag: document.getElementById("sheetGroupTag"),
    canvas: document.getElementById("mathCanvas"),
    ctx: document.getElementById("mathCanvas").getContext("2d")
  };

  // ==========================================================================
  // 4. INICIALIZACIÓN Y GESTIÓN DE EVENTOS
  // ==========================================================================
  function init() {
    setupCategoryTabs();
    setupEventListeners();
    updateSheetMetaVisibility();
    updateCategory(state.currentCategory);
  }

  function setupCategoryTabs() {
    dom.catTabs.forEach(tab => {
      tab.addEventListener("click", () => {
        const cat = tab.dataset.category;
        if (cat === state.currentCategory) return;
        
        dom.catTabs.forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        updateCategory(cat);
      });
    });
  }

  function updateCategory(catKey) {
    state.currentCategory = catKey;
    updateRepeatAvailability();
    const catData = PATTERN_CATALOG[catKey];
    
    // Rellenar selector de patrones
    dom.patternSelect.innerHTML = "";
    let basePatternId = null;

    Object.values(catData.patterns).forEach(p => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name;
      if (p.isBase) {
        basePatternId = p.id;
        opt.selected = true;
      }
      dom.patternSelect.appendChild(opt);
    });

    selectPattern(basePatternId || Object.keys(catData.patterns)[0]);
  }

  function resetPatternView(pattern) {
    // 1. Reiniciar paso al valor por defecto (paso 0 o 1 según figura)
    const minStep = (pattern.minStep !== undefined) ? pattern.minStep : 1;
    const defaultStep = (pattern.defaultStep !== undefined) ? pattern.defaultStep : minStep;
    if (dom.stepSlider) {
      dom.stepSlider.min = minStep;
      dom.stepSlider.max = pattern.maxSteps;
      state.currentStep = defaultStep;
      dom.stepSlider.value = state.currentStep;
    } else {
      state.currentStep = defaultStep;
    }
    updateStepLabel();

    // 2. Reiniciar zoom / escala al 100%
    state.scale = 1.0;
    if (dom.patternScale) {
      dom.patternScale.value = 1.0;
    }
    if (dom.patternScaleVal) {
      dom.patternScaleVal.textContent = "100%";
    }

    // 3. Reiniciar encuadre y posición al centro exacto
    state.offsetX = 0;
    state.offsetY = 0;

    // 4. Reiniciar giro del plano a 0°
    state.rotation = 0;
    updateRotationUI();

    // 5. Reiniciar composición / repetición a "none"
    state.repeatMode = "none";
    if (dom.repeatMode) {
      dom.repeatMode.value = "none";
    }
    updateRepeatAvailability();

    // 6. Detener animación si estaba en curso
    if (state.isAnimating && state.animInterval) {
      clearInterval(state.animInterval);
      state.isAnimating = false;
      state.animInterval = null;
      if (dom.btnStepAnimate) {
        dom.btnStepAnimate.textContent = "▶️ Animar";
        dom.btnStepAnimate.classList.remove("active");
      }
    }
  }

  function selectPattern(patternId) {
    stopCymaticAudio(0.1);
    state.currentPatternId = patternId;
    const pattern = PATTERN_CATALOG[state.currentCategory].patterns[patternId];

    // Actualizar metadatos didácticos
    dom.sheetPatternTitle.textContent = pattern.name.replace(" (Base)", "");
    dom.mathDescription.textContent = pattern.description;
    dom.mathFormula.textContent = pattern.formula;

    // Reiniciar vista, paso 1, zoom, posición y parámetros
    resetPatternView(pattern);

    // Crear controles dinámicos específicos
    buildDynamicControls(pattern);

    // Redibujar
    render();
  }

  function getActivePalette(paletteParamId) {
    const colorsParamId = paletteParamId + "Colors";
    if (state.patternParams[colorsParamId] && state.patternParams[colorsParamId].length >= 4) {
      return state.patternParams[colorsParamId];
    }
    const palKey = state.patternParams[paletteParamId] || "rainbow";
    if (HAT_PALETTES[palKey]) {
      return HAT_PALETTES[palKey].colors;
    }
    return HAT_PALETTES.rainbow.colors;
  }

  function buildDynamicControls(pattern) {
    dom.dynamicControls.innerHTML = "";
    state.patternParams = {};

    if (!pattern.controls || pattern.controls.length === 0) {
      dom.dynamicControls.innerHTML = '<p style="font-size:0.8rem; color:var(--text-muted); font-style:italic;">Utiliza el control de pasos o de cianotipia para personalizar este patrón.</p>';
      return;
    }

    pattern.controls.forEach(ctrl => {
      state.patternParams[ctrl.id] = ctrl.default;

      const item = document.createElement("div");
      item.className = "control-item";
      item.id = "controlItem_" + ctrl.id;

      if (ctrl.type === "range") {
        item.innerHTML = `
          <label for="${ctrl.id}">
            <span>${ctrl.label}</span>
            <span id="${ctrl.id}Val" class="val-tag">${ctrl.default}${ctrl.unit || ''}</span>
          </label>
          <input type="range" id="${ctrl.id}" min="${ctrl.min}" max="${ctrl.max}" step="${ctrl.step}" value="${ctrl.default}">
        `;
        const input = item.querySelector("input");
        const valSpan = item.querySelector(`#${ctrl.id}Val`);
        input.addEventListener("input", (e) => {
          const val = parseFloat(e.target.value);
          state.patternParams[ctrl.id] = val;
          valSpan.textContent = val + (ctrl.unit || '');
          if (ctrl.id === "chladniN" || ctrl.id === "chladniM" || ctrl.id === "chladniCoupling") {
            const pSel = dom.dynamicControls.querySelector("#chladniPreset");
            if (pSel) pSel.value = "free";
            state.patternParams.chladniPreset = "free";
          }
          if (ctrl.id === "besselM" || ctrl.id === "besselN" || ctrl.id === "besselRim") {
            const pSel = dom.dynamicControls.querySelector("#besselPreset");
            if (pSel) pSel.value = "free";
            state.patternParams.besselPreset = "free";
          }
          if (state.isAnimating && state.currentCategory === "cymatics" && (ctrl.id === "cymaticOctave" || ctrl.id === "chladniN" || ctrl.id === "chladniM" || ctrl.id === "besselM" || ctrl.id === "besselN" || ctrl.id === "harmoDamping")) {
            if (state.patternParams.cymaticAudioEnable !== false) playCymaticAudio(state.currentPatternId, state.patternParams);
          }
          render();
        });
      } else if (ctrl.type === "select") {
        let opts = ctrl.options.map(o => `<option value="${o.value}" ${o.value === ctrl.default ? 'selected':''}>${o.label}</option>`).join("");
        item.innerHTML = `
          <label for="${ctrl.id}">${ctrl.label}</label>
          <select id="${ctrl.id}" class="custom-select">${opts}</select>
        `;
        const select = item.querySelector("select");
        select.addEventListener("change", (e) => {
          state.patternParams[ctrl.id] = e.target.value;
          if (ctrl.id === "chladniPreset" && e.target.value !== "free") {
            const CHLADNI_PRESETS = {
              violin: { n: 3, m: 5, coupling: 1.0 },
              cross: { n: 1, m: 2, coupling: 1.0 },
              diamond: { n: 2, m: 3, coupling: 1.2 },
              hyperbolic: { n: 4, m: 6, coupling: 0.8 },
              gothic: { n: 5, m: 7, coupling: 1.0 },
              bell: { n: 6, m: 8, coupling: 1.4 }
            };
            const p = CHLADNI_PRESETS[e.target.value];
            if (p) {
              state.patternParams.chladniN = p.n;
              state.patternParams.chladniM = p.m;
              state.patternParams.chladniCoupling = p.coupling;
              const inpN = dom.dynamicControls.querySelector("#chladniN");
              const inpM = dom.dynamicControls.querySelector("#chladniM");
              const inpC = dom.dynamicControls.querySelector("#chladniCoupling");
              if (inpN) { inpN.value = p.n; const v = inpN.parentElement.querySelector(".val-tag"); if (v) v.textContent = p.n; }
              if (inpM) { inpM.value = p.m; const v = inpM.parentElement.querySelector(".val-tag"); if (v) v.textContent = p.m; }
              if (inpC) { inpC.value = p.coupling; const v = inpC.parentElement.querySelector(".val-tag"); if (v) v.textContent = p.coupling.toFixed(2); }
            }
          } else if (ctrl.id === "besselPreset" && e.target.value !== "free") {
            const BESSEL_PRESETS = {
              tibetan: { m: 4, n: 2, rim: 25 },
              drum: { m: 1, n: 3, rim: 0 },
              water_drop: { m: 6, n: 3, rim: 40 },
              mandala: { m: 8, n: 4, rim: 20 },
              crystal: { m: 5, n: 1, rim: 15 }
            };
            const p = BESSEL_PRESETS[e.target.value];
            if (p) {
              state.patternParams.besselM = p.m;
              state.patternParams.besselN = p.n;
              state.patternParams.besselRim = p.rim;
              const inpM = dom.dynamicControls.querySelector("#besselM");
              const inpN = dom.dynamicControls.querySelector("#besselN");
              const inpR = dom.dynamicControls.querySelector("#besselRim");
              if (inpM) { inpM.value = p.m; const v = inpM.parentElement.querySelector(".val-tag"); if (v) v.textContent = p.m; }
              if (inpN) { inpN.value = p.n; const v = inpN.parentElement.querySelector(".val-tag"); if (v) v.textContent = p.n; }
              if (inpR) { inpR.value = p.rim; const v = inpR.parentElement.querySelector(".val-tag"); if (v) v.textContent = p.rim + " %"; }
            }
          }
          if (ctrl.id === "noteMode") {
            const isChord = (e.target.value === "chord");
            const itemNote = dom.dynamicControls.querySelector("#controlItem_noteSelect");
            const itemChord = dom.dynamicControls.querySelector("#controlItem_chordSelect");
            if (itemNote) itemNote.style.display = isChord ? "none" : "flex";
            if (itemChord) itemChord.style.display = isChord ? "flex" : "none";
          }
          if (ctrl.id.endsWith("Style") || ctrl.id.endsWith("Fill")) {
            const paletteItems = dom.dynamicControls.querySelectorAll("[id^='controlItem_'][id$='Palette']");
            paletteItems.forEach(pItem => {
              pItem.style.display = (e.target.value === "colors" || e.target.value === "gradient") ? "flex" : "none";
            });
          }
          if (state.isAnimating && state.currentCategory === "cymatics" && (ctrl.id === "noteMode" || ctrl.id === "noteSelect" || ctrl.id === "chordSelect" || ctrl.id === "chladniPreset" || ctrl.id === "besselPreset" || ctrl.id === "harmoInterval")) {
            if (state.patternParams.cymaticAudioEnable !== false) playCymaticAudio(state.currentPatternId, state.patternParams);
          }
          render();
        });
      } else if (ctrl.type === "palette-picker") {
        item.id = "controlItem_" + ctrl.id;
        state.patternParams[ctrl.id] = ctrl.defaultPalette || "rainbow";
        state.patternParams[ctrl.id + "Colors"] = [...(ctrl.defaultColors || HAT_PALETTES.rainbow.colors)];

        let opts = ctrl.options.map(o => `<option value="${o.value}" ${o.value === (ctrl.defaultPalette || "rainbow") ? 'selected':''}>${o.label}</option>`).join("");
        item.innerHTML = `
          <label for="${ctrl.id}">${ctrl.label}</label>
          <select id="${ctrl.id}" class="custom-select">${opts}</select>
          <div class="palette-swatches" id="${ctrl.id}Swatches">
            ${state.patternParams[ctrl.id + "Colors"].map((col, cIdx) => `
              <div class="swatch-item">
                <label>C${cIdx + 1}</label>
                <input type="color" class="color-picker-input" data-color-idx="${cIdx}" value="${col}" title="Color ${cIdx + 1}">
              </div>
            `).join("")}
          </div>
        `;

        const styleKey = Object.keys(state.patternParams).find(k => k.endsWith("Style") || k.endsWith("Fill"));
        const currentFill = styleKey ? state.patternParams[styleKey] : "colors";
        if (currentFill !== "colors" && currentFill !== "gradient") {
          item.style.display = "none";
        }

        const select = item.querySelector("select");
        const colorInputs = item.querySelectorAll("input[type='color']");

        select.addEventListener("change", (e) => {
          const palKey = e.target.value;
          state.patternParams[ctrl.id] = palKey;
          if (HAT_PALETTES[palKey]) {
            const cols = HAT_PALETTES[palKey].colors;
            state.patternParams[ctrl.id + "Colors"] = [...cols];
            colorInputs.forEach((inp, idx) => {
              if (cols[idx]) inp.value = cols[idx];
            });
          }
          render();
        });

        colorInputs.forEach((inp) => {
          inp.addEventListener("input", (e) => {
            const idx = parseInt(e.target.dataset.colorIdx, 10);
            state.patternParams[ctrl.id + "Colors"][idx] = e.target.value;
            state.patternParams[ctrl.id] = "custom";
            select.value = "custom";
            render();
          });
        });
      } else if (ctrl.type === "checkbox") {
        item.className = "control-item checkbox-item";
        item.innerHTML = `
          <label>
            <input type="checkbox" id="${ctrl.id}" ${ctrl.default ? 'checked':''}>
            ${ctrl.label}
          </label>
        `;
        const chk = item.querySelector("input");
        chk.addEventListener("change", (e) => {
          state.patternParams[ctrl.id] = e.target.checked;
          if (ctrl.id === "cymaticAudioEnable") {
            if (!e.target.checked) {
              stopCymaticAudio(0.1);
            } else if (state.isAnimating && state.currentCategory === "cymatics") {
              playCymaticAudio(state.currentPatternId, state.patternParams);
            }
          }
          render();
        });
      }

      dom.dynamicControls.appendChild(item);
    });

    if (pattern.id === "cymatic_notes") {
      const isChord = (state.patternParams.noteMode === "chord");
      const itemNote = dom.dynamicControls.querySelector("#controlItem_noteSelect");
      const itemChord = dom.dynamicControls.querySelector("#controlItem_chordSelect");
      if (itemNote) itemNote.style.display = isChord ? "none" : "flex";
      if (itemChord) itemChord.style.display = isChord ? "flex" : "none";
    }
  }

  function setupEventListeners() {
    // Cambio de patrón
    dom.patternSelect.addEventListener("change", (e) => {
      selectPattern(e.target.value);
    });

    // Slider de pasos
    dom.stepSlider.addEventListener("input", (e) => {
      state.currentStep = parseInt(e.target.value, 10);
      updateStepLabel();
      render();
    });

    dom.btnStepPrev.addEventListener("click", () => {
      if (state.currentStep > parseInt(dom.stepSlider.min, 10)) {
        state.currentStep--;
        dom.stepSlider.value = state.currentStep;
        updateStepLabel();
        render();
      }
    });

    dom.btnStepNext.addEventListener("click", () => {
      if (state.currentStep < parseInt(dom.stepSlider.max, 10)) {
        state.currentStep++;
        dom.stepSlider.value = state.currentStep;
        updateStepLabel();
        render();
      }
    });

    dom.btnStepAnimate.addEventListener("click", toggleAnimation);

    // Ajustes generales
    dom.strokeWidth.addEventListener("input", (e) => {
      state.strokeWidth = parseFloat(e.target.value);
      dom.strokeWidthVal.textContent = state.strokeWidth + " px";
      render();
    });

    dom.patternScale.addEventListener("input", (e) => {
      state.scale = parseFloat(e.target.value);
      dom.patternScaleVal.textContent = Math.round(state.scale * 100) + "%";
      render();
    });

    // Control de Giro del Plano
    if (dom.patternRotation) {
      dom.patternRotation.addEventListener("input", (e) => {
        state.rotation = parseInt(e.target.value, 10);
        if (dom.patternRotationVal) dom.patternRotationVal.textContent = state.rotation + "°";
        render();
      });
    }

    if (dom.btnRotateReset) {
      dom.btnRotateReset.addEventListener("click", () => {
        state.rotation = 0;
        updateRotationUI();
        render();
      });
    }

    if (dom.btnRotateMinus45) {
      dom.btnRotateMinus45.addEventListener("click", () => {
        state.rotation = normalizeDeg(state.rotation - 45);
        updateRotationUI();
        render();
      });
    }

    if (dom.btnRotatePlus45) {
      dom.btnRotatePlus45.addEventListener("click", () => {
        state.rotation = normalizeDeg(state.rotation + 45);
        updateRotationUI();
        render();
      });
    }

    if (dom.btnRotate90) {
      dom.btnRotate90.addEventListener("click", () => {
        state.rotation = normalizeDeg(state.rotation + 90);
        updateRotationUI();
        render();
      });
    }

    dom.invertNegative.addEventListener("change", (e) => {
      state.invert = e.target.checked;
      render();
    });

    // Modos de visualización
    dom.btnViewNegative.addEventListener("click", () => {
      state.viewMode = "negative";
      dom.btnViewNegative.classList.add("active");
      dom.btnViewPrussian.classList.remove("active");
      dom.sheetA4.classList.remove("cyanotype-mode");
      render();
    });

    dom.btnViewPrussian.addEventListener("click", () => {
      state.viewMode = "cyanotype";
      dom.btnViewPrussian.classList.add("active");
      dom.btnViewNegative.classList.remove("active");
      dom.sheetA4.classList.add("cyanotype-mode");
      render();
    });

    // Datos del Alumno
    dom.studentName.addEventListener("input", (e) => {
      const val = e.target.value.trim();
      dom.sheetAuthorTag.textContent = "Autor/a: " + (val || "__________________");
    });

    dom.studentGroup.addEventListener("input", (e) => {
      const val = e.target.value.trim();
      dom.sheetGroupTag.textContent = "Curso: " + (val || "____________");
    });

    // Selector de Encabezado y Pie de Página en la lámina / impresión
    if (dom.showSheetMeta) {
      dom.showSheetMeta.addEventListener("change", (e) => {
        state.showSheetMeta = e.target.checked;
        localStorage.removeItem("taller_print_pref_remembered");
        updateSheetMetaVisibility();
      });
    }

    // Botón Descargar Imagen PNG (300 DPI)
    if (dom.btnDownload) {
      dom.btnDownload.addEventListener("click", downloadCanvasAsPng);
    }

    // Botón Imprimir (Abre diálogo de selección o imprime según preferencia)
    dom.btnPrint.addEventListener("click", () => {
      openPrintModal();
    });

    // Eventos del Modal de Impresión
    if (dom.btnPrintModalClose) {
      dom.btnPrintModalClose.addEventListener("click", closePrintModal);
    }
    if (dom.btnPrintModalCancel) {
      dom.btnPrintModalCancel.addEventListener("click", closePrintModal);
    }
    if (dom.btnPrintModalConfirm) {
      dom.btnPrintModalConfirm.addEventListener("click", executePrintFromModal);
    }
    if (dom.optPrintClean && dom.optPrintMeta) {
      dom.optPrintClean.addEventListener("change", () => {
        if (dom.lblOptClean) dom.lblOptClean.classList.add("active");
        if (dom.lblOptMeta) dom.lblOptMeta.classList.remove("active");
      });
      dom.optPrintMeta.addEventListener("change", () => {
        if (dom.lblOptMeta) dom.lblOptMeta.classList.add("active");
        if (dom.lblOptClean) dom.lblOptClean.classList.remove("active");
      });
    }
    if (dom.printModal) {
      dom.printModal.addEventListener("click", (e) => {
        if (e.target === dom.printModal) {
          closePrintModal();
        }
      });
    }

    // Botón Centrar figura y restablecer giro
    dom.btnResetPos.addEventListener("click", () => {
      state.offsetX = 0;
      state.offsetY = 0;
      state.rotation = 0;
      updateRotationUI();
      render();
    });

    // Arrastre con ratón (Pan) sobre el canvas
    dom.canvas.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return; // Solo botón principal
      state.isDragging = true;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      dom.canvas.classList.add("is-dragging");
    });

    window.addEventListener("mousemove", (e) => {
      if (!state.isDragging) return;
      const rect = dom.canvas.getBoundingClientRect();
      const scaleFactor = dom.canvas.width / rect.width;
      const dx = (e.clientX - state.dragStartX) * scaleFactor;
      const dy = (e.clientY - state.dragStartY) * scaleFactor;
      state.offsetX += dx;
      state.offsetY += dy;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
      render();
    });

    window.addEventListener("mouseup", () => {
      if (state.isDragging) {
        state.isDragging = false;
        dom.canvas.classList.remove("is-dragging");
      }
    });

    // Soporte para pantallas táctiles (tablets del centro)
    dom.canvas.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) {
        state.isDragging = true;
        state.dragStartX = e.touches[0].clientX;
        state.dragStartY = e.touches[0].clientY;
        dom.canvas.classList.add("is-dragging");
      }
    }, { passive: true });

    window.addEventListener("touchmove", (e) => {
      if (!state.isDragging || e.touches.length !== 1) return;
      const rect = dom.canvas.getBoundingClientRect();
      const scaleFactor = dom.canvas.width / rect.width;
      const dx = (e.touches[0].clientX - state.dragStartX) * scaleFactor;
      const dy = (e.touches[0].clientY - state.dragStartY) * scaleFactor;
      state.offsetX += dx;
      state.offsetY += dy;
      state.dragStartX = e.touches[0].clientX;
      state.dragStartY = e.touches[0].clientY;
      render();
    }, { passive: true });

    window.addEventListener("touchend", () => {
      if (state.isDragging) {
        state.isDragging = false;
        dom.canvas.classList.remove("is-dragging");
      }
    });

    // Zoom rápido y Giro con rueda de ratón (Shift + rueda para girar)
    dom.canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      if (e.shiftKey) {
        // Giro con Shift + rueda
        const delta = e.deltaY < 0 ? -5 : 5;
        state.rotation = normalizeDeg(state.rotation + delta);
        updateRotationUI();
        render();
        return;
      }
      const delta = e.deltaY < 0 ? 0.05 : -0.05;
      const newScale = Math.min(5.0, Math.max(0.2, Math.round((state.scale + delta) * 100) / 100));
      if (newScale !== state.scale) {
        state.scale = newScale;
        dom.patternScale.value = state.scale;
        dom.patternScaleVal.textContent = Math.round(state.scale * 100) + "%";
        render();
      }
    }, { passive: false });

    // Modos de Repetición: Cenefas, Enlosados y Rosetones
    dom.repeatMode.addEventListener("change", (e) => {
      state.repeatMode = e.target.value;
      updateRepeatUI();
      render();
    });

    dom.repeatCount.addEventListener("input", (e) => {
      state.repeatCount = parseInt(e.target.value, 10);
      dom.repeatCountVal.textContent = state.repeatCount;
      render();
    });

    dom.repeatSpacingX.addEventListener("input", (e) => {
      state.repeatSpacingX = parseInt(e.target.value, 10);
      dom.repeatSpacingXVal.textContent = state.repeatSpacingX + "%";
      render();
    });

    dom.repeatSpacingY.addEventListener("input", (e) => {
      state.repeatSpacingY = parseInt(e.target.value, 10);
      dom.repeatSpacingYVal.textContent = state.repeatSpacingY + "%";
      render();
    });

    dom.repeatAlternate.addEventListener("change", (e) => {
      state.repeatAlternate = e.target.checked;
      render();
    });

    dom.repeatStagger.addEventListener("change", (e) => {
      state.repeatStagger = e.target.checked;
      render();
    });

    // Atajos de teclado didácticos para el aula
    window.addEventListener("keydown", (e) => {
      // Ignorar si el usuario está escribiendo texto en un formulario
      if (e.target && ((e.target.tagName === "INPUT" && (e.target.type === "text" || e.target.type === "search")) || e.target.tagName === "TEXTAREA")) {
        return;
      }

      if ((e.ctrlKey || e.metaKey) && (e.key === "p" || e.key === "P")) {
        e.preventDefault();
        openPrintModal();
        return;
      } else if (e.key === "Escape") {
        if (dom.printModal && dom.printModal.style.display !== "none") {
          e.preventDefault();
          closePrintModal();
          return;
        }
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (dom.btnStepPrev) dom.btnStepPrev.click();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (dom.btnStepNext) dom.btnStepNext.click();
      } else if (e.key === " " || e.code === "Space") {
        e.preventDefault();
        if (dom.btnStepAnimate) dom.btnStepAnimate.click();
      } else if (e.key === "r" || e.key === "R") {
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          if (dom.btnResetPos) dom.btnResetPos.click();
        }
      } else if (e.key === "i" || e.key === "I") {
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          if (dom.invertNegative) dom.invertNegative.click();
        }
      } else if (e.key === "v" || e.key === "V") {
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault();
          if (state.viewMode === "negative") {
            if (dom.btnViewPrussian) dom.btnViewPrussian.click();
          } else {
            if (dom.btnViewNegative) dom.btnViewNegative.click();
          }
        }
      }
    });
  }

  // ==========================================================================
  // GESTIÓN DE VISIBILIDAD DE ENCABEZADO Y PIE / MODAL DE IMPRESIÓN
  // ==========================================================================
  function updateSheetMetaVisibility() {
    if (state.showSheetMeta) {
      dom.sheetA4.classList.remove("clean-sheet");
    } else {
      dom.sheetA4.classList.add("clean-sheet");
    }
    if (dom.showSheetMeta) {
      dom.showSheetMeta.checked = state.showSheetMeta;
    }
    if (dom.optPrintClean && dom.optPrintMeta) {
      dom.optPrintClean.checked = !state.showSheetMeta;
      dom.optPrintMeta.checked = state.showSheetMeta;
      if (dom.lblOptClean && dom.lblOptClean.classList) {
        if (!state.showSheetMeta) {
          dom.lblOptClean.classList.add("active");
        } else {
          dom.lblOptClean.classList.remove("active");
        }
      }
      if (dom.lblOptMeta && dom.lblOptMeta.classList) {
        if (state.showSheetMeta) {
          dom.lblOptMeta.classList.add("active");
        } else {
          dom.lblOptMeta.classList.remove("active");
        }
      }
    }
  }

  function openPrintModal() {
    const remembered = localStorage.getItem("taller_print_pref_remembered");
    if (remembered === "true") {
      const prefMeta = localStorage.getItem("taller_print_pref_meta") === "true";
      state.showSheetMeta = prefMeta;
      updateSheetMetaVisibility();
      window.print();
      return;
    }

    if (dom.optPrintClean && dom.optPrintMeta) {
      dom.optPrintClean.checked = !state.showSheetMeta;
      dom.optPrintMeta.checked = state.showSheetMeta;
      if (dom.lblOptClean && dom.lblOptClean.classList) {
        if (!state.showSheetMeta) {
          dom.lblOptClean.classList.add("active");
        } else {
          dom.lblOptClean.classList.remove("active");
        }
      }
      if (dom.lblOptMeta && dom.lblOptMeta.classList) {
        if (state.showSheetMeta) {
          dom.lblOptMeta.classList.add("active");
        } else {
          dom.lblOptMeta.classList.remove("active");
        }
      }
    }

    if (dom.printModal) {
      dom.printModal.style.display = "flex";
    } else {
      window.print();
    }
  }

  function closePrintModal() {
    if (dom.printModal) {
      dom.printModal.style.display = "none";
    }
  }

  function executePrintFromModal() {
    const wantsMeta = dom.optPrintMeta ? dom.optPrintMeta.checked : false;
    state.showSheetMeta = wantsMeta;
    updateSheetMetaVisibility();

    if (dom.chkRememberPrintPref && dom.chkRememberPrintPref.checked) {
      localStorage.setItem("taller_print_pref_remembered", "true");
      localStorage.setItem("taller_print_pref_meta", wantsMeta ? "true" : "false");
    }

    closePrintModal();

    setTimeout(() => {
      window.print();
    }, 60);
  }

  function downloadCanvasAsPng() {
    const pattern = PATTERN_CATALOG[state.currentCategory]?.patterns[state.currentPatternId];
    const rawName = (pattern && pattern.id) ? pattern.id : "patron";
    const authorVal = dom.studentName ? dom.studentName.value.trim() : "";
    const safeAuthor = authorVal ? authorVal.toLowerCase().replace(/[^a-z0-9]/g, "_").replace(/_+/g, "_") : "alumno";
    const metaSuffix = state.showSheetMeta ? "_lamina" : "_limpio";
    const filename = `cianotipia_${safeAuthor}_${rawName}_paso${state.currentStep}_${state.viewMode}${metaSuffix}.png`;

    try {
      if (state.showSheetMeta) {
        // Lámina con encabezado, título y datos de autor
        exportFullSheetPng(filename);
      } else {
        // Por defecto: patrón limpio para acetato de cianotipia
        exportCleanPatternPng(filename);
      }
    } catch (err) {
      console.error("Error al exportar PNG:", err);
    }
  }

  function exportCleanPatternPng(filename) {
    if (dom.canvas.toBlob) {
      dom.canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1500);
      }, "image/png");
    } else {
      const a = document.createElement("a");
      a.href = dom.canvas.toDataURL("image/png");
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  }

  function exportFullSheetPng(filename) {
    const sheetCanvas = document.createElement("canvas");
    sheetCanvas.width = 2480;
    sheetCanvas.height = 3508;
    const sCtx = sheetCanvas.getContext("2d");

    let bgColor, inkColor;
    if (state.viewMode === "negative") {
      bgColor = state.invert ? "#000000" : "#ffffff";
      inkColor = state.invert ? "#ffffff" : "#000000";
    } else {
      bgColor = state.invert ? "#0b2545" : "#f3f6fa";
      inkColor = state.invert ? "#ffffff" : "#0d3153";
    }

    sCtx.fillStyle = bgColor;
    sCtx.fillRect(0, 0, 2480, 3508);

    const margin = 120;
    const headerY = 160;
    const footerY = 3400;

    // Encabezado
    sCtx.fillStyle = inkColor;
    sCtx.font = "bold 38px 'Segoe UI', system-ui, sans-serif";
    sCtx.textBaseline = "middle";
    sCtx.textAlign = "left";
    sCtx.fillText((dom.sheetPatternTitle ? dom.sheetPatternTitle.textContent : "Patrón Matemático").toUpperCase(), margin, headerY);

    sCtx.font = "32px 'Segoe UI', system-ui, sans-serif";
    sCtx.textAlign = "right";
    sCtx.fillText("CPI Ponte Carreira • Taller Cianotipia", 2480 - margin, headerY);

    // Línea divisoria superior
    sCtx.strokeStyle = inkColor;
    sCtx.lineWidth = 3;
    sCtx.beginPath();
    sCtx.moveTo(margin, headerY + 45);
    sCtx.lineTo(2480 - margin, headerY + 45);
    sCtx.stroke();

    // Dibujar patrón en el centro
    const patternAreaY = headerY + 70;
    const patternAreaH = footerY - 70 - patternAreaY;
    const scale = Math.min((2480 - margin * 2) / dom.canvas.width, patternAreaH / dom.canvas.height);
    const destW = dom.canvas.width * scale;
    const destH = dom.canvas.height * scale;
    const destX = (2480 - destW) / 2;
    const destY = patternAreaY + (patternAreaH - destH) / 2;

    sCtx.drawImage(dom.canvas, destX, destY, destW, destH);

    // Línea divisoria inferior
    sCtx.beginPath();
    sCtx.moveTo(margin, footerY - 45);
    sCtx.lineTo(2480 - margin, footerY - 45);
    sCtx.stroke();

    // Pie de lámina
    sCtx.font = "30px 'Courier New', monospace";
    sCtx.textAlign = "left";
    sCtx.fillText(dom.sheetAuthorTag ? dom.sheetAuthorTag.textContent : "Autor/a: __________________", margin, footerY);

    sCtx.textAlign = "center";
    sCtx.fillText(dom.sheetGroupTag ? dom.sheetGroupTag.textContent : "Curso: ____________", 2480 / 2, footerY);

    sCtx.textAlign = "right";
    sCtx.fillText(dom.sheetDateTag ? dom.sheetDateTag.textContent : "2026/27", 2480 - margin, footerY);

    if (sheetCanvas.toBlob) {
      sheetCanvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1500);
      }, "image/png");
    } else {
      const a = document.createElement("a");
      a.href = sheetCanvas.toDataURL("image/png");
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  }

  function normalizeDeg(deg) {
    let d = deg % 360;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    return Math.round(d);
  }

  function updateRotationUI() {
    if (dom.patternRotation) dom.patternRotation.value = state.rotation;
    if (dom.patternRotationVal) dom.patternRotationVal.textContent = state.rotation + "°";
  }

  function isAutoInfiniteTiling() {
    return state.currentCategory === "tessellation" &&
      (state.currentPatternId === "regular" || state.currentPatternId === "semiregular");
  }

  function updateRepeatAvailability() {
    const isLocked = isAutoInfiniteTiling();
    if (isLocked) {
      dom.repeatMode.disabled = true;
      dom.repeatMode.value = "none";
      state.repeatMode = "none";
      dom.repeatExtraControls.style.display = "none";
      if (dom.repeatLockedNotice) dom.repeatLockedNotice.style.display = "block";
    } else {
      dom.repeatMode.disabled = false;
      dom.repeatMode.value = state.repeatMode;
      if (dom.repeatLockedNotice) dom.repeatLockedNotice.style.display = "none";
      updateRepeatUI();
    }
  }

  function updateRepeatUI() {
    if (isAutoInfiniteTiling()) {
      dom.repeatExtraControls.style.display = "none";
      return;
    }
    const mode = state.repeatMode;
    if (mode === "none") {
      dom.repeatExtraControls.style.display = "none";
    } else {
      dom.repeatExtraControls.style.display = "flex";

      if (mode === "frieze_h") {
        dom.repeatCountRow.style.display = "flex";
        dom.repeatCount.min = 2; dom.repeatCount.max = 7;
        if (state.repeatCount > 7) state.repeatCount = 4;
        dom.repeatCountLabel.textContent = "Número de figuras:";

        dom.repeatSpacingXRow.style.display = "flex";
        dom.repeatSpacingXLabel.textContent = "Separación Horizontal:";
        dom.repeatSpacingYRow.style.display = "none";

        dom.repeatAlternateRow.style.display = "flex";
        dom.repeatStaggerRow.style.display = "none";

      } else if (mode === "frieze_v") {
        dom.repeatCountRow.style.display = "flex";
        dom.repeatCount.min = 2; dom.repeatCount.max = 7;
        if (state.repeatCount > 7) state.repeatCount = 4;
        dom.repeatCountLabel.textContent = "Número de figuras:";

        dom.repeatSpacingXRow.style.display = "none";
        dom.repeatSpacingYRow.style.display = "flex";
        dom.repeatSpacingYLabel.textContent = "Separación Vertical:";

        dom.repeatAlternateRow.style.display = "flex";
        dom.repeatStaggerRow.style.display = "none";

      } else if (mode === "grid") {
        dom.repeatCountRow.style.display = "flex";
        dom.repeatCount.min = 2; dom.repeatCount.max = 5;
        if (state.repeatCount > 5) state.repeatCount = 3;
        dom.repeatCountLabel.textContent = "Malla (N x N):";

        dom.repeatSpacingXRow.style.display = "flex";
        dom.repeatSpacingXLabel.textContent = "Separación Horizontal:";
        dom.repeatSpacingYRow.style.display = "flex";
        dom.repeatSpacingYLabel.textContent = "Separación Vertical:";

        dom.repeatAlternateRow.style.display = "flex";
        dom.repeatStaggerRow.style.display = "flex";

      } else if (mode === "radial") {
        dom.repeatCountRow.style.display = "flex";
        dom.repeatCount.min = 3; dom.repeatCount.max = 12;
        if (state.repeatCount < 3) state.repeatCount = 6;
        dom.repeatCountLabel.textContent = "Pétalos / Giros:";

        dom.repeatSpacingXRow.style.display = "flex";
        dom.repeatSpacingXLabel.textContent = "Radio de dispersión:";
        dom.repeatSpacingYRow.style.display = "none";

        dom.repeatAlternateRow.style.display = "flex";
        dom.repeatStaggerRow.style.display = "none";
      }

      dom.repeatCount.value = state.repeatCount;
      dom.repeatCountVal.textContent = state.repeatCount;
      dom.repeatSpacingX.value = state.repeatSpacingX;
      dom.repeatSpacingXVal.textContent = state.repeatSpacingX + "%";
      dom.repeatSpacingY.value = state.repeatSpacingY;
      dom.repeatSpacingYVal.textContent = state.repeatSpacingY + "%";
      dom.repeatAlternate.checked = state.repeatAlternate;
      dom.repeatStagger.checked = state.repeatStagger;
    }
  }

  function updateStepLabel() {
    if (state.currentStep === 0) {
      dom.stepCounter.textContent = "Paso 0 (Lienzo en blanco)";
      return;
    }
    const pattern = PATTERN_CATALOG[state.currentCategory].patterns[state.currentPatternId];
    if (pattern.id === "einstein") {
      const labels = [
        "Paso 0 (Lienzo en blanco)",
        "Paso 1: 1 sombrero ('ein Stein')",
        "Paso 2: 4 sombreros (Cúmulo 4 colores)",
        "Paso 3: 12 sombreros (Anillo 1)",
        "Paso 4: 28 sombreros (Anillo 2)",
        "Paso 5: 64 sombreros (Parche menor)",
        "Paso 6: 130 sombreros (Parche medio)",
        "Paso 7: 240 sombreros (Gran parche)",
        "Paso 8: 380 sombreros (Mosaico amplio)",
        "Paso 9: 526 sombreros (Plano completo)"
      ];
      dom.stepCounter.textContent = labels[state.currentStep] || ("Nivel " + state.currentStep);
    } else if (pattern.id === "regular") {
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: Tesela básica central";
      } else if (state.currentStep === 2) {
        dom.stepCounter.textContent = "Paso 2: Cúmulo de orden 1";
      } else {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (Expansión radial)";
      }
    } else if (pattern.id === "semiregular") {
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: Vértice Kepler elemental";
      } else if (state.currentStep === 2) {
        dom.stepCounter.textContent = "Paso 2: Cúmulo de orden 1";
      } else {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (Expansión radial)";
      }
    } else if (pattern.id === "penrose") {
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: 2 Rombos áureos elementales";
      } else if (state.currentStep === 2) {
        dom.stepCounter.textContent = "Paso 2: Estrella decagonal inicial";
      } else {
        const iters = state.currentStep - 2;
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (Deflación " + iters + ")";
      }
    } else if (pattern.id === "penrose_p2") {
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: 2 Teselas áureas (Cometa y Dardo)";
      } else if (state.currentStep === 2) {
        dom.stepCounter.textContent = "Paso 2: Estrella quíntuple inicial";
      } else {
        const iters = state.currentStep - 2;
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (Deflación " + iters + ")";
      }
    } else if (pattern.id === "koch") {
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: Iniciador geométrico (Nivel 0)";
      } else {
        const gen = state.currentStep - 1;
        const sides = 3 * Math.pow(4, gen);
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (Gen. " + gen + ", " + sides + " lados)";
      }
    } else if (pattern.id === "sierpinski") {
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: Generador elemental (Nivel 0)";
      } else {
        const gen = state.currentStep - 1;
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (Iteración " + gen + ")";
      }
    } else if (pattern.id === "dragon") {
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: Tira plana base (0 pliegues)";
      } else {
        const gen = state.currentStep - 1;
        const folds = Math.pow(2, gen) - 1;
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (" + folds + " pliegues)";
      }
    } else if (pattern.id === "barnsley") {
      const pts = [2500, 10000, 30000, 70000, 140000, 260000, 450000, 750000];
      const idx = Math.max(0, Math.min(state.currentStep - 1, pts.length - 1));
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: " + pts[0] + " esporas primordiales";
      } else {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (" + (pts[idx] / 1000) + "k puntos)";
      }
    } else if (pattern.id === "tree") {
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: Tallo leñoso elemental";
      } else if (state.currentStep === 2) {
        dom.stepCounter.textContent = "Paso 2: Primera bifurcación (2 ramas)";
      } else {
        const branches = Math.pow(2, state.currentStep - 1);
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (" + branches + " ramas)";
      }
    } else if (pattern.id === "lsystem") {
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: Brote germinal (Axioma)";
      } else {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (Nivel " + (state.currentStep - 1) + ")";
      }
    } else if (pattern.id === "spirograph") {
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: Curva cerrada primordial (1 pluma)";
      } else if (state.currentStep <= 4) {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (" + state.currentStep + " plumas armónicas entrelazadas)";
      } else {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (Rosetón Guilloché nivel " + (state.currentStep - 4) + ")";
      }
    } else if (pattern.id === "sunflower") {
      const seedCounts = [21, 55, 144, 377, 750, 1300, 2200, 3500, 5200, 7500];
      const idx = Math.max(0, Math.min(state.currentStep - 1, seedCounts.length - 1));
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: " + seedCounts[0] + " semillas (Primordio áureo)";
      } else {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (" + seedCounts[idx] + " semillas)";
      }
    } else if (pattern.id === "rose") {
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: Corola primordial (1 capa armónica)";
      } else {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (" + state.currentStep + " corolas armónicas entrelazadas)";
      }
    } else if (pattern.id === "wolfram") {
      const rows = [1, 5, 15, 35, 70, 120, 190, 280, 400, 550];
      const idx = Math.max(0, Math.min(state.currentStep - 1, rows.length - 1));
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: 1 célula génesis (Fila 0)";
      } else {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (" + rows[idx] + " generaciones)";
      }
    } else if (pattern.id === "cymatic_notes") {
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: Núcleo y pupila de la nota fundamental";
      } else if (state.currentStep <= 4) {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (" + state.currentStep + " anillos nodales de resonancia)";
      } else {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (Filigrana de agua CymaScope nivel " + (state.currentStep - 4) + ")";
      }
    } else if (pattern.id === "chladni") {
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: Modo fundamental primordial (1 cruz nodal en placa)";
      } else if (state.currentStep <= 4) {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (Expansión de onda armónica " + (state.currentStep * 25) + "% de la placa)";
      } else {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (Filigrana de Chladni nivel " + (state.currentStep - 4) + ", isoclinas secundarias)";
      }
    } else if (pattern.id === "bessel") {
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: Tono fundamental del cuenco (1 anillo central J₀)";
      } else if (state.currentStep === 2) {
        dom.stepCounter.textContent = "Paso 2: Modo dipolar (2 anillos y 1 eje nodal)";
      } else if (state.currentStep === 3) {
        dom.stepCounter.textContent = "Paso 3: Emergencia de rayos nodales y cuadrupolo";
      } else if (state.currentStep === 4) {
        dom.stepCounter.textContent = "Paso 4: Modo resonante completo del cuenco";
      } else {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (Mandala de sobretonos y rizos de Faraday nivel " + (state.currentStep - 4) + ")";
      }
    } else if (pattern.id === "harmonograph") {
      if (state.currentStep === 1) {
        dom.stepCounter.textContent = "Paso 1: 1ª órbita primordial limpia (1 ciclo cerrado único)";
      } else if (state.currentStep <= 3) {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (Precesión elíptica y desfase armónico inicial)";
      } else if (state.currentStep <= 6) {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (Entrelazado de péndulos: " + Math.round(state.currentStep * 3.5) + " órbitas)";
      } else {
        dom.stepCounter.textContent = "Paso " + state.currentStep + " (Filigrana poliarmónica envolvente con amortiguamiento)";
      }
    } else {
      dom.stepCounter.textContent = "Paso " + state.currentStep;
    }
  }

  function toggleAnimation() {
    if (state.isAnimating) {
      clearInterval(state.animInterval);
      state.isAnimating = false;
      dom.btnStepAnimate.textContent = "▶️ Animar";
      dom.btnStepAnimate.classList.remove("active");
      stopCymaticAudio(0.15);
    } else {
      state.isAnimating = true;
      dom.btnStepAnimate.textContent = "⏸️ Pausar";
      dom.btnStepAnimate.classList.add("active");
      const min = parseInt(dom.stepSlider.min, 10);
      const max = parseInt(dom.stepSlider.max, 10);

      // Si estamos en la categoría de cimática, iniciamos la reproducción acústica
      const isCymatic = (state.currentCategory === "cymatics");
      if (isCymatic && state.patternParams.cymaticAudioEnable !== false) {
        playCymaticAudio(state.currentPatternId, state.patternParams);
      }

      // Si ya estábamos en el paso máximo, reiniciamos desde el mínimo
      if (state.currentStep >= max) {
        state.currentStep = min;
        dom.stepSlider.value = state.currentStep;
        updateStepLabel();
        render();
      }

      state.animInterval = setInterval(() => {
        if (state.currentStep < max) {
          state.currentStep++;
          dom.stepSlider.value = state.currentStep;
          updateStepLabel();
          render();
        } else {
          clearInterval(state.animInterval);
          state.isAnimating = false;
          dom.btnStepAnimate.textContent = "▶️ Animar";
          dom.btnStepAnimate.classList.remove("active");
          // Si es cimática: mantener el sonido resonando unos segundos y hacer fade out suave
          if (isCymatic) {
            cymaticAudio.fadeTimeout = setTimeout(() => {
              fadeOutCymaticAudio(2.5);
            }, 2000);
          }
        }
      }, 700);
    }
  }

  // ==========================================================================
  // 5. MOTOR DE RENDERIZADO Y ALGORITMOS MATEMÁTICOS
  // ==========================================================================
  function render() {
    const canvas = dom.canvas;
    const ctx = dom.ctx;
    const w = canvas.width;
    const h = canvas.height;

    // Determinar paleta según modo
    let bgColor, inkColor;
    if (state.viewMode === "negative") {
      // Negativo para transparencia (Blanco y Negro puro)
      if (state.invert) {
        bgColor = "#000000";
        inkColor = "#ffffff";
      } else {
        bgColor = "#ffffff";
        inkColor = "#000000";
      }
    } else {
      // Simulador de Cianotipia (Azul de Prusia sobre papel)
      if (state.invert) {
        bgColor = "#0b2545"; // Fondo azul profundo
        inkColor = "#ffffff"; // Papel expuesto
      } else {
        bgColor = "#f3f6fa"; // Fondo papel
        inkColor = "#0d3153"; // Trazos en azul Prusia
      }
    }

    // Fondo del canvas
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);

    // Configuración de trazo
    ctx.strokeStyle = inkColor;
    ctx.fillStyle = inkColor;
    ctx.lineWidth = state.strokeWidth * 3; // Escalado a resolución A4 (2480x3200)
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.save();

    // Centrar y aplicar desplazamiento (drag), giro del plano y escala global
    ctx.translate(w / 2 + state.offsetX, h / 2 + state.offsetY);
    if (state.rotation) {
      ctx.rotate(state.rotation * Math.PI / 180);
    }
    ctx.scale(state.scale, state.scale);

    // Función auxiliar para dibujar una instancia del patrón
    function drawActivePattern(targetCtx) {
      if (state.currentStep === 0) {
        return; // Paso 0: Página en blanco didáctica (Origen / Lienzo virgen)
      }
      switch (state.currentPatternId) {
        case "koch":
          drawKochSnowflake(targetCtx, state.currentStep, state.patternParams.kochType, state.patternParams.kochLayers, state.patternParams.kochStroke, state.patternParams.kochStyle, inkColor, bgColor);
          break;
        case "sierpinski":
          drawSierpinski(targetCtx, state.currentStep, state.patternParams.sierpinskiType, state.patternParams.sierpinskiColorMode, state.patternParams.sierpinskiStroke, state.patternParams.sierpinskiStyle, inkColor, bgColor);
          break;
        case "dragon":
          drawDragonCurve(targetCtx, state.currentStep, state.patternParams.dragonType, state.patternParams.dragonAngle, state.patternParams.dragonStroke, state.patternParams.dragonStyle, inkColor, bgColor);
          break;
        case "barnsley":
          drawBarnsleyFern(targetCtx, state.currentStep, state.patternParams.fernType, state.patternParams.fernStyle, state.patternParams.fernParticle, inkColor, bgColor);
          break;
        case "tree":
          drawFractalTree(targetCtx, state.currentStep, state.patternParams.treeAngle, state.patternParams.treeRatio, state.patternParams.treeType, state.patternParams.treeFoliage, state.patternParams.treeStroke, state.patternParams.treeStyle, inkColor, bgColor);
          break;
        case "lsystem":
          drawLSystemPlant(targetCtx, state.currentStep, state.patternParams.lsystemType, state.patternParams.lsystemFoliage, state.patternParams.lsystemStroke, state.patternParams.lsystemStyle, inkColor, bgColor);
          break;
        case "spirograph":
          drawSpirograph(targetCtx, state.currentStep, state.patternParams.spiroR, state.patternParams.spiror, state.patternParams.spirod, state.patternParams.spiroType, state.patternParams.spiroPens, state.patternParams.spiroStroke, state.patternParams.spiroStyle, inkColor, bgColor);
          break;
        case "sunflower":
          drawSunflowerSpiral(targetCtx, state.currentStep, state.patternParams.seedSize, state.patternParams.sunflowerStyle || "solid", inkColor, bgColor);
          break;
        case "rose":
          drawPolarRose(targetCtx, state.currentStep, state.patternParams.roseK, state.patternParams.roseLayers, state.patternParams.roseType, state.patternParams.roseRotation, state.patternParams.roseStroke, state.patternParams.roseStyle, inkColor, bgColor);
          break;
        case "wolfram":
          drawWolframAutomata(targetCtx, state.currentStep, state.patternParams.wolframRule, state.patternParams.wolframCellShape, state.patternParams.wolframInit, state.patternParams.wolframStyle, inkColor, bgColor);
          break;
        case "einstein":
          drawHatTessellation(targetCtx, state.currentStep, state.patternParams.hatStyle, inkColor, bgColor);
          break;
        case "regular":
          drawRegularTessellation(targetCtx, state.currentStep, state.patternParams.regType, state.patternParams.regFill, inkColor, bgColor);
          break;
        case "semiregular":
          drawSemiregularTessellation(targetCtx, state.currentStep, state.patternParams.semiType, state.patternParams.semiFill, inkColor, bgColor);
          break;
        case "penrose":
          drawPenroseTessellation(targetCtx, state.currentStep, state.patternParams.penroseStyle, inkColor, bgColor);
          break;
        case "penrose_p2":
          drawPenroseP2Tessellation(targetCtx, state.currentStep, state.patternParams.p2Style, inkColor, bgColor);
          break;
        case "cymatic_notes":
          drawCymaticNotes(targetCtx, state.currentStep, state.patternParams.noteMode, state.patternParams.noteSelect, state.patternParams.chordSelect, state.patternParams.cymaticOctave, state.patternParams.cymaticDetail, state.patternParams.cymaticStyle, inkColor, bgColor);
          break;
        case "chladni":
          drawChladniPlate(targetCtx, state.currentStep, state.patternParams.chladniN, state.patternParams.chladniM, state.patternParams.chladniCoupling, state.patternParams.chladniStyle, inkColor, bgColor);
          break;
        case "bessel":
          drawBesselResonance(targetCtx, state.currentStep, state.patternParams.besselM, state.patternParams.besselN, state.patternParams.besselRim, state.patternParams.besselStyle, inkColor, bgColor);
          break;
        case "harmonograph":
          drawHarmonograph(targetCtx, state.currentStep, state.patternParams.harmoInterval, state.patternParams.harmoDamping, state.patternParams.harmoPhase, state.patternParams.harmoStroke, state.patternParams.harmoStyle, inkColor, bgColor);
          break;
        default:
          break;
      }
    }

    // Helper con las dimensiones envolventes de cada patrón para evitar solapamientos
    function getPatternBounds(patternId) {
      switch (patternId) {
        case "koch": return { w: 1620, h: 1620 };
        case "sierpinski": return { w: 1500, h: 1500 * Math.sqrt(3) / 2 }; // Exacto 1500 x 1299.04
        case "dragon": return { w: 1500, h: 1500 };
        case "barnsley": return { w: 1200, h: 2350 };
        case "tree": return { w: 1550, h: 1550 };
        case "lsystem": return { w: 1450, h: 1550 };
        case "spirograph": return { w: 1980, h: 1980 };
        case "sunflower": return { w: 1650, h: 1650 };
        case "rose": return { w: 1850, h: 1850 };
        case "wolfram": return { w: 1850, h: 1850 };
        case "einstein": return { w: 3800, h: 3800 };
        case "regular": return { w: 1800, h: 1800 };
        case "semiregular": return { w: 1800, h: 1800 };
        case "penrose": return { w: 1800, h: 1800 };
        case "penrose_p2": return { w: 1800, h: 1800 };
        case "cymatic_notes": return { w: 1750, h: 1750 };
        case "chladni": return { w: 1750, h: 1750 };
        case "bessel": return { w: 1750, h: 1750 };
        case "harmonograph": return { w: 1750, h: 1750 };
        default: return { w: 1600, h: 1600 };
      }
    }

    const mode = state.repeatMode;
    const count = state.repeatCount;
    const bounds = getPatternBounds(state.currentPatternId);

    // Área imprimible útil dentro de A4 (sin márgenes)
    const availW = 2200;
    const availH = 2750;

    if (mode === "none") {
      drawActivePattern(ctx);
    } else if (mode === "frieze_h") {
      // Cenefa horizontal (friso 1D)
      const spX = state.repeatSpacingX / 100;
      const cellW = availW / count;
      const cellH = availH * 0.65;
      const autoScale = Math.min(cellW / bounds.w, cellH / bounds.h) * 0.90;
      const figW = bounds.w * autoScale;
      // A separación 0 (spX = 0), el paso es exactamente figW (cero solape)
      const stepX = figW * (1 + spX);

      for (let i = 0; i < count; i++) {
        const offX = (i - (count - 1) / 2) * stepX;
        ctx.save();
        ctx.translate(offX, 0);
        ctx.scale(autoScale, autoScale);

        // Inversión en figuras alternas (▲ ▼ ▲ ▼)
        if (state.repeatAlternate && (i % 2 === 1)) {
          ctx.scale(1, -1);
        }

        drawActivePattern(ctx);
        ctx.restore();
      }
    } else if (mode === "frieze_v") {
      // Cenefa vertical (columna 1D)
      const spY = state.repeatSpacingY / 100;
      const cellW = availW * 0.65;
      const cellH = availH / count;
      const autoScale = Math.min(cellW / bounds.w, cellH / bounds.h) * 0.90;
      const figH = bounds.h * autoScale;
      // A separación 0 (spY = 0), el paso es exactamente figH (cero solape)
      const stepY = figH * (1 + spY);

      for (let i = 0; i < count; i++) {
        const offY = (i - (count - 1) / 2) * stepY;
        ctx.save();
        ctx.translate(0, offY);
        ctx.scale(autoScale, autoScale);

        // Inversión en figuras alternas
        if (state.repeatAlternate && (i % 2 === 1)) {
          ctx.scale(1, -1);
        }

        drawActivePattern(ctx);
        ctx.restore();
      }
    } else if (mode === "grid") {
      // Enlosado / Mosaico 2D (count x count)
      const spX = state.repeatSpacingX / 100;
      const spY = state.repeatSpacingY / 100;
      const cellW = availW / count;
      const cellH = availH / count;
      const autoScale = Math.min(cellW / bounds.w, cellH / bounds.h) * 0.88;
      const figW = bounds.w * autoScale;
      const figH = bounds.h * autoScale;

      // A separación 0 (spX=0, spY=0), el paso es exactamente figW y figH: solape = 0 garantizado
      const stepX = figW * (1 + spX);
      const stepY = figH * (1 + spY);

      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          let offX = (c - (count - 1) / 2) * stepX;
          const offY = (r - (count - 1) / 2) * stepY;

          // Desplazamiento al tresbolillo si está activo
          if (state.repeatStagger && (r % 2 === 1)) {
            offX += stepX * 0.5;
          }

          ctx.save();
          ctx.translate(offX, offY);
          ctx.scale(autoScale, autoScale);

          // Inversión en filas alternas (r % 2 === 1) para que las puntas queden enfrentadas
          if (state.repeatAlternate && (r % 2 === 1)) {
            ctx.scale(1, -1);
          }

          drawActivePattern(ctx);
          ctx.restore();
        }
      }
    } else if (mode === "radial") {
      // Rosetón Radial / Mandala
      const spR = state.repeatSpacingX / 100;
      const autoScale = Math.min(0.85, 2.2 / (Math.sqrt(count) + 0.8));
      const figH = bounds.h * autoScale;
      const spread = (figH * 0.50) * (1 + spR);
      const dTheta = (2 * Math.PI) / count;

      for (let i = 0; i < count; i++) {
        const angle = i * dTheta;
        ctx.save();
        ctx.rotate(angle);
        ctx.translate(0, -spread);
        ctx.scale(autoScale, autoScale);

        // Simetría especular alterna en pétalos impares
        if (state.repeatAlternate && (i % 2 === 1)) {
          ctx.scale(-1, 1);
        }

        drawActivePattern(ctx);
        ctx.restore();
      }
    }

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Algoritmo 1.1: Copo de Nieve de Koch & Encajes Fractales
  // --------------------------------------------------------------------------
  function drawKochSnowflake(ctx, step, kochType, kochLayers, kochStroke, kochStyle, inkColor, bgColor) {
    const depth = (step !== undefined && step !== null) ? Math.max(0, Math.min(parseInt(step, 10) - 1, 5)) : 0;
    const type = kochType || "classic";
    const layers = parseInt(kochLayers, 10) || 3;
    const strokeEffect = kochStroke || "ribbon";
    const style = kochStyle || "colors";

    const palette = getActivePalette("kochPalette");
    const isNegative = state.viewMode === "negative";
    const isInv = state.invert;

    // Colores base compartidos para veladuras cianotipia y negativo calibrados (DRY)
    const cyanoAlphas = CYANO_ALPHAS;
    const negGrays = VELADURA_GRAYS;
    const negGraysInv = VELADURA_GRAYS_INV;

    function getSegments(a, b, d, isInward = false) {
      if (d === 0) return [b];
      const dx = (b.x - a.x) / 3;
      const dy = (b.y - a.y) / 3;
      const pB = { x: a.x + dx, y: a.y + dy };
      const pD = { x: a.x + 2 * dx, y: a.y + 2 * dy };
      const cos60 = 0.5;
      const sin60 = (isInward ? 1 : -1) * Math.sqrt(3) / 2;
      const pC = {
        x: pB.x + (dx * cos60 - dy * sin60),
        y: pB.y + (dx * sin60 + dy * cos60)
      };
      return [
        ...getSegments(a, pB, d - 1, isInward),
        ...getSegments(pB, pC, d - 1, isInward),
        ...getSegments(pC, pD, d - 1, isInward),
        ...getSegments(pD, b, d - 1, isInward)
      ];
    }

    function getSquareSegments(a, b, d) {
      if (d === 0) return [b];
      const dx = (b.x - a.x) / 3;
      const dy = (b.y - a.y) / 3;
      const pB = { x: a.x + dx, y: a.y + dy };
      const pE = { x: a.x + 2 * dx, y: a.y + 2 * dy };
      const nx = -dy;
      const ny = dx;
      const pC = { x: pB.x + nx, y: pB.y + ny };
      const pD = { x: pE.x + nx, y: pE.y + ny };
      return [
        ...getSquareSegments(a, pB, d - 1),
        ...getSquareSegments(pB, pC, d - 1),
        ...getSquareSegments(pC, pD, d - 1),
        ...getSquareSegments(pD, pE, d - 1),
        ...getSquareSegments(pE, b, d - 1)
      ];
    }

    function getPolygonPoints(polyType, polyDepth, size) {
      if (polyType === "square") {
        const half = size / 2;
        const p1 = { x: -half, y: -half };
        const p2 = { x: half, y: -half };
        const p3 = { x: half, y: half };
        const p4 = { x: -half, y: half };
        return [
          p1,
          ...getSquareSegments(p1, p2, polyDepth),
          ...getSquareSegments(p2, p3, polyDepth),
          ...getSquareSegments(p3, p4, polyDepth),
          ...getSquareSegments(p4, p1, polyDepth)
        ];
      } else {
        const isInward = (polyType === "cesaro");
        const h = size * Math.sqrt(3) / 2;
        const p1 = { x: 0, y: -h * 2 / 3 };
        const p2 = { x: size / 2, y: h / 3 };
        const p3 = { x: -size / 2, y: h / 3 };
        return [
          p1,
          ...getSegments(p1, p2, polyDepth, isInward),
          ...getSegments(p2, p3, polyDepth, isInward),
          ...getSegments(p3, p1, polyDepth, isInward)
        ];
      }
    }

    const numLayers = (type === "nested") ? layers : 1;
    const baseSize = (type === "square") ? 1000 : 1380;

    for (let l = numLayers; l >= 1; l--) {
      ctx.save();
      const scale = (type === "nested") ? (l / numLayers) : 1.0;
      const rot = (type === "nested") ? ((l - 1) * 30 * Math.PI / 180) : 0;
      const currentSize = baseSize * scale;
      const rawPts = getPolygonPoints(type, depth, currentSize);

      // Rotar y calcular vectores normales y tangentes
      const pts = [];
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);
      for (let i = 0; i < rawPts.length; i++) {
        const rx = rawPts[i].x * cosR - rawPts[i].y * sinR;
        const ry = rawPts[i].x * sinR + rawPts[i].y * cosR;
        pts.push({ x: rx, y: ry });
      }

      for (let i = 0; i < pts.length; i++) {
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(pts.length - 1, i + 1)];
        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;
        pts[i].nx = -dy / len;
        pts[i].ny = dx / len;
        pts[i].tangAngle = Math.atan2(dy, dx);
      }

      // Asignar colores de capa y relleno
      let layerColor = inkColor;
      let layerFillColor = inkColor;

      if (style === "colors") {
        layerColor = palette[(l - 1) % palette.length];
        layerFillColor = layerColor;
      } else if (style === "grayscale") {
        if (state.viewMode === "cyanotype") {
          const a = (type === "nested") ? (0.16 + 0.12 * l) : 0.32;
          layerColor = isInv ? "#ffffff" : "#0d3153";
          layerFillColor = isInv ? `rgba(255, 255, 255, ${a})` : `rgba(13, 49, 83, ${a})`;
        } else {
          layerColor = isInv ? "#ffffff" : "#000000";
          layerFillColor = isInv ? negGraysInv[(l - 1) % negGraysInv.length] : negGrays[(l - 1) % negGrays.length];
        }
      } else if (style === "outline") {
        layerColor = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
        layerFillColor = "transparent";
      }

      // Relleno interior si aplica
      if (style !== "outline") {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.closePath();

        if (style === "gradient") {
          const grad = ctx.createRadialGradient(0, 0, 20, 0, 0, currentSize * 0.65);
          grad.addColorStop(0.00, palette[0]);
          grad.addColorStop(0.35, palette[1]);
          grad.addColorStop(0.70, palette[2]);
          grad.addColorStop(1.00, palette[3]);
          ctx.fillStyle = grad;
          ctx.globalAlpha = 0.55;
          ctx.fill();
        } else if (style === "colors") {
          ctx.fillStyle = layerFillColor;
          ctx.globalAlpha = (type === "nested") ? 0.35 : 0.50;
          ctx.fill();
        } else if (style === "grayscale") {
          ctx.fillStyle = layerFillColor;
          ctx.fill();
        }
        ctx.globalAlpha = 1.0;
      }

      // Trazo de contorno según strokeEffect
      if (strokeEffect === "ribbon") {
        ctx.beginPath();
        const first = pts[0];
        const angleDiff0 = first.tangAngle - Math.PI / 4;
        const w0 = Math.max(1.2, state.strokeWidth * (0.8 + 2.5 * Math.pow(Math.sin(angleDiff0), 2)));
        ctx.moveTo(first.x + first.nx * w0, first.y + first.ny * w0);

        for (let i = 1; i < pts.length; i++) {
          const pt = pts[i];
          const angleDiff = pt.tangAngle - Math.PI / 4;
          const w = Math.max(1.2, state.strokeWidth * (0.8 + 2.5 * Math.pow(Math.sin(angleDiff), 2)));
          ctx.lineTo(pt.x + pt.nx * w, pt.y + pt.ny * w);
        }
        for (let i = pts.length - 1; i >= 0; i--) {
          const pt = pts[i];
          const angleDiff = pt.tangAngle - Math.PI / 4;
          const w = Math.max(1.2, state.strokeWidth * (0.8 + 2.5 * Math.pow(Math.sin(angleDiff), 2)));
          ctx.lineTo(pt.x - pt.nx * w, pt.y - pt.ny * w);
        }
        ctx.closePath();

        if (style === "gradient") {
          const grad = ctx.createLinearGradient(-currentSize/2, -currentSize/2, currentSize/2, currentSize/2);
          grad.addColorStop(0.00, palette[0]);
          grad.addColorStop(0.33, palette[1]);
          grad.addColorStop(0.66, palette[2]);
          grad.addColorStop(1.00, palette[3]);
          ctx.fillStyle = grad;
        } else if (style === "grayscale") {
          ctx.fillStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : (isInv ? "#ffffff" : "#0d3153");
        } else {
          ctx.fillStyle = (style === "outline") ? (isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor) : layerColor;
        }
        ctx.fill();

      } else if (strokeEffect === "double_ribbon") {
        const ribbonW = Math.max(3.0, state.strokeWidth * 2.2);

        ctx.beginPath();
        ctx.moveTo(pts[0].x + pts[0].nx * ribbonW, pts[0].y + pts[0].ny * ribbonW);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x + pts[i].nx * ribbonW, pts[i].y + pts[i].ny * ribbonW);
        }
        for (let i = pts.length - 1; i >= 0; i--) {
          ctx.lineTo(pts[i].x - pts[i].nx * ribbonW, pts[i].y - pts[i].ny * ribbonW);
        }
        ctx.closePath();

        ctx.fillStyle = (style === "grayscale") ? layerFillColor : (style === "outline" ? "transparent" : layerColor);
        ctx.globalAlpha = (style === "outline") ? 0 : 0.25;
        ctx.fill();
        ctx.globalAlpha = 1.0;

        ctx.strokeStyle = (style === "outline" || style === "grayscale") ? (isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor) : layerColor;
        ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.75);

        ctx.beginPath();
        ctx.moveTo(pts[0].x + pts[0].nx * ribbonW, pts[0].y + pts[0].ny * ribbonW);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x + pts[i].nx * ribbonW, pts[i].y + pts[i].ny * ribbonW);
        }
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(pts[0].x - pts[0].nx * ribbonW, pts[0].y - pts[0].ny * ribbonW);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x - pts[i].nx * ribbonW, pts[i].y - pts[i].ny * ribbonW);
        }
        ctx.stroke();

      } else {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.closePath();

        if (style === "gradient") {
          const grad = ctx.createLinearGradient(-currentSize/2, -currentSize/2, currentSize/2, currentSize/2);
          grad.addColorStop(0.00, palette[0]);
          grad.addColorStop(0.33, palette[1]);
          grad.addColorStop(0.66, palette[2]);
          grad.addColorStop(1.00, palette[3]);
          ctx.strokeStyle = grad;
        } else if (style === "grayscale") {
          ctx.strokeStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : (isInv ? "#ffffff" : "#0d3153");
        } else {
          ctx.strokeStyle = (style === "outline") ? (isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor) : layerColor;
        }
        ctx.lineWidth = Math.max(1.5, state.strokeWidth * 1.2);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Algoritmo 1.2: Triángulo, Curvas y Tapices de Sierpinski
  // --------------------------------------------------------------------------
  function drawSierpinski(ctx, step, sierpinskiType, sierpinskiColorMode, sierpinskiStroke, sierpinskiStyle, inkColor, bgColor) {
    const depth = (step !== undefined && step !== null) ? Math.max(0, Math.min(parseInt(step, 10) - 1, 6)) : 0;
    const type = sierpinskiType || "triangle";
    const colorMode = sierpinskiColorMode || "depth";
    const strokeEffect = sierpinskiStroke || "ribbon";
    const style = sierpinskiStyle || "colors";

    const palette = getActivePalette("sierpinskiPalette");
    const isNegative = state.viewMode === "negative";
    const isInv = state.invert;

    // Colores base compartidos para veladuras cianotipia y negativo (DRY)
    const cyanoAlphas = CYANO_ALPHAS;
    const negGrays = VELADURA_GRAYS;
    const negGraysInv = VELADURA_GRAYS_INV;

    if (type === "arrowhead") {
      // Curva Flecha Unilínea de Sierpinski (Trazo continuo de cinta)
      const size = 1400;
      const order = Math.min(depth + 1, 7);
      let path = [];
      const dist = size / Math.pow(2, order);
      let angle = (order % 2 === 0) ? 0 : -Math.PI / 3;
      let currX = -size / 2;
      let currY = size * Math.sqrt(3) / 4;
      path.push({ x: currX, y: currY });

      function curveA(d) {
        if (d === 0) {
          currX += dist * Math.cos(angle);
          currY += dist * Math.sin(angle);
          path.push({ x: currX, y: currY });
          return;
        }
        curveB(d - 1);
        angle += Math.PI / 3;
        curveA(d - 1);
        angle += Math.PI / 3;
        curveB(d - 1);
      }

      function curveB(d) {
        if (d === 0) {
          currX += dist * Math.cos(angle);
          currY += dist * Math.sin(angle);
          path.push({ x: currX, y: currY });
          return;
        }
        curveA(d - 1);
        angle -= Math.PI / 3;
        curveB(d - 1);
        angle -= Math.PI / 3;
        curveA(d - 1);
      }

      if (order % 2 === 0) curveA(order);
      else curveB(order);

      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      path.forEach(p => {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      });
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;

      const pts = [];
      for (let i = 0; i < path.length; i++) {
        pts.push({ x: path[i].x - cx, y: path[i].y - cy });
      }

      for (let i = 0; i < pts.length; i++) {
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(pts.length - 1, i + 1)];
        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;
        pts[i].nx = -dy / len;
        pts[i].ny = dx / len;
        pts[i].tangAngle = Math.atan2(dy, dx);
      }

      ctx.save();
      let curveColor = inkColor;
      if (style === "colors") curveColor = palette[0];
      else if (style === "grayscale") {
        curveColor = (state.viewMode === "cyanotype") 
          ? (isInv ? "#ffffff" : "#0d3153")
          : (isInv ? "#ffffff" : "#000000");
      } else if (style === "outline") {
        curveColor = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
      }

      if (strokeEffect === "ribbon") {
        // Cinta caligráfica rellena — curvas Bézier suavizadas (método del punto medio)
        const computeSierpW = (pt) => {
          const ad = pt.tangAngle - Math.PI / 4;
          return Math.max(1.2, state.strokeWidth * (0.8 + 2.5 * Math.pow(Math.sin(ad), 2)));
        };
        const sTop = pts.map(pt => ({ x: pt.x + pt.nx * computeSierpW(pt), y: pt.y + pt.ny * computeSierpW(pt) }));
        const sBot = pts.map(pt => ({ x: pt.x - pt.nx * computeSierpW(pt), y: pt.y - pt.ny * computeSierpW(pt) }));

        ctx.beginPath();
        if (sTop.length >= 2) {
          ctx.moveTo(sTop[0].x, sTop[0].y);
          for (let i = 1; i < sTop.length - 1; i++) {
            ctx.quadraticCurveTo(sTop[i].x, sTop[i].y, (sTop[i].x + sTop[i + 1].x) / 2, (sTop[i].y + sTop[i + 1].y) / 2);
          }
          ctx.lineTo(sTop[sTop.length - 1].x, sTop[sTop.length - 1].y);
          const sbRev = sBot.slice().reverse();
          for (let i = 1; i < sbRev.length - 1; i++) {
            ctx.quadraticCurveTo(sbRev[i].x, sbRev[i].y, (sbRev[i].x + sbRev[i + 1].x) / 2, (sbRev[i].y + sbRev[i + 1].y) / 2);
          }
          if (sbRev.length > 0) ctx.lineTo(sbRev[sbRev.length - 1].x, sbRev[sbRev.length - 1].y);
        }
        ctx.closePath();

        if (style === "gradient") {
          const grad = ctx.createLinearGradient(-size/2, -size/2, size/2, size/2);
          grad.addColorStop(0.00, palette[0]);
          grad.addColorStop(0.33, palette[1]);
          grad.addColorStop(0.66, palette[2]);
          grad.addColorStop(1.00, palette[3]);
          ctx.fillStyle = grad;
        } else {
          ctx.fillStyle = curveColor;
        }
        ctx.fill();

      } else if (strokeEffect === "double_ribbon") {
        const ribbonW = Math.max(3.0, state.strokeWidth * 2.2);

        ctx.beginPath();
        ctx.moveTo(pts[0].x + pts[0].nx * ribbonW, pts[0].y + pts[0].ny * ribbonW);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x + pts[i].nx * ribbonW, pts[i].y + pts[i].ny * ribbonW);
        }
        for (let i = pts.length - 1; i >= 0; i--) {
          ctx.lineTo(pts[i].x - pts[i].nx * ribbonW, pts[i].y - pts[i].ny * ribbonW);
        }
        ctx.closePath();

        ctx.fillStyle = (style === "grayscale") ? (state.viewMode === "cyanotype" ? (isInv ? "rgba(255, 255, 255, 0.35)" : "rgba(13, 49, 83, 0.35)") : (isInv ? "#a1a1aa" : "#71717a")) : (style === "outline" ? "transparent" : curveColor);
        ctx.globalAlpha = (style === "outline") ? 0 : 0.25;
        ctx.fill();
        ctx.globalAlpha = 1.0;

        ctx.strokeStyle = (style === "outline" || style === "grayscale") ? (isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor) : curveColor;
        ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.75);

        ctx.beginPath();
        ctx.moveTo(pts[0].x + pts[0].nx * ribbonW, pts[0].y + pts[0].ny * ribbonW);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x + pts[i].nx * ribbonW, pts[i].y + pts[i].ny * ribbonW);
        }
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(pts[0].x - pts[0].nx * ribbonW, pts[0].y - pts[0].ny * ribbonW);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x - pts[i].nx * ribbonW, pts[i].y - pts[i].ny * ribbonW);
        }
        ctx.stroke();

      } else {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        if (style === "gradient") {
          const grad = ctx.createLinearGradient(-size/2, -size/2, size/2, size/2);
          grad.addColorStop(0.00, palette[0]);
          grad.addColorStop(0.33, palette[1]);
          grad.addColorStop(0.66, palette[2]);
          grad.addColorStop(1.00, palette[3]);
          ctx.strokeStyle = grad;
        } else {
          ctx.strokeStyle = curveColor;
        }
        ctx.lineWidth = Math.max(1.5, state.strokeWidth * 1.2);
        ctx.stroke();
      }
      ctx.restore();

    } else if (type === "carpet") {
      // Alfombra de Sierpinski 2D
      const carpetSize = 1350;
      const half = carpetSize / 2;

      function drawCarpetCell(x, y, sz, d) {
        if (d === 0) {
          ctx.beginPath();
          ctx.rect(x - sz/2, y - sz/2, sz, sz);
          let cellColor = inkColor;
          if (style === "colors") cellColor = palette[0];
          else if (style === "grayscale") {
            cellColor = (state.viewMode === "cyanotype") 
              ? (isInv ? "rgba(255, 255, 255, 0.40)" : "rgba(13, 49, 83, 0.40)")
              : (isInv ? "#a1a1aa" : "#71717a");
          } else if (style === "outline") {
            cellColor = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
          }

          if (style === "outline") {
            ctx.strokeStyle = cellColor;
            ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.9);
            ctx.stroke();
          } else {
            ctx.fillStyle = cellColor;
            ctx.fill();
            ctx.strokeStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
            ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.9);
            ctx.stroke();
          }
          return;
        }

        const sub = sz / 3;
        for (let r = -1; r <= 1; r++) {
          for (let c = -1; c <= 1; c++) {
            if (r === 0 && c === 0) {
              // Central
              if (style === "colors" || style === "gradient") {
                ctx.beginPath();
                ctx.rect(x + c * sub - sub/2, y + r * sub - sub/2, sub, sub);
                ctx.fillStyle = palette[d % palette.length];
                ctx.globalAlpha = 0.45;
                ctx.fill();
                ctx.globalAlpha = 1.0;
              } else if (style === "grayscale") {
                ctx.beginPath();
                ctx.rect(x + c * sub - sub/2, y + r * sub - sub/2, sub, sub);
                if (state.viewMode === "cyanotype") {
                  const a = cyanoAlphas[d % cyanoAlphas.length] * 0.55;
                  ctx.fillStyle = isInv ? `rgba(255, 255, 255, ${a})` : `rgba(13, 49, 83, ${a})`;
                } else {
                  ctx.fillStyle = isInv ? negGraysInv[d % negGraysInv.length] : negGrays[d % negGrays.length];
                }
                ctx.fill();
              }
            } else {
              drawCarpetCell(x + c * sub, y + r * sub, sub, d - 1);
            }
          }
        }
      }

      ctx.save();
      drawCarpetCell(0, 0, carpetSize, Math.min(depth, 4));
      ctx.restore();

    } else if (type === "mandala") {
      // Hexa-Mandala Fractal de 6 triángulos de Sierpinski
      const mandalaTriSize = 720;
      const h = mandalaTriSize * Math.sqrt(3) / 2;

      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate(i * Math.PI / 3);
        ctx.translate(0, -h / 2);

        const p1 = { x: 0, y: -h / 2 };
        const p2 = { x: mandalaTriSize / 2, y: h / 2 };
        const p3 = { x: -mandalaTriSize / 2, y: h / 2 };

        subdivideTriangle(ctx, p1, p2, p3, Math.min(depth, 4), style, colorMode, palette, isNegative, isInv, cyanoAlphas, negGrays, negGraysInv, inkColor, i);
        ctx.restore();
      }

    } else {
      // Triángulo Clásico de Sierpinski
      const size = 1500;
      const h = size * Math.sqrt(3) / 2;
      const p1 = { x: 0, y: -h / 2 };
      const p2 = { x: size / 2, y: h / 2 };
      const p3 = { x: -size / 2, y: h / 2 };

      subdivideTriangle(ctx, p1, p2, p3, depth, style, colorMode, palette, isNegative, isInv, cyanoAlphas, negGrays, negGraysInv, inkColor, 0);
    }
  }

  function subdivideTriangle(ctx, a, b, c, depth, style, colorMode, palette, isNegative, isInv, cyanoAlphas, negGrays, negGraysInv, inkColor, rotIndex = 0) {
    function recurse(pA, pB, pC, d, lobe = 0) {
      if (d === 0) {
        ctx.beginPath();
        ctx.moveTo(pA.x, pA.y);
        ctx.lineTo(pB.x, pB.y);
        ctx.lineTo(pC.x, pC.y);
        ctx.closePath();

        let triColor = inkColor;
        if (style === "colors" || style === "gradient") {
          if (colorMode === "lobes") {
            triColor = palette[(lobe + rotIndex) % palette.length];
          } else if (colorMode === "depth") {
            triColor = palette[(d + rotIndex) % palette.length];
          } else {
            triColor = palette[rotIndex % palette.length];
          }
        } else if (style === "grayscale") {
          if (state.viewMode === "cyanotype") {
            const a = cyanoAlphas[(lobe + rotIndex) % cyanoAlphas.length];
            triColor = isInv ? `rgba(255, 255, 255, ${a})` : `rgba(13, 49, 83, ${a})`;
          } else {
            triColor = isInv ? negGraysInv[(lobe + rotIndex) % negGraysInv.length] : negGrays[(lobe + rotIndex) % negGrays.length];
          }
        }

        if (style === "outline") {
          ctx.strokeStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
          ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.9);
          ctx.stroke();
        } else {
          ctx.fillStyle = triColor;
          ctx.fill();
          ctx.strokeStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
          ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.9);
          ctx.stroke();
        }
        return;
      }

      const ab = { x: (pA.x + pB.x) / 2, y: (pA.y + pB.y) / 2 };
      const bc = { x: (pB.x + pC.x) / 2, y: (pB.y + pC.y) / 2 };
      const ca = { x: (pC.x + pA.x) / 2, y: (pC.y + pA.y) / 2 };

      recurse(pA, ab, ca, d - 1, 0);
      recurse(ab, pB, bc, d - 1, 1);
      recurse(ca, bc, pC, d - 1, 2);
    }

    recurse(a, b, c, depth, 0);
  }

  // --------------------------------------------------------------------------
  // Algoritmo 1.3: Curva del Dragón & Mandalas de Pliegue
  // --------------------------------------------------------------------------
  function drawDragonCurve(ctx, step, dragonType, dragonAngle, dragonStroke, dragonStyle, inkColor, bgColor) {
    const depth = (step !== undefined && step !== null) ? Math.max(0, Math.min(parseInt(step, 10) - 1, 13)) : 0;
    const type = dragonType || "twin";
    const angleDeg = (dragonAngle !== undefined ? parseFloat(dragonAngle) : 90);
    const strokeEffect = dragonStroke || "ribbon";
    const style = dragonStyle || "colors";

    const palette = getActivePalette("dragonPalette");
    const isNegative = state.viewMode === "negative";
    const isInv = state.invert;

    // Colores base compartidos para veladuras cianotipia y negativo (DRY)
    const cyanoAlphas = CYANO_ALPHAS;
    const negGrays = VELADURA_GRAYS;
    const negGraysInv = VELADURA_GRAYS_INV;

    const isTerdragon = (type === "terdragon");
    const maxN = isTerdragon ? Math.min(depth, 8) : depth;
    let turns = [];

    if (isTerdragon) {
      for (let i = 0; i < maxN; i++) {
        let next = [];
        if (turns.length === 0) {
          next = [1, -1];
        } else {
          for (let j = 0; j < turns.length; j++) {
            next.push(turns[j]);
            next.push(1);
            next.push(-1);
          }
        }
        turns = next;
      }
    } else {
      for (let i = 0; i < maxN; i++) {
        let next = [...turns, 1];
        for (let j = turns.length - 1; j >= 0; j--) {
          next.push(turns[j] === 1 ? -1 : 1);
        }
        turns = next;
      }
    }

    let basePts;
    if (maxN === 0) {
      const L = 800;
      basePts = [{ x: -L / 2, y: 0 }, { x: L / 2, y: 0 }];
    } else {
      const angleRad = (angleDeg || 90) * Math.PI / 180;
      const segLen = 1450 / Math.pow(1.414, maxN);
      let currentAngle = -maxN * (angleRad / 2);
      let currX = 0, currY = 0;
      const rawPts = [{ x: 0, y: 0 }];
      let minX = 0, maxX = 0, minY = 0, maxY = 0;

      for (let i = 0; i < turns.length; i++) {
        currX += segLen * Math.cos(currentAngle);
        currY += segLen * Math.sin(currentAngle);
        rawPts.push({ x: currX, y: currY });
        if (currX < minX) minX = currX;
        if (currX > maxX) maxX = currX;
        if (currY < minY) minY = currY;
        if (currY > maxY) maxY = currY;
        currentAngle += turns[i] * (isTerdragon ? (2 * Math.PI / 3) : angleRad);
      }
      // Último tramo
      currX += segLen * Math.cos(currentAngle);
      currY += segLen * Math.sin(currentAngle);
      rawPts.push({ x: currX, y: currY });
      if (currX < minX) minX = currX;
      if (currX > maxX) maxX = currX;
      if (currY < minY) minY = currY;
      if (currY > maxY) maxY = currY;

      const midX = (minX + maxX) / 2;
      const midY = (minY + maxY) / 2;
      basePts = rawPts.map(p => ({ x: p.x - midX, y: p.y - midY }));
    }

    // Número de dragones entrelazados y sus ángulos de rotación
    let instances = [0];
    if (type === "twin") {
      instances = [0, Math.PI]; // Dos dragones entrelazados
    } else if (type === "quad") {
      instances = [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2]; // Cuatro dragones en flor
    } else if (type === "terdragon") {
      instances = [0, 2 * Math.PI / 3, 4 * Math.PI / 3]; // Tres terdragones
    }

    instances.forEach((rotAngle, idx) => {
      ctx.save();
      const cosA = Math.cos(rotAngle);
      const sinA = Math.sin(rotAngle);

      const pts = [];
      for (let i = 0; i < basePts.length; i++) {
        const rx = basePts[i].x * cosA - basePts[i].y * sinA;
        const ry = basePts[i].x * sinA + basePts[i].y * cosA;
        pts.push({ x: rx, y: ry });
      }

      for (let i = 0; i < pts.length; i++) {
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(pts.length - 1, i + 1)];
        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;
        pts[i].nx = -dy / len;
        pts[i].ny = dx / len;
        pts[i].tangAngle = Math.atan2(dy, dx);
      }

      let dragonColor = inkColor;
      if (style === "colors") {
        dragonColor = palette[idx % palette.length];
      } else if (style === "grayscale") {
        if (state.viewMode === "cyanotype") {
          const a = cyanoAlphas[idx % cyanoAlphas.length];
          dragonColor = isInv ? `rgba(255, 255, 255, ${a})` : `rgba(13, 49, 83, ${a})`;
        } else {
          dragonColor = isInv ? negGraysInv[idx % negGraysInv.length] : negGrays[idx % negGrays.length];
        }
      } else if (style === "outline") {
        dragonColor = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
      }

      if (strokeEffect === "ribbon") {
        // Cinta caligráfica rellena — curvas Bézier suavizadas (método del punto medio)
        const computeDragonW = (pt) => {
          const ad = pt.tangAngle - Math.PI / 4;
          return Math.max(1.2, state.strokeWidth * (0.8 + 2.5 * Math.pow(Math.sin(ad), 2)));
        };
        const dTop = pts.map(pt => ({ x: pt.x + pt.nx * computeDragonW(pt), y: pt.y + pt.ny * computeDragonW(pt) }));
        const dBot = pts.map(pt => ({ x: pt.x - pt.nx * computeDragonW(pt), y: pt.y - pt.ny * computeDragonW(pt) }));

        ctx.beginPath();
        if (dTop.length >= 2) {
          ctx.moveTo(dTop[0].x, dTop[0].y);
          for (let i = 1; i < dTop.length - 1; i++) {
            ctx.quadraticCurveTo(dTop[i].x, dTop[i].y, (dTop[i].x + dTop[i + 1].x) / 2, (dTop[i].y + dTop[i + 1].y) / 2);
          }
          ctx.lineTo(dTop[dTop.length - 1].x, dTop[dTop.length - 1].y);
          const dbRev = dBot.slice().reverse();
          for (let i = 1; i < dbRev.length - 1; i++) {
            ctx.quadraticCurveTo(dbRev[i].x, dbRev[i].y, (dbRev[i].x + dbRev[i + 1].x) / 2, (dbRev[i].y + dbRev[i + 1].y) / 2);
          }
          if (dbRev.length > 0) ctx.lineTo(dbRev[dbRev.length - 1].x, dbRev[dbRev.length - 1].y);
        }
        ctx.closePath();

        if (style === "gradient") {
          const grad = ctx.createLinearGradient(-600, -600, 600, 600);
          grad.addColorStop(0.00, palette[0]);
          grad.addColorStop(0.33, palette[1]);
          grad.addColorStop(0.66, palette[2]);
          grad.addColorStop(1.00, palette[3]);
          ctx.fillStyle = grad;
        } else {
          ctx.fillStyle = dragonColor;
        }
        ctx.fill();

      } else if (strokeEffect === "double_ribbon") {
        const ribbonW = Math.max(3.0, state.strokeWidth * 2.2);

        ctx.beginPath();
        ctx.moveTo(pts[0].x + pts[0].nx * ribbonW, pts[0].y + pts[0].ny * ribbonW);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x + pts[i].nx * ribbonW, pts[i].y + pts[i].ny * ribbonW);
        }
        for (let i = pts.length - 1; i >= 0; i--) {
          ctx.lineTo(pts[i].x - pts[i].nx * ribbonW, pts[i].y - pts[i].ny * ribbonW);
        }
        ctx.closePath();

        ctx.fillStyle = (style === "grayscale") ? dragonColor : (style === "outline" ? "transparent" : dragonColor);
        ctx.globalAlpha = (style === "outline") ? 0 : 0.25;
        ctx.fill();
        ctx.globalAlpha = 1.0;

        ctx.strokeStyle = (style === "outline" || style === "grayscale") ? (isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor) : dragonColor;
        ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.75);

        ctx.beginPath();
        ctx.moveTo(pts[0].x + pts[0].nx * ribbonW, pts[0].y + pts[0].ny * ribbonW);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x + pts[i].nx * ribbonW, pts[i].y + pts[i].ny * ribbonW);
        }
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(pts[0].x - pts[0].nx * ribbonW, pts[0].y - pts[0].ny * ribbonW);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x - pts[i].nx * ribbonW, pts[i].y - pts[i].ny * ribbonW);
        }
        ctx.stroke();

      } else {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
        }
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        if (style === "gradient") {
          const grad = ctx.createLinearGradient(-600, -600, 600, 600);
          grad.addColorStop(0.00, palette[0]);
          grad.addColorStop(0.33, palette[1]);
          grad.addColorStop(0.66, palette[2]);
          grad.addColorStop(1.00, palette[3]);
          ctx.strokeStyle = grad;
        } else {
          ctx.strokeStyle = dragonColor;
        }
        ctx.lineWidth = Math.max(1.5, state.strokeWidth * 1.2);
        ctx.stroke();
      }

      ctx.restore();
    });
  }

  // --------------------------------------------------------------------------
  // Algoritmo 4.1: Helecho de Barnsley (Sistemas de Funciones Iteradas / Caos)
  // --------------------------------------------------------------------------
  function drawBarnsleyFern(ctx, step, fernType, fernStyle, fernParticle, inkColor, bgColor) {
    const type = fernType || "classic";
    const style = fernStyle || "colors";
    const particle = fernParticle || "soft_dots";
    const palette = getActivePalette("fernPalette");
    const isNegative = (state.viewMode === "negative");
    const isInv = state.invert;

    const ptCounts = [2500, 10000, 30000, 70000, 140000, 260000, 450000, 750000];
    const totalPoints = ptCounts[Math.min(Math.max(1, step) - 1, ptCounts.length - 1)] || 70000;

    // Coeficientes de matrices afines: [a, b, c, d, e, f, p]
    let transforms;
    if (type === "culcita") {
      // Helecho de Culcita (Culcita macrocarpa - Fragas do Eume)
      transforms = [
        [0.00,  0.00,  0.00,  0.25, 0.0, -0.4, 0.02],
        [0.85,  0.02, -0.02,  0.83, 0.0,  1.0, 0.84],
        [0.09, -0.28,  0.30,  0.11, 0.0,  0.2, 0.07],
        [-0.09, 0.28,  0.30,  0.11, 0.0,  0.2, 0.07]
      ];
    } else if (type === "mutant") {
      // Helecho Leptosporangiado esbelto
      transforms = [
        [0.00,  0.00,  0.00,  0.20, 0.0,  0.0, 0.01],
        [0.90,  0.02, -0.02,  0.90, 0.0,  1.8, 0.87],
        [0.15, -0.22,  0.20,  0.18, 0.0,  1.2, 0.06],
        [-0.15, 0.22,  0.20,  0.18, 0.0,  0.6, 0.06]
      ];
    } else if (type === "cycloid") {
      // Árbol/Helecho Cíclico en espiral
      transforms = [
        [0.00,  0.00,  0.00,  0.20, 0.0,  0.0, 0.01],
        [0.84,  0.03, -0.03,  0.84, 0.0,  1.6, 0.85],
        [0.20, -0.26,  0.23,  0.22, 0.0,  1.6, 0.07],
        [-0.15, 0.28,  0.26,  0.24, 0.0,  0.44, 0.07]
      ];
    } else {
      // Clásico Barnsley (Black Spleenwort / Asplenium)
      transforms = [
        [0.00,  0.00,  0.00,  0.16, 0.0,  0.0, 0.01],
        [0.85,  0.04, -0.04,  0.85, 0.0,  1.6, 0.85],
        [0.20, -0.26,  0.23,  0.22, 0.0,  1.6, 0.07],
        [-0.15, 0.28,  0.26,  0.24, 0.0,  0.44, 0.07]
      ];
    }

    // Generador pseudoaleatorio determinista LCG para estabilidad visual (DRY)
    const rnd = createLCG(987654321);

    // Color base para modo veladura/densidad
    let veladuraColor;
    if (state.viewMode === "cyanotype") {
      veladuraColor = isInv ? "rgba(255, 255, 255, 0.25)" : "rgba(13, 49, 83, 0.25)";
    } else {
      veladuraColor = isInv ? "rgba(244, 244, 245, 0.32)" : "rgba(39, 39, 42, 0.32)";
    }

    function getGradientColor(frac) {
      return getMultiPaletteColor(palette, frac);
    }

    let x = 0, y = 0;
    const scale = 230;
    const dotR = Math.max(1.4, state.strokeWidth * 1.15);
    const sporeSize = Math.max(2.0, state.strokeWidth * 1.4);

    ctx.save();

    for (let i = 0; i < totalPoints; i++) {
      const rVal = rnd();
      let tIdx = 0;
      if (rVal < transforms[0][6]) tIdx = 0;
      else if (rVal < transforms[0][6] + transforms[1][6]) tIdx = 1;
      else if (rVal < transforms[0][6] + transforms[1][6] + transforms[2][6]) tIdx = 2;
      else tIdx = 3;

      const t = transforms[tIdx];
      const nx = t[0] * x + t[1] * y + t[4];
      const ny = t[2] * x + t[3] * y + t[5];
      const prevX = x, prevY = y;
      x = nx;
      y = ny;

      // Descartar primeros 25 puntos de estabilización
      if (i > 25) {
        // En Barnsley clásico, y va de 0 a 10 aprox, y x de -2.5 a 2.5
        // Restar 5.0 a Y centra verticalmente la planta en (0, 0)
        const cx = x * scale;
        const cy = -(y - 5.0) * scale;

        // Asignar color de punto
        let ptColor;
        if (style === "colors") {
          ptColor = palette[tIdx % palette.length];
        } else if (style === "gradient") {
          ptColor = getGradientColor(y / 10.0);
        } else if (style === "density") {
          ptColor = veladuraColor;
        } else {
          ptColor = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
        }

        ctx.fillStyle = ptColor;
        ctx.strokeStyle = ptColor;

        if (particle === "soft_dots") {
          ctx.beginPath();
          ctx.arc(cx, cy, dotR, 0, 2 * Math.PI);
          ctx.fill();
        } else if (particle === "needles") {
          const dx = (x - prevX) * scale * 0.12;
          const dy = -(y - prevY) * scale * 0.12;
          ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.8);
          ctx.beginPath();
          ctx.moveTo(cx - dx, cy - dy);
          ctx.lineTo(cx + dx, cy + dy);
          ctx.stroke();
        } else {
          // fine_spores
          ctx.fillRect(cx - sporeSize / 2, cy - sporeSize / 2, sporeSize, sporeSize);
        }
      }
    }

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Algoritmo 4.2: Árbol Fractal & Ramificación Viva
  // --------------------------------------------------------------------------
  function drawFractalTree(ctx, step, angleDeg, ratio, treeType, treeFoliage, treeStroke, treeStyle, inkColor, bgColor) {
    const baseAngle = (angleDeg !== undefined ? parseFloat(angleDeg) : 28) * Math.PI / 180;
    const branchRatio = ratio !== undefined ? parseFloat(ratio) : 0.72;
    const type = treeType || "organic";
    const foliage = treeFoliage || "leaves";
    const strokeEffect = treeStroke || "tapered";
    const style = treeStyle || "colors";

    const palette = getActivePalette("treePalette");
    const isNegative = (state.viewMode === "negative");
    const isInv = state.invert;

    const startLen = 390;

    // Colores base compartidos para veladuras cianotipia y negativo (DRY)
    const cyanoAlphas = CYANO_ALPHAS;
    const negGrays = VELADURA_GRAYS;
    const negGraysInv = VELADURA_GRAYS_INV;

    function getBranchColor(d, currentY) {
      if (style === "colors") {
        return palette[d % palette.length];
      } else if (style === "gradient") {
        const frac = Math.max(0, Math.min(1, (-currentY) / 1400));
        return getMultiPaletteColor(palette, frac);
      } else if (style === "grayscale") {
        if (state.viewMode === "cyanotype") {
          const a = cyanoAlphas[d % cyanoAlphas.length];
          return isInv ? `rgba(255, 255, 255, ${a})` : `rgba(13, 49, 83, ${a})`;
        } else {
          return isInv ? negGraysInv[d % negGraysInv.length] : negGrays[d % negGrays.length];
        }
      } else {
        return isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
      }
    }

    if (step === 1) {
      ctx.save();
      ctx.translate(0, 760);
      const branchColor = getBranchColor(0, 0);
      ctx.strokeStyle = branchColor;
      ctx.fillStyle = branchColor;
      ctx.lineWidth = Math.max(2.5, state.strokeWidth * 2.2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -startLen);
      ctx.stroke();

      if (foliage !== "none") {
        ctx.beginPath();
        ctx.arc(0, -startLen, 12, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    const depth = (step !== undefined && step !== null) ? Math.max(1, Math.min(parseInt(step, 10) - 1, 9)) : 1;

    ctx.save();
    // Centrar base del tronco verticalmente
    ctx.translate(0, 760);

    function drawBranch(len, currentDepth, maxD, totalY = 0) {
      const branchColor = getBranchColor(maxD - currentDepth, totalY);
      ctx.strokeStyle = branchColor;
      ctx.fillStyle = branchColor;

      // Cálculo de grosor cónico según ley de Leonardo da Vinci
      let w;
      if (strokeEffect === "tapered") {
        w = Math.max(1.4, state.strokeWidth * Math.pow(1.30, currentDepth) * 1.6);
      } else if (strokeEffect === "ribbon") {
        w = Math.max(1.5, state.strokeWidth * (0.8 + 1.8 * Math.pow(Math.sin(currentDepth * 0.8), 2)));
      } else {
        w = Math.max(1.8, state.strokeWidth * 1.5);
      }
      ctx.lineWidth = w;

      // Dibujar la rama
      ctx.beginPath();
      ctx.moveTo(0, 0);

      if (type === "organic") {
        // Curvatura natural suave en S o arqueada
        const bend = (currentDepth % 2 === 0 ? 1 : -1) * (len * 0.12);
        ctx.quadraticCurveTo(bend, -len * 0.55, 0, -len);
      } else if (type === "weeping") {
        // Sauce llorón: curvatura arqueada hacia abajo
        const droop = (maxD - currentDepth > 1) ? (len * 0.22) : 0;
        ctx.quadraticCurveTo(droop, -len * 0.7, 0, -len);
      } else {
        ctx.lineTo(0, -len);
      }
      ctx.stroke();

      // Si llegamos al ápice terminal
      if (currentDepth === 0) {
        if (foliage !== "none") {
          drawFoliageTip(len, maxD, totalY);
        }
        return;
      }

      ctx.save();
      ctx.translate(0, -len);

      const nextLen = len * branchRatio;
      const nextY = totalY - len;

      if (type === "canopy" && currentDepth <= 3) {
        // Árbol con copa trifurcada
        // Rama izquierda
        ctx.save();
        ctx.rotate(-baseAngle * 1.05);
        drawBranch(nextLen, currentDepth - 1, maxD, nextY);
        ctx.restore();

        // Rama central
        ctx.save();
        ctx.rotate((currentDepth % 2 === 0 ? 0.05 : -0.05));
        drawBranch(nextLen * 0.90, currentDepth - 1, maxD, nextY);
        ctx.restore();

        // Rama derecha
        ctx.save();
        ctx.rotate(baseAngle * 1.05);
        drawBranch(nextLen, currentDepth - 1, maxD, nextY);
        ctx.restore();

      } else if (type === "weeping") {
        // Sauce llorón: mayor inclinación angular
        ctx.save();
        ctx.rotate(baseAngle * 1.25);
        drawBranch(nextLen, currentDepth - 1, maxD, nextY);
        ctx.restore();

        ctx.save();
        ctx.rotate(-baseAngle * 1.25);
        drawBranch(nextLen, currentDepth - 1, maxD, nextY);
        ctx.restore();

      } else {
        // Rama derecha
        ctx.save();
        const angR = (type === "organic") ? (baseAngle * (0.92 + 0.15 * Math.sin(currentDepth))) : baseAngle;
        ctx.rotate(angR);
        drawBranch(nextLen, currentDepth - 1, maxD, nextY);
        ctx.restore();

        // Rama izquierda
        ctx.save();
        const angL = (type === "organic") ? (-baseAngle * (0.95 + 0.12 * Math.cos(currentDepth))) : -baseAngle;
        ctx.rotate(angL);
        drawBranch(nextLen, currentDepth - 1, maxD, nextY);
        ctx.restore();
      }

      ctx.restore();
    }

    function drawFoliageTip(len, maxD, totalY) {
      const folColor = (style === "colors" || style === "gradient") ? palette[(maxD + 1) % palette.length] : getBranchColor(maxD, totalY);
      ctx.fillStyle = folColor;
      ctx.strokeStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
      ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.7);

      ctx.save();
      ctx.translate(0, -len);

      if (foliage === "leaves") {
        // Hojas lanceoladas botánicas translúcidas
        const leafL = Math.max(14, 38 - maxD * 2.2);
        const leafW = leafL * 0.45;

        // Hoja izquierda
        ctx.save();
        ctx.rotate(-Math.PI / 4);
        ctx.beginPath();
        ctx.ellipse(0, -leafL * 0.5, leafW * 0.5, leafL * 0.5, 0, 0, 2 * Math.PI);
        if (style === "grayscale") {
          ctx.fillStyle = (state.viewMode === "cyanotype") ? (isInv ? "rgba(255, 255, 255, 0.40)" : "rgba(13, 49, 83, 0.40)") : (isInv ? "#a1a1aa" : "#71717a");
        } else if (style !== "outline") {
          ctx.globalAlpha = 0.65;
        }
        ctx.fill();
        ctx.globalAlpha = 1.0;
        ctx.stroke();
        ctx.restore();

        // Hoja derecha
        ctx.save();
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.ellipse(0, -leafL * 0.5, leafW * 0.5, leafL * 0.5, 0, 0, 2 * Math.PI);
        if (style === "grayscale") {
          ctx.fillStyle = (state.viewMode === "cyanotype") ? (isInv ? "rgba(255, 255, 255, 0.40)" : "rgba(13, 49, 83, 0.40)") : (isInv ? "#a1a1aa" : "#71717a");
        } else if (style !== "outline") {
          ctx.globalAlpha = 0.65;
        }
        ctx.fill();
        ctx.globalAlpha = 1.0;
        ctx.stroke();
        ctx.restore();

      } else if (foliage === "blossom") {
        // Floración de cerezo (Sakura)
        const flowerR = Math.max(9, 24 - maxD * 1.5);
        const numPetals = 5;
        for (let p = 0; p < numPetals; p++) {
          const pAngle = (p * 2 * Math.PI) / numPetals;
          ctx.save();
          ctx.rotate(pAngle);
          ctx.beginPath();
          ctx.ellipse(0, -flowerR * 0.65, flowerR * 0.42, flowerR * 0.55, 0, 0, 2 * Math.PI);
          if (style === "grayscale") {
            ctx.fillStyle = (state.viewMode === "cyanotype") ? (isInv ? "rgba(255, 255, 255, 0.45)" : "rgba(13, 49, 83, 0.45)") : (isInv ? "#d4d4d8" : "#52525b");
          } else if (style !== "outline") {
            ctx.globalAlpha = 0.75;
          }
          ctx.fill();
          ctx.globalAlpha = 1.0;
          ctx.stroke();
          ctx.restore();
        }
        // Centro de la flor
        ctx.beginPath();
        ctx.arc(0, 0, flowerR * 0.28, 0, 2 * Math.PI);
        ctx.fillStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
        ctx.fill();

      } else if (foliage === "berries") {
        // Bayas silvestres / frutos esféricos
        const berryR = Math.max(5, 12 - maxD * 0.8);
        const offsets = [{ x: -berryR, y: -berryR }, { x: berryR, y: -berryR }, { x: 0, y: -berryR * 1.8 }];
        offsets.forEach(off => {
          ctx.beginPath();
          ctx.arc(off.x, off.y, berryR, 0, 2 * Math.PI);
          if (style === "grayscale") {
            ctx.fillStyle = (state.viewMode === "cyanotype") ? (isInv ? "rgba(255, 255, 255, 0.65)" : "rgba(13, 49, 83, 0.65)") : (isInv ? "#f4f4f5" : "#27272a");
          } else if (style !== "outline") {
            ctx.globalAlpha = 0.85;
          }
          ctx.fill();
          ctx.globalAlpha = 1.0;
          ctx.stroke();
        });
      }

      ctx.restore();
    }

    drawBranch(startLen, depth, depth, 0);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Algoritmo 4.3: Planta L-System (Lindenmayer & Atkins)
  // --------------------------------------------------------------------------
  function drawLSystemPlant(ctx, step, lsystemType, lsystemFoliage, lsystemStroke, lsystemStyle, inkColor, bgColor) {
    const type = lsystemType || "plant";
    const foliage = lsystemFoliage || "leaves";
    const strokeEffect = lsystemStroke || "tapered";
    const style = lsystemStyle || "colors";

    const palette = getActivePalette("lsystemPalette");
    const isNegative = (state.viewMode === "negative");
    const isInv = state.invert;

    // Colores base compartidos para veladuras cianotipia y negativo (DRY)
    const cyanoAlphas = CYANO_ALPHAS;
    const negGrays = VELADURA_GRAYS;
    const negGraysInv = VELADURA_GRAYS_INV;

    function getLSystemColor(d) {
      if (style === "colors") {
        return palette[d % palette.length];
      } else if (style === "gradient") {
        return getMultiPaletteColor(palette, Math.min(1, d / 6));
      } else if (style === "grayscale") {
        if (state.viewMode === "cyanotype") {
          const a = cyanoAlphas[d % cyanoAlphas.length];
          return isInv ? `rgba(255, 255, 255, ${a})` : `rgba(13, 49, 83, ${a})`;
        } else {
          return isInv ? negGraysInv[d % negGraysInv.length] : negGrays[d % negGrays.length];
        }
      } else {
        return isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
      }
    }

    let startY = 750;
    if (step === 1) {
      ctx.save();
      ctx.translate(0, startY);
      const strokeCol = getLSystemColor(0);
      ctx.strokeStyle = strokeCol;
      ctx.fillStyle = strokeCol;
      ctx.lineWidth = Math.max(2.5, state.strokeWidth * 2.5);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -380);
      ctx.stroke();

      if (foliage !== "none") {
        ctx.beginPath();
        ctx.ellipse(0, -395, 14, 22, 0, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    const depth = (step !== undefined && step !== null) ? Math.max(1, Math.min(parseInt(step, 10) - 1, 5)) : 1;

    // Configuración de gramáticas formales
    let axiom = "X";
    let rules = {};
    let angleRad = 25 * Math.PI / 180;
    let baseLen = 1000;
    let lenScale = 2.0;

    if (type === "bush") {
      // Arbusto fractal denso
      axiom = "F";
      rules = { "F": "FF+[+F-F-F]-[-F+F+F]" };
      angleRad = 22.5 * Math.PI / 180;
      baseLen = 850;
      lenScale = 2.1;
      startY = 740;
    } else if (type === "weed") {
      // Hierba espigada / alga marina
      axiom = "F";
      rules = { "F": "F[+F]F[-F]F" };
      angleRad = 25.7 * Math.PI / 180;
      baseLen = 1000;
      lenScale = 2.35;
      startY = 760;
    } else if (type === "flower") {
      // Rama con inflorescencias
      axiom = "X";
      rules = { "X": "F-[[X]+X]+F[+FX]-X", "F": "FF" };
      angleRad = 22.5 * Math.PI / 180;
      baseLen = 950;
      lenScale = 1.95;
      startY = 750;
    } else if (type === "algae") {
      // Alga marina filamentosa de Anna Atkins
      axiom = "X";
      rules = { "X": "F[+X][-X]FX", "F": "FF" };
      angleRad = 27 * Math.PI / 180;
      baseLen = 950;
      lenScale = 1.95;
      startY = 750;
    } else {
      // Planta Botánica Clásica de Lindenmayer
      axiom = "X";
      rules = { "X": "F+[[X]-X]-F[-FX]+X", "F": "FF" };
      angleRad = 25 * Math.PI / 180;
      baseLen = 1050;
      lenScale = 1.95;
      startY = 750;
    }

    // Expandir gramática formal
    let str = axiom;
    for (let i = 0; i < depth; i++) {
      let nextStr = "";
      for (let ch of str) {
        nextStr += rules[ch] || ch;
      }
      str = nextStr;
    }

    const segLen = baseLen / Math.pow(lenScale, depth);

    ctx.save();
    ctx.translate(0, startY);

    let branchDepth = 0;

    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      if (ch === "F") {
        const strokeCol = getLSystemColor(branchDepth);
        ctx.strokeStyle = strokeCol;
        ctx.fillStyle = strokeCol;

        let w;
        if (strokeEffect === "tapered") {
          w = Math.max(1.2, state.strokeWidth * Math.pow(0.80, branchDepth) * 2.8);
        } else if (strokeEffect === "ribbon") {
          w = Math.max(1.3, state.strokeWidth * (0.8 + 1.6 * Math.pow(Math.sin(branchDepth * 0.9), 2)));
        } else {
          w = Math.max(1.5, state.strokeWidth * 1.2);
        }
        ctx.lineWidth = w;

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -segLen);
        ctx.stroke();

        ctx.translate(0, -segLen);

      } else if (ch === "+") {
        ctx.rotate(angleRad);
      } else if (ch === "-") {
        ctx.rotate(-angleRad);
      } else if (ch === "[") {
        ctx.save();
        branchDepth++;
      } else if (ch === "]") {
        ctx.restore();
        branchDepth = Math.max(0, branchDepth - 1);
      } else if (ch === "X") {
        // Brote botánico o foliolo en el nodo
        if (foliage === "leaves") {
          const leafL = Math.max(8, segLen * 1.4);
          const leafW = leafL * 0.42;
          const leafColor = (style === "colors" || style === "gradient") ? palette[(branchDepth + 1) % palette.length] : getLSystemColor(branchDepth);

          ctx.save();
          ctx.fillStyle = leafColor;
          ctx.strokeStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
          ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.7);

          ctx.beginPath();
          ctx.ellipse(0, -leafL * 0.45, leafW * 0.5, leafL * 0.5, 0, 0, 2 * Math.PI);
          if (style === "grayscale") {
            ctx.fillStyle = (state.viewMode === "cyanotype") ? (isInv ? "rgba(255, 255, 255, 0.40)" : "rgba(13, 49, 83, 0.40)") : (isInv ? "#a1a1aa" : "#71717a");
          } else if (style !== "outline") {
            ctx.globalAlpha = 0.65;
          }
          ctx.fill();
          ctx.globalAlpha = 1.0;
          ctx.stroke();
          ctx.restore();

        } else if (foliage === "dots") {
          const dotR = Math.max(3.5, segLen * 0.55);
          const dotColor = (style === "colors" || style === "gradient") ? palette[(branchDepth + 1) % palette.length] : getLSystemColor(branchDepth);

          ctx.save();
          ctx.fillStyle = dotColor;
          ctx.strokeStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
          ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.7);

          ctx.beginPath();
          ctx.arc(0, 0, dotR, 0, 2 * Math.PI);
          if (style === "grayscale") {
            ctx.fillStyle = (state.viewMode === "cyanotype") ? (isInv ? "rgba(255, 255, 255, 0.55)" : "rgba(13, 49, 83, 0.55)") : (isInv ? "#d4d4d8" : "#52525b");
          } else if (style !== "outline") {
            ctx.globalAlpha = 0.80;
          }
          ctx.fill();
          ctx.globalAlpha = 1.0;
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    ctx.restore();
  }

    // --------------------------------------------------------------------------
  // Algoritmo 3.1: Curvas Espirográficas (Hipotrocoides, Epitrocoides y Guilloché)
  // --------------------------------------------------------------------------
  function drawSpirograph(ctx, step, R_param, r_param, d_param, spiroType, spiroPens, spiroStroke, spiroStyle, inkColor, bgColor) {
    const R_val = R_param || 240;
    const r_val = r_param || 68;
    const d_val = d_param || 110;
    const type = spiroType || "hypo";
    const pensCount = parseInt(spiroPens || "3", 10);
    const strokeEffect = spiroStroke || "ribbon";
    const style = spiroStyle || "colors";

    const R = R_val * 3.5;
    const r = r_val * 3.5;

    // Calcular MCM y número de revoluciones completas para cerrar la curva exactamente
    function gcd(a, b) {
      return b === 0 ? a : gcd(b, a % b);
    }
    const g = gcd(Math.round(R), Math.round(r));
    const totalRevolutions = Math.min(80, Math.round(r) / g);
    const maxTheta = totalRevolutions * 2 * Math.PI;

    // Progresión didáctica de pasos:
    // Paso 1: 1 pluma elemental cerrada (la curva base perfecta sin extremos abiertos)
    // Pasos 2 a 4: Incorporación progresiva de las plumas seleccionadas (1 a pensCount)
    // Pasos 5 a 10: Rosetón Guilloché armónico concéntrico (orificios áureos interiores y muaré)
    const basePens = (step === 1) ? 1 : Math.min(step, pensCount);
    const extraHarmonics = (step > 4) ? (step - 4) : 0;
    const totalCurves = basePens + extraHarmonics;

    // Cada curva recorre su ciclo completo para garantizar que el lazo esté siempre cerrado
    const currentTheta = maxTheta;

    const isEpi = (type === "epi");
    const sumDiff = isEpi ? (R + r) : (R - r);
    const ratio = sumDiff / r;

    // Obtener paleta cromática activa
    const palette = getActivePalette("spiroPalette");
    const isCyano = (state.viewMode === "cyanotype");
    const isNegative = (state.viewMode === "negative");
    const isInv = state.invert;

    // Alphas y grises compartidos para modo veladuras en cianotipia (DRY)
    const cyanoAlphas = CYANO_ALPHAS;
    const negGrays = VELADURA_GRAYS;
    const negGraysInv = VELADURA_GRAYS_INV;

    // Factor de escala automático para que quepa perfectamente en el lienzo
    const maxExtent = sumDiff + (d_val * 3.5);
    const autoScale = (maxExtent > 850) ? (850 / maxExtent) : 1.0;

    // Aro de guía espirográfico exterior sutil (Corona fija de rodadura)
    if (step >= 1) {
      ctx.save();
      const ringRadius = (isEpi ? R : R) * autoScale;
      ctx.beginPath();
      ctx.arc(0, 0, ringRadius, 0, 2 * Math.PI);
      ctx.strokeStyle = (style === "outline" || style === "grayscale") 
        ? (isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor)
        : palette[0];
      ctx.lineWidth = Math.max(0.8, state.strokeWidth * 0.55);
      ctx.globalAlpha = 0.22;
      ctx.stroke();
      ctx.globalAlpha = 1.0;
      ctx.restore();
    }

    for (let p = 0; p < totalCurves; p++) {
      // Configuración de pluma / orificio / desfase
      let d, phase;
      if (p < basePens) {
        // Plumas base principales
        d = (type === "guilloche") ? (d_val * 3.5) : (d_val * 3.5 * (1 - 0.16 * p));
        phase = (type === "guilloche") ? (p * 2 * Math.PI / pensCount) : (p * Math.PI / 36);
      } else {
        // Capas armónicas adicionales de Guilloquí en resonancia áurea
        const hIdx = p - basePens + 1;
        d = d_val * 3.5 * Math.pow(0.80, hIdx);
        phase = (type === "guilloche") ? (hIdx * Math.PI / (pensCount * 2)) : (hIdx * Math.PI / 18);
      }

      // dTheta adaptativo: garantiza ≥300 puntos por oscilación de la curva base
      const freqFactor = Math.max(1, Math.abs(ratio));
      const dTheta = Math.min(0.005, (2 * Math.PI) / (300 * freqFactor));
      const pts = [];

      const addPt = (theta) => {
        const t = theta + phase;
        let x, y;
        if (isEpi) {
          x = (sumDiff * Math.cos(t) - d * Math.cos(ratio * t)) * autoScale;
          y = (sumDiff * Math.sin(t) - d * Math.sin(ratio * t)) * autoScale;
        } else {
          x = (sumDiff * Math.cos(t) + d * Math.cos(ratio * t)) * autoScale;
          y = (sumDiff * Math.sin(t) - d * Math.sin(ratio * t)) * autoScale;
        }

        const dx = isEpi ? (-sumDiff * Math.sin(t) + d * ratio * Math.sin(ratio * t)) : (-sumDiff * Math.sin(t) - d * ratio * Math.sin(ratio * t));
        const dy = isEpi ? (sumDiff * Math.cos(t) - d * ratio * Math.cos(ratio * t)) : (sumDiff * Math.cos(t) - d * ratio * Math.cos(ratio * t));
        const speed = Math.hypot(dx, dy) || 1;
        const nx = -dy / speed;
        const ny = dx / speed;
        const tangAngle = Math.atan2(dy, dx);

        pts.push({ x, y, nx, ny, tangAngle, frac: theta / maxTheta });
      };

      for (let theta = 0; theta < currentTheta; theta += dTheta) {
        addPt(theta);
      }
      // Punto final exacto en currentTheta (cierra al milímetro con theta = 0)
      addPt(currentTheta);

      if (pts.length < 2) continue;

      // Color para la pluma / capa
      let penColor = palette[p % palette.length];
      if (style === "grayscale") {
        if (isCyano) {
          const a = cyanoAlphas[p % cyanoAlphas.length];
          penColor = isInv ? `rgba(255, 255, 255, ${a})` : `rgba(13, 49, 83, ${a})`;
        } else {
          penColor = isInv ? negGraysInv[p % negGraysInv.length] : negGrays[p % negGrays.length];
        }
      } else if (style === "outline") {
        penColor = (isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor);
      }

      ctx.save();

      if (strokeEffect === "ribbon") {
        // Trazado de cinta caligráfica rellena — curvas Bézier suavizadas (método del punto medio)
        const computeW = (pt) => {
          const ad = pt.tangAngle - Math.PI / 4;
          return Math.max(1.2, state.strokeWidth * (0.8 + 2.4 * Math.pow(Math.sin(ad), 2)));
        };

        // Construir arrays de vértices desplazados en ambas orillas de la cinta
        const top = pts.map(pt => ({ x: pt.x + pt.nx * computeW(pt), y: pt.y + pt.ny * computeW(pt) }));
        const bot = pts.map(pt => ({ x: pt.x - pt.nx * computeW(pt), y: pt.y - pt.ny * computeW(pt) }));

        // Función auxiliar: trazar curva suave (Catmull-Rom → Bézier de punto medio)
        const smoothPath = (verts) => {
          if (verts.length < 2) return;
          ctx.moveTo(verts[0].x, verts[0].y);
          for (let i = 1; i < verts.length - 1; i++) {
            const mx = (verts[i].x + verts[i + 1].x) / 2;
            const my = (verts[i].y + verts[i + 1].y) / 2;
            ctx.quadraticCurveTo(verts[i].x, verts[i].y, mx, my);
          }
          ctx.lineTo(verts[verts.length - 1].x, verts[verts.length - 1].y);
        };

        ctx.beginPath();
        smoothPath(top);
        // Recorrer orilla inferior en sentido inverso para cerrar la cinta
        const botRev = bot.slice().reverse();
        for (let i = 1; i < botRev.length - 1; i++) {
          const mx = (botRev[i].x + botRev[i + 1].x) / 2;
          const my = (botRev[i].y + botRev[i + 1].y) / 2;
          ctx.quadraticCurveTo(botRev[i].x, botRev[i].y, mx, my);
        }
        if (botRev.length > 0) ctx.lineTo(botRev[botRev.length - 1].x, botRev[botRev.length - 1].y);
        ctx.closePath();

        if (style === "gradient") {
          const grad = ctx.createLinearGradient(-450, -450, 450, 450);
          grad.addColorStop(0.00, palette[0]);
          grad.addColorStop(0.33, palette[1]);
          grad.addColorStop(0.66, palette[2]);
          grad.addColorStop(1.00, palette[3]);
          ctx.fillStyle = grad;
        } else {
          ctx.fillStyle = penColor;
        }
        ctx.fill();

      } else if (strokeEffect === "double_ribbon") {
        // Banda doble sombreada (Lazo hueco tridimensional) — bordes Bézier suavizados
        const ribbonW = Math.max(3.0, state.strokeWidth * 2.2);

        // Relleno semitransparente interior (suavizado)
        ctx.beginPath();
        ctx.moveTo(pts[0].x + pts[0].nx * ribbonW, pts[0].y + pts[0].ny * ribbonW);
        for (let i = 1; i < pts.length - 1; i++) {
          const nx1 = pts[i].x + pts[i].nx * ribbonW, ny1 = pts[i].y + pts[i].ny * ribbonW;
          const nx2 = pts[i + 1].x + pts[i + 1].nx * ribbonW, ny2 = pts[i + 1].y + pts[i + 1].ny * ribbonW;
          ctx.quadraticCurveTo(nx1, ny1, (nx1 + nx2) / 2, (ny1 + ny2) / 2);
        }
        ctx.lineTo(pts[pts.length - 1].x + pts[pts.length - 1].nx * ribbonW, pts[pts.length - 1].y + pts[pts.length - 1].ny * ribbonW);
        for (let i = pts.length - 1; i > 0; i--) {
          const nx1 = pts[i].x - pts[i].nx * ribbonW, ny1 = pts[i].y - pts[i].ny * ribbonW;
          const nx2 = pts[i - 1].x - pts[i - 1].nx * ribbonW, ny2 = pts[i - 1].y - pts[i - 1].ny * ribbonW;
          ctx.quadraticCurveTo(nx1, ny1, (nx1 + nx2) / 2, (ny1 + ny2) / 2);
        }
        ctx.lineTo(pts[0].x - pts[0].nx * ribbonW, pts[0].y - pts[0].ny * ribbonW);
        ctx.closePath();

        ctx.fillStyle = (style === "grayscale") ? penColor : (style === "outline" ? "transparent" : penColor);
        ctx.globalAlpha = (style === "outline") ? 0 : 0.25;
        ctx.fill();
        ctx.globalAlpha = 1.0;

        // Dos bordes limpios y suavizados
        ctx.strokeStyle = (style === "outline") ? (isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor) : penColor;
        ctx.lineWidth = Math.max(1, state.strokeWidth * 0.75);

        ctx.beginPath();
        ctx.moveTo(pts[0].x + pts[0].nx * ribbonW, pts[0].y + pts[0].ny * ribbonW);
        for (let i = 1; i < pts.length - 1; i++) {
          const nx1 = pts[i].x + pts[i].nx * ribbonW, ny1 = pts[i].y + pts[i].ny * ribbonW;
          const nx2 = pts[i + 1].x + pts[i + 1].nx * ribbonW, ny2 = pts[i + 1].y + pts[i + 1].ny * ribbonW;
          ctx.quadraticCurveTo(nx1, ny1, (nx1 + nx2) / 2, (ny1 + ny2) / 2);
        }
        ctx.lineTo(pts[pts.length - 1].x + pts[pts.length - 1].nx * ribbonW, pts[pts.length - 1].y + pts[pts.length - 1].ny * ribbonW);
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(pts[0].x - pts[0].nx * ribbonW, pts[0].y - pts[0].ny * ribbonW);
        for (let i = 1; i < pts.length - 1; i++) {
          const nx1 = pts[i].x - pts[i].nx * ribbonW, ny1 = pts[i].y - pts[i].ny * ribbonW;
          const nx2 = pts[i + 1].x - pts[i + 1].nx * ribbonW, ny2 = pts[i + 1].y - pts[i + 1].ny * ribbonW;
          ctx.quadraticCurveTo(nx1, ny1, (nx1 + nx2) / 2, (ny1 + ny2) / 2);
        }
        ctx.lineTo(pts[pts.length - 1].x - pts[pts.length - 1].nx * ribbonW, pts[pts.length - 1].y - pts[pts.length - 1].ny * ribbonW);
        ctx.closePath();
        ctx.stroke();

      } else {
        // Trazo uniforme continuo de precisión (curvas Bézier suavizadas y lazo cerrado)
        ctx.strokeStyle = (style === "gradient") ? palette[p % palette.length] : penColor;
        ctx.lineWidth = Math.max(1.5, state.strokeWidth * 1.2);

        if (style === "gradient") {
          const grad = ctx.createLinearGradient(-450, -450, 450, 450);
          grad.addColorStop(0.00, palette[0]);
          grad.addColorStop(0.33, palette[1]);
          grad.addColorStop(0.66, palette[2]);
          grad.addColorStop(1.00, palette[3]);
          ctx.strokeStyle = grad;
        }

        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
        }
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        ctx.closePath();
        ctx.stroke();
      }

      ctx.restore();
    }
  }


  // --------------------------------------------------------------------------
  // Algoritmo 3.2: Filotaxis de Fibonacci (Girasol)
  // --------------------------------------------------------------------------
  function drawSunflowerSpiral(ctx, step, seedSize, style, inkColor, bgColor) {
    const seedCounts = [21, 55, 144, 377, 750, 1300, 2200, 3500, 5200, 7500];
    const nSeeds = seedCounts[Math.min(Math.max(1, step) - 1, seedCounts.length - 1)];
    const goldenAngle = 137.5077 * Math.PI / 180;
    const c = 18;
    const rSeed = (seedSize || 6) * 1.5;

    for (let i = 0; i < nSeeds; i++) {
      const r = c * Math.sqrt(i);
      const theta = i * goldenAngle;
      const x = r * Math.cos(theta);
      const y = r * Math.sin(theta);

      ctx.beginPath();
      ctx.arc(x, y, rSeed, 0, 2 * Math.PI);

      if (style === "outline") {
        ctx.strokeStyle = (state.viewMode === "negative") ? (state.invert ? "#ffffff" : "#000000") : inkColor;
        ctx.stroke();
      } else if (style === "grayscale") {
        const frac = i / Math.max(1, nSeeds - 1);
        if (state.viewMode === "cyanotype") {
          const a = (0.90 - frac * 0.68).toFixed(2);
          ctx.fillStyle = state.invert ? `rgba(255, 255, 255, ${a})` : `rgba(13, 49, 83, ${a})`;
        } else {
          const g = Math.round(40 + frac * 170);
          ctx.fillStyle = state.invert ? `rgb(${255 - g}, ${255 - g}, ${255 - g})` : `rgb(${g}, ${g}, ${g})`;
        }
        ctx.fill();
        ctx.strokeStyle = (state.viewMode === "negative") ? (state.invert ? "#ffffff" : "#000000") : inkColor;
        ctx.stroke();
      } else if (style === "colors") {
        const hue = (i * 137.5077) % 360;
        ctx.fillStyle = `hsl(${hue}, 85%, 55%)`;
        ctx.fill();
      } else {
        // "solid"
        ctx.fillStyle = inkColor;
        ctx.fill();
      }
    }
  }

  // --------------------------------------------------------------------------
  // Algoritmo 3.3: Rosa Polar Armónica y Áurea
  // --------------------------------------------------------------------------
  function drawPolarRose(ctx, step, k, layers, roseType, roseRotation, roseStroke, roseStyle, inkColor, bgColor) {
    k = parseInt(k, 10) || 5;
    layers = parseInt(layers, 10) || 5;
    roseType = roseType || "twisted";
    const rotationDeg = (roseRotation !== undefined ? parseFloat(roseRotation) : 12);
    const rotationRad = rotationDeg * Math.PI / 180;
    const strokeEffect = roseStroke || "ribbon";
    const style = roseStyle || "colors";

    const palette = getActivePalette("rosePalette");
    const isNegative = state.viewMode === "negative";
    const isInv = state.invert;

    // Colores base compartidos para veladuras cianotipia y negativo (DRY)
    const cyanoAlphas = CYANO_ALPHAS;
    const negGrays = VELADURA_GRAYS;
    const negGraysInv = VELADURA_GRAYS_INV;

    const baseRadius = 860;
    // En paso 1: corola primordial elemental. En paso >= 2: floración armónica concéntrica rica
    const totalMaxLayers = Math.max(layers, 6);
    const effectiveLayers = (step === 1) ? 1 : Math.max(1, Math.min(12, Math.max(step, Math.ceil((step / 8) * totalMaxLayers))));
    const effectiveRadius = (step === 1) ? 520 : (520 + (baseRadius - 520) * (step / 8));

    // Dibujar las corolas concéntricas (desde la interior hasta la exterior para superposición armónica)
    for (let l = 1; l <= effectiveLayers; l++) {
      const layerFrac = l / effectiveLayers;
      // Escala armónica concéntrica: la capa 1 empieza en 28% del radio y la última llega al 100%
      const radius = (step === 1) ? effectiveRadius : (effectiveRadius * (0.28 + 0.72 * layerFrac));
      const layerPhase = (step === 1) ? 0 : (l - 1) * rotationRad;

      // Determinación de color para esta capa
      let layerColor = inkColor;
      let layerFillColor = inkColor;

      if (style === "colors") {
        layerColor = palette[(l - 1) % palette.length];
        layerFillColor = layerColor;
      } else if (style === "grayscale") {
        if (state.viewMode === "cyanotype") {
          const a = cyanoAlphas[(l - 1) % cyanoAlphas.length];
          layerColor = isInv ? `rgba(255, 255, 255, ${a})` : `rgba(13, 49, 83, ${a})`;
          layerFillColor = layerColor;
        } else {
          layerColor = isInv ? negGraysInv[(l - 1) % negGraysInv.length] : negGrays[(l - 1) % negGrays.length];
          layerFillColor = layerColor;
        }
      } else if (style === "outline") {
        layerColor = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
        layerFillColor = "transparent";
      }

      ctx.save();

      // ======================================================================
      // 1. Rosa de Maurer (Malla Poligonal Estrellada + Contorno Polar Suave)
      // ======================================================================
      if (roseType === "maurer") {
        // En Maurer, d = 71° u oscilado armónicamente por capa para crear un mandala estrellado
        const dDeg = (71 + (l - 1) * 36) % 360 || 71;
        const d = dDeg * Math.PI / 180;
        const maurerPts = [];
        for (let n = 0; n <= 360; n++) {
          const theta = n * d;
          const r = radius * Math.sin(k * theta);
          const alpha = theta + layerPhase;
          maurerPts.push({
            x: r * Math.cos(alpha),
            y: r * Math.sin(alpha)
          });
        }

        // Trazado de la malla estrellada de cuerdas finas
        ctx.beginPath();
        ctx.moveTo(maurerPts[0].x, maurerPts[0].y);
        for (let i = 1; i < maurerPts.length; i++) {
          ctx.lineTo(maurerPts[i].x, maurerPts[i].y);
        }

        if (style === "gradient") {
          const grad = ctx.createLinearGradient(-radius, -radius, radius, radius);
          grad.addColorStop(0.00, palette[0]);
          grad.addColorStop(0.33, palette[1]);
          grad.addColorStop(0.66, palette[2]);
          grad.addColorStop(1.00, palette[3]);
          ctx.strokeStyle = grad;
        } else {
          ctx.strokeStyle = layerColor;
        }

        ctx.lineWidth = Math.max(0.8, state.strokeWidth * (strokeEffect === "ribbon" ? 0.9 : 0.65));
        ctx.globalAlpha = 0.55;
        ctx.stroke();
        ctx.globalAlpha = 1.0;

        // Silueta continua de la rosa polar superpuesta para rematar la figura botánica
        const contourSamples = 720;
        ctx.beginPath();
        for (let i = 0; i <= contourSamples; i++) {
          const theta = (i / contourSamples) * 2 * Math.PI;
          const r = radius * Math.sin(k * theta);
          const alpha = theta + layerPhase;
          const cx = r * Math.cos(alpha);
          const cy = r * Math.sin(alpha);
          if (i === 0) ctx.moveTo(cx, cy); else ctx.lineTo(cx, cy);
        }
        ctx.lineWidth = Math.max(1.5, state.strokeWidth * 1.2);
        ctx.stroke();

      // ======================================================================
      // 2. Corola Botánica con Pétalos Rellenos (Acuarela & Veladuras de Dalia)
      // ======================================================================
      } else if (roseType === "petals_fill") {
        const totalSteps = 720;
        const pts = [];
        // Desfase al tresbolillo en capas pares para que los pétalos se intercalen
        const interleave = (l % 2 === 0) ? (Math.PI / k) : 0;
        const currentPhase = layerPhase + interleave;

        for (let i = 0; i <= totalSteps; i++) {
          const theta = (i / totalSteps) * 2 * Math.PI;
          // Pétalos convexos bien definidos
          const r = radius * Math.max(0, Math.cos(k * theta));
          const alpha = theta + currentPhase;
          pts.push({
            x: r * Math.cos(alpha),
            y: r * Math.sin(alpha)
          });
        }

        // Relleno de veladura translúcida
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.closePath();

        if (style === "gradient") {
          const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, radius);
          grad.addColorStop(0.00, palette[0]);
          grad.addColorStop(0.40, palette[1]);
          grad.addColorStop(0.75, palette[2]);
          grad.addColorStop(1.00, palette[3]);
          ctx.fillStyle = grad;
          ctx.globalAlpha = 0.50;
          ctx.fill();
        } else if (style === "colors") {
          ctx.fillStyle = layerFillColor;
          ctx.globalAlpha = 0.42;
          ctx.fill();
        } else if (style === "grayscale") {
          ctx.fillStyle = layerFillColor;
          ctx.fill();
        }

        ctx.globalAlpha = 1.0;

        // Borde nítido
        ctx.strokeStyle = (style === "outline" || style === "grayscale") ? (isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor) : layerColor;
        ctx.lineWidth = Math.max(1.4, state.strokeWidth * 1.1);
        ctx.stroke();

        // Nervadura sutil en el eje de cada pétalo
        if (style !== "outline") {
          ctx.beginPath();
          const pCount = (k % 2 === 0 ? 2 * k : k);
          for (let p = 0; p < pCount; p++) {
            const pAngle = (p * 2 * Math.PI / pCount) + currentPhase;
            ctx.moveTo(0, 0);
            ctx.lineTo(radius * 0.88 * Math.cos(pAngle), radius * 0.88 * Math.sin(pAngle));
          }
          ctx.strokeStyle = (style === "grayscale") ? (isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor) : layerColor;
          ctx.lineWidth = Math.max(0.8, state.strokeWidth * 0.6);
          ctx.globalAlpha = 0.40;
          ctx.stroke();
          ctx.globalAlpha = 1.0;
        }

      // ======================================================================
      // 3 & 4. Rosa Espiral Orgánica (Twisted) & Rosa Armónica Clásica (Rhodonea)
      // ======================================================================
      } else {
        const isTwisted = (roseType === "twisted");
        // Recorrer 2π garantiza periodicidad y cierre exacto en todas las frecuencias
        const maxTheta = 2 * Math.PI;
        const numSamples = 2000;
        const dTheta = maxTheta / numSamples;
        const rawPts = [];

        for (let i = 0; i <= numSamples; i++) {
          const theta = i * dTheta;
          let r, alpha;

          if (isTwisted) {
            // Modulación armónica áurea con subarmónico de lóbulo
            r = radius * (Math.cos(k * theta) + 0.22 * Math.cos(2 * k * theta));
            // Torsión angular periódica cerrada: sin(k*theta) se anula en 0 y 2*PI exactamente
            alpha = theta + layerPhase + 0.32 * Math.sin(k * theta) * (0.4 + 0.6 * layerFrac);
          } else {
            // Rhodonea clásica de Grandi
            r = radius * Math.cos(k * theta);
            alpha = theta + layerPhase;
          }

          rawPts.push({
            x: r * Math.cos(alpha),
            y: r * Math.sin(alpha)
          });
        }

        // En Rhodonea: dibujar aros concéntricos góticos de contención en la capa exterior
        if (!isTwisted && (l === effectiveLayers || (l === Math.floor(effectiveLayers / 2) && effectiveLayers >= 4))) {
          ctx.beginPath();
          ctx.arc(0, 0, radius, 0, 2 * Math.PI);
          ctx.strokeStyle = (style === "outline" || style === "grayscale") ? (isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor) : layerColor;
          ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.7);
          ctx.globalAlpha = 0.45;
          ctx.stroke();
          ctx.globalAlpha = 1.0;
        }

        // Calcular vectores normales y tangentes para los efectos caligráficos
        const pts = [];
        for (let i = 0; i < rawPts.length; i++) {
          const prev = rawPts[Math.max(0, i - 1)];
          const next = rawPts[Math.min(rawPts.length - 1, i + 1)];
          const dx = next.x - prev.x;
          const dy = next.y - prev.y;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;
          const tangAngle = Math.atan2(dy, dx);
          pts.push({
            x: rawPts[i].x,
            y: rawPts[i].y,
            nx: nx,
            ny: ny,
            tangAngle: tangAngle
          });
        }

        // Efecto Cinta caligráfica rellena suavizada con Bézier
        if (strokeEffect === "ribbon") {
          const computeRoseW = (pt) => {
            const ad = pt.tangAngle - Math.PI / 4;
            return Math.max(1.2, state.strokeWidth * (0.8 + 2.5 * Math.pow(Math.sin(ad), 2)));
          };

          const rTop = pts.map(pt => ({ x: pt.x + pt.nx * computeRoseW(pt), y: pt.y + pt.ny * computeRoseW(pt) }));
          const rBot = pts.map(pt => ({ x: pt.x - pt.nx * computeRoseW(pt), y: pt.y - pt.ny * computeRoseW(pt) }));

          ctx.beginPath();
          if (rTop.length >= 2) {
            ctx.moveTo(rTop[0].x, rTop[0].y);
            for (let i = 1; i < rTop.length - 1; i++) {
              const mx = (rTop[i].x + rTop[i + 1].x) / 2;
              const my = (rTop[i].y + rTop[i + 1].y) / 2;
              ctx.quadraticCurveTo(rTop[i].x, rTop[i].y, mx, my);
            }
            ctx.lineTo(rTop[rTop.length - 1].x, rTop[rTop.length - 1].y);
            const rbRev = rBot.slice().reverse();
            for (let i = 1; i < rbRev.length - 1; i++) {
              const mx = (rbRev[i].x + rbRev[i + 1].x) / 2;
              const my = (rbRev[i].y + rbRev[i + 1].y) / 2;
              ctx.quadraticCurveTo(rbRev[i].x, rbRev[i].y, mx, my);
            }
            if (rbRev.length > 0) ctx.lineTo(rbRev[rbRev.length - 1].x, rbRev[rbRev.length - 1].y);
          }
          ctx.closePath();

          if (style === "gradient") {
            const grad = ctx.createLinearGradient(-radius, -radius, radius, radius);
            grad.addColorStop(0.00, palette[0]);
            grad.addColorStop(0.33, palette[1]);
            grad.addColorStop(0.66, palette[2]);
            grad.addColorStop(1.00, palette[3]);
            ctx.fillStyle = grad;
          } else {
            ctx.fillStyle = layerFillColor;
          }
          ctx.fill();

        // Banda doble tridimensional suavizada con Bézier
        } else if (strokeEffect === "double_ribbon") {
          const ribbonW = Math.max(3.0, state.strokeWidth * 2.2);

          ctx.beginPath();
          ctx.moveTo(pts[0].x + pts[0].nx * ribbonW, pts[0].y + pts[0].ny * ribbonW);
          for (let i = 1; i < pts.length - 1; i++) {
            const rx1 = pts[i].x + pts[i].nx * ribbonW, ry1 = pts[i].y + pts[i].ny * ribbonW;
            const rx2 = pts[i + 1].x + pts[i + 1].nx * ribbonW, ry2 = pts[i + 1].y + pts[i + 1].ny * ribbonW;
            ctx.quadraticCurveTo(rx1, ry1, (rx1 + rx2) / 2, (ry1 + ry2) / 2);
          }
          ctx.lineTo(pts[pts.length - 1].x + pts[pts.length - 1].nx * ribbonW, pts[pts.length - 1].y + pts[pts.length - 1].ny * ribbonW);
          for (let i = pts.length - 1; i > 0; i--) {
            const rx1 = pts[i].x - pts[i].nx * ribbonW, ry1 = pts[i].y - pts[i].ny * ribbonW;
            const rx2 = pts[i - 1].x - pts[i - 1].nx * ribbonW, ry2 = pts[i - 1].y - pts[i - 1].ny * ribbonW;
            ctx.quadraticCurveTo(rx1, ry1, (rx1 + rx2) / 2, (ry1 + ry2) / 2);
          }
          ctx.lineTo(pts[0].x - pts[0].nx * ribbonW, pts[0].y - pts[0].ny * ribbonW);
          ctx.closePath();

          ctx.fillStyle = (style === "grayscale") ? layerFillColor : (style === "outline" ? "transparent" : layerColor);
          ctx.globalAlpha = (style === "outline") ? 0 : 0.25;
          ctx.fill();
          ctx.globalAlpha = 1.0;

          // Dos bordes limpios y suavizados
          ctx.strokeStyle = (style === "outline") ? (isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor) : layerColor;
          ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.75);

          ctx.beginPath();
          ctx.moveTo(pts[0].x + pts[0].nx * ribbonW, pts[0].y + pts[0].ny * ribbonW);
          for (let i = 1; i < pts.length - 1; i++) {
            const rx1 = pts[i].x + pts[i].nx * ribbonW, ry1 = pts[i].y + pts[i].ny * ribbonW;
            const rx2 = pts[i + 1].x + pts[i + 1].nx * ribbonW, ry2 = pts[i + 1].y + pts[i + 1].ny * ribbonW;
            ctx.quadraticCurveTo(rx1, ry1, (rx1 + rx2) / 2, (ry1 + ry2) / 2);
          }
          ctx.lineTo(pts[pts.length - 1].x + pts[pts.length - 1].nx * ribbonW, pts[pts.length - 1].y + pts[pts.length - 1].ny * ribbonW);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(pts[0].x - pts[0].nx * ribbonW, pts[0].y - pts[0].ny * ribbonW);
          for (let i = 1; i < pts.length - 1; i++) {
            const rx1 = pts[i].x - pts[i].nx * ribbonW, ry1 = pts[i].y - pts[i].ny * ribbonW;
            const rx2 = pts[i + 1].x - pts[i + 1].nx * ribbonW, ry2 = pts[i + 1].y - pts[i + 1].ny * ribbonW;
            ctx.quadraticCurveTo(rx1, ry1, (rx1 + rx2) / 2, (ry1 + ry2) / 2);
          }
          ctx.lineTo(pts[pts.length - 1].x - pts[pts.length - 1].nx * ribbonW, pts[pts.length - 1].y - pts[pts.length - 1].ny * ribbonW);
          ctx.stroke();

        // Trazo uniforme continuo de precisión suavizado
        } else {
          ctx.strokeStyle = (style === "gradient") ? palette[(l - 1) % palette.length] : layerColor;
          ctx.lineWidth = Math.max(1.5, state.strokeWidth * 1.2);

          if (style === "gradient") {
            const grad = ctx.createLinearGradient(-radius, -radius, radius, radius);
            grad.addColorStop(0.00, palette[0]);
            grad.addColorStop(0.33, palette[1]);
            grad.addColorStop(0.66, palette[2]);
            grad.addColorStop(1.00, palette[3]);
            ctx.strokeStyle = grad;
          }

          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length - 1; i++) {
            ctx.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
          }
          ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
          ctx.stroke();
        }
      }

      ctx.restore();
    }

    // ========================================================================
    // 5. Cáliz y Núcleo Central Botánico (Pistilo Ornamental Sagrado)
    // ========================================================================
    if (step >= 1) {
      ctx.save();
      const centerR = Math.max(22, Math.min(55, 26 + effectiveLayers * 3));
      const centerColor = (style === "colors" || style === "gradient") ? palette[0] : (isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor);

      // Anillo concéntrico central
      ctx.beginPath();
      ctx.arc(0, 0, centerR, 0, 2 * Math.PI);
      ctx.strokeStyle = centerColor;
      ctx.lineWidth = Math.max(1.2, state.strokeWidth * 0.9);
      if (style !== "outline") {
        ctx.fillStyle = (style === "grayscale") 
          ? (state.viewMode === "cyanotype" ? (isInv ? "rgba(255,255,255,0.30)" : "rgba(13,49,83,0.30)") : (isInv ? "#71717a" : "#a1a1aa"))
          : centerColor;
        ctx.globalAlpha = 0.25;
        ctx.fill();
        ctx.globalAlpha = 1.0;
      }
      ctx.stroke();

      // Pequeños estambres / pistilos radiados según la simetría de la rosa
      const numStamens = (k % 2 === 0) ? (k * 2) : k;
      const stamenLen = centerR * 0.82;
      const dotR = Math.max(1.4, state.strokeWidth * 0.65);

      for (let s = 0; s < numStamens; s++) {
        const sAngle = (s * 2 * Math.PI / numStamens);
        const sx = stamenLen * Math.cos(sAngle);
        const sy = stamenLen * Math.sin(sAngle);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(sx, sy);
        ctx.strokeStyle = centerColor;
        ctx.lineWidth = Math.max(0.8, state.strokeWidth * 0.55);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(sx, sy, dotR, 0, 2 * Math.PI);
        ctx.fillStyle = centerColor;
        ctx.fill();
      }

      // Punto central puro
      ctx.beginPath();
      ctx.arc(0, 0, dotR * 1.4, 0, 2 * Math.PI);
      ctx.fillStyle = centerColor;
      ctx.fill();

      ctx.restore();
    }
  }

  // --------------------------------------------------------------------------
  // Algoritmo 5.1: Autómata Celular 1D de Wolfram (Vida Artificial & Morfogénesis)
  // --------------------------------------------------------------------------
  function drawWolframAutomata(ctx, step, ruleNumber, cellShape, initType, style, inkColor, bgColor) {
    const rowCounts = [1, 5, 15, 35, 70, 120, 190, 280, 400, 550];
    const nRows = rowCounts[Math.min(Math.max(1, step) - 1, rowCounts.length - 1)] || 70;
    const nCols = nRows * 2 + 1;
    const rule = parseInt(ruleNumber !== undefined ? ruleNumber : 30, 10);
    const shape = cellShape || "conus";
    const init = initType || "single";
    const drawStyle = style || "colors";

    const palette = getActivePalette("wolframPalette");
    const isNegative = (state.viewMode === "negative");
    const isInv = state.invert;

    // Desglosar la regla en 8 bits (tabla de búsqueda de vecindarios de 3 bits)
    const ruleBits = [];
    for (let i = 0; i < 8; i++) {
      ruleBits[i] = (rule >> i) & 1;
    }

    // Fila inicial
    let currentRow = new Uint8Array(nCols);
    if (init === "random") {
      const rnd = createLCG(987654321);
      for (let i = 0; i < nCols; i++) {
        currentRow[i] = rnd() > 0.5 ? 1 : 0;
      }
    } else if (init === "triple") {
      const mid = Math.floor(nCols / 2);
      const spread = Math.max(4, Math.floor(nCols / 12));
      currentRow[mid] = 1;
      if (mid - spread >= 0) currentRow[mid - spread] = 1;
      if (mid + spread < nCols) currentRow[mid + spread] = 1;
    } else if (init === "sparse") {
      for (let k = 1; k <= 5; k++) {
        const idx = Math.floor(nCols * k / 6);
        currentRow[idx] = 1;
      }
    } else {
      // Un solo punto en el centro (Génesis)
      currentRow[Math.floor(nCols / 2)] = 1;
    }

    const boundsW = 1800;
    const cellSize = boundsW / nCols;
    const startX = - (nCols * cellSize) / 2;
    const startY = - (nRows * cellSize) / 2;

    ctx.save();

    for (let row = 0; row < nRows; row++) {
      const frac = row / Math.max(1, nRows - 1);

      // Color para la generación actual
      let cellFillColor, cellStrokeColor;
      if (drawStyle === "colors") {
        const palIdx = Math.floor(frac * palette.length);
        cellFillColor = palette[palIdx % palette.length];
        cellStrokeColor = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
      } else if (drawStyle === "gradient") {
        cellFillColor = getMultiPaletteColor(palette, frac);
        cellStrokeColor = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
      } else if (drawStyle === "grayscale") {
        if (state.viewMode === "cyanotype") {
          const a = Math.max(0.18, (0.92 - frac * 0.65)).toFixed(2);
          cellFillColor = isInv ? `rgba(255, 255, 255, ${a})` : `rgba(13, 49, 83, ${a})`;
        } else {
          // Escala Zinc calibrada (DRY)
          const zIdx = Math.floor(frac * (VELADURA_GRAYS.length - 1));
          cellFillColor = isInv ? VELADURA_GRAYS_INV[zIdx] : VELADURA_GRAYS[zIdx];
        }
        cellStrokeColor = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
      } else if (drawStyle === "outline") {
        cellFillColor = "transparent";
        cellStrokeColor = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
      } else {
        // "solid"
        cellFillColor = inkColor;
        cellStrokeColor = inkColor;
      }

      ctx.fillStyle = cellFillColor;
      ctx.strokeStyle = cellStrokeColor;

      for (let col = 0; col < nCols; col++) {
        if (currentRow[col] === 1) {
          const cx = startX + col * cellSize + cellSize / 2;
          const cy = startY + row * cellSize + cellSize / 2;

          if (shape === "conus") {
            // Concha marina de nácar (Células triangulares de Conus textile)
            const half = cellSize * 0.60;
            ctx.beginPath();
            ctx.moveTo(cx, cy - half);
            ctx.lineTo(cx + half, cy + half);
            ctx.lineTo(cx - half, cy + half);
            ctx.closePath();

            if (drawStyle === "outline") {
              ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.7);
              ctx.stroke();
            } else {
              ctx.fill();
              if (cellSize > 6) {
                ctx.lineWidth = Math.max(0.8, state.strokeWidth * 0.5);
                ctx.stroke();
              }
            }

          } else if (shape === "hex") {
            // Colmena biomimética hexagonal (Panal biológico)
            const hxOffset = (row % 2 === 1) ? (cellSize * 0.5) : 0;
            const hexX = startX + col * cellSize + hxOffset + cellSize / 2;
            const hexY = startY + row * (cellSize * 0.90) + cellSize / 2;
            const hr = cellSize * 0.58;

            ctx.beginPath();
            for (let a = 0; a < 6; a++) {
              const ang = (a * 60 + 30) * Math.PI / 180;
              const px = hexX + hr * Math.cos(ang);
              const py = hexY + hr * Math.sin(ang);
              if (a === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();

            if (drawStyle === "outline") {
              ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.7);
              ctx.stroke();
            } else {
              ctx.fill();
              if (cellSize > 6) {
                ctx.lineWidth = Math.max(0.8, state.strokeWidth * 0.5);
                ctx.stroke();
              }
            }

          } else if (shape === "dots") {
            // Gotas celulares circulares de acuarela
            const dotR = cellSize * 0.48;
            ctx.beginPath();
            ctx.arc(cx, cy, dotR, 0, 2 * Math.PI);

            if (drawStyle === "outline") {
              ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.7);
              ctx.stroke();
            } else {
              ctx.fill();
            }

          } else if (shape === "woven") {
            // Trama textil / Telar Jacquard
            const wHalf = cellSize * 0.50;
            ctx.lineWidth = Math.max(1.2, state.strokeWidth * 0.9);
            ctx.beginPath();
            ctx.moveTo(cx - wHalf, cy);
            ctx.lineTo(cx + wHalf, cy);
            ctx.moveTo(cx, cy - wHalf);
            ctx.lineTo(cx, cy + wHalf);
            ctx.stroke();

            // Nudo central
            ctx.beginPath();
            ctx.arc(cx, cy, cellSize * 0.22, 0, 2 * Math.PI);
            ctx.fill();

          } else {
            // "square" (Malla clásica cuadrática de píxeles)
            if (drawStyle === "outline") {
              ctx.lineWidth = Math.max(1.0, state.strokeWidth * 0.7);
              ctx.strokeRect(startX + col * cellSize, startY + row * cellSize, cellSize, cellSize);
            } else {
              ctx.fillRect(startX + col * cellSize, startY + row * cellSize, cellSize + 0.5, cellSize + 0.5);
            }
          }
        }
      }

      // Calcular siguiente generación celular aplicando los 8 bits de la regla
      const nextRow = new Uint8Array(nCols);
      for (let col = 0; col < nCols; col++) {
        const left = col > 0 ? currentRow[col - 1] : 0;
        const self = currentRow[col];
        const right = col < nCols - 1 ? currentRow[col + 1] : 0;
        const neighborhood = (left << 2) | (self << 1) | right;
        nextRow[col] = ruleBits[neighborhood];
      }
      currentRow = nextRow;
    }

    ctx.restore();
  }

  // ==========================================================================
  // 5. CATEGORÍA 5: TESELACIONES DEL PLANO
  // ==========================================================================

  // --------------------------------------------------------------------------
  // Algoritmo 5.1: Tesela Monotile Aperiódica 'El Sombrero' (Smith et al., 2023)
  // --------------------------------------------------------------------------
  let hatCache = null;

  function getHatPatches() {
    if (hatCache) return hatCache;
    const PI = Math.PI, sin = Math.sin, cos = Math.cos;
    const hr3 = 0.8660254037844386;
    const ident = [1, 0, 0, 0, 1, 0];

    function pt(x, y) { return { x: x, y: y }; }
    function hexPt(x, y) { return pt(x + 0.5 * y, hr3 * y); }
    function inv(T) {
      const det = T[0] * T[4] - T[1] * T[3];
      return [T[4] / det, -T[1] / det, (T[1] * T[5] - T[2] * T[4]) / det,
             -T[3] / det, T[0] / det, (T[2] * T[3] - T[0] * T[5]) / det];
    }
    function mul(A, B) {
      return [A[0]*B[0] + A[1]*B[3], A[0]*B[1] + A[1]*B[4], A[0]*B[2] + A[1]*B[5] + A[2],
              A[3]*B[0] + A[4]*B[3], A[3]*B[1] + A[4]*B[4], A[3]*B[2] + A[4]*B[5] + A[5]];
    }
    function padd(p, q) { return { x: p.x + q.x, y: p.y + q.y }; }
    function psub(p, q) { return { x: p.x - q.x, y: p.y - q.y }; }
    function trot(ang) { const c = cos(ang), s = sin(ang); return [c, -s, 0, s, c, 0]; }
    function ttrans(tx, ty) { return [1, 0, tx, 0, 1, ty]; }
    function rotAbout(p, ang) {
      return mul(ttrans(p.x, p.y), mul(trot(ang), ttrans(-p.x, -p.y)));
    }
    function transPt(M, P) {
      return pt(M[0]*P.x + M[1]*P.y + M[2], M[3]*P.x + M[4]*P.y + M[5]);
    }
    function matchSeg(p, q) {
      return [q.x-p.x, p.y-q.y, p.x, q.y-p.y, q.x-p.x, p.y];
    }
    function matchTwo(p1, q1, p2, q2) {
      return mul(matchSeg(p2, q2), inv(matchSeg(p1, q1)));
    }
    function intersect(p1, q1, p2, q2) {
      const d = (q2.y - p2.y) * (q1.x - p1.x) - (q2.x - p2.x) * (q1.y - p1.y);
      const uA = ((q2.x - p2.x) * (p1.y - p2.y) - (q2.y - p2.y) * (p1.x - p2.x)) / d;
      return pt(p1.x + uA * (q1.x - p1.x), p1.y + uA * (q1.y - p1.y));
    }

    class Geom {
      constructor(pgon, fill) {
        this.shape = pgon;
        this.fill = fill;
        this.children = [];
      }
      addChild(T, geom) { this.children.push({ T: T, geom: geom }); }
      evalChild(n, i) { return transPt(this.children[n].T, this.children[n].geom.shape[i]); }
      collectHats(S, hats) {
        if (this.children.length > 0) {
          for (let g of this.children) g.geom.collectHats(mul(S, g.T), hats);
        } else if (this.shape.length > 0) {
          hats.push({ shape: this.shape.map(p => transPt(S, p)), fill: this.fill });
        }
      }
      recentre() {
        let cx = 0, cy = 0;
        for (let p of this.shape) { cx += p.x; cy += p.y; }
        cx /= this.shape.length; cy /= this.shape.length;
        const tr = pt(-cx, -cy);
        for (let idx = 0; idx < this.shape.length; ++idx) this.shape[idx] = padd(this.shape[idx], tr);
        const M = ttrans(-cx, -cy);
        for (let ch of this.children) ch.T = mul(M, ch.T);
      }
    }

    const hat_outline = [
      hexPt(0, 0), hexPt(-1,-1), hexPt(0,-2), hexPt(2,-2),
      hexPt(2,-1), hexPt(4,-2), hexPt(5,-1), hexPt(4, 0),
      hexPt(3, 0), hexPt(2, 2), hexPt(0, 3), hexPt(0, 2),
      hexPt(-1, 2)
    ];

    const H1_hat = new Geom(hat_outline, 1);
    const H_hat  = new Geom(hat_outline, 0);
    const T_hat  = new Geom(hat_outline, 0);
    const P_hat  = new Geom(hat_outline, 0);
    const F_hat  = new Geom(hat_outline, 0);

    const H_outline = [ pt(0,0), pt(4,0), pt(4.5,hr3), pt(2.5,5*hr3), pt(1.5,5*hr3), pt(-0.5,hr3) ];
    const H_init = new Geom(H_outline, null);
    H_init.addChild(matchTwo(hat_outline[5], hat_outline[7], H_outline[5], H_outline[0]), H_hat);
    H_init.addChild(matchTwo(hat_outline[9], hat_outline[11], H_outline[1], H_outline[2]), H_hat);
    H_init.addChild(matchTwo(hat_outline[5], hat_outline[7], H_outline[3], H_outline[4]), H_hat);
    H_init.addChild(mul(ttrans(2.5, hr3), mul([-0.5,-hr3,0,hr3,-0.5,0], [0.5,0,0,0,-0.5,0])), H1_hat);

    const T_outline = [ pt(0,0), pt(3,0), pt(1.5,3*hr3) ];
    const T_init = new Geom(T_outline, null);
    T_init.addChild([0.5, 0, 0.5, 0, 0.5, hr3], T_hat);

    const P_outline = [ pt(0,0), pt(4,0), pt(3,2*hr3), pt(-1,2*hr3) ];
    const P_init = new Geom(P_outline, null);
    P_init.addChild([0.5, 0, 1.5, 0, 0.5, hr3], P_hat);
    P_init.addChild(mul(ttrans(0, 2*hr3), mul([0.5, hr3, 0, -hr3, 0.5, 0], [0.5, 0, 0, 0, 0.5, 0])), P_hat);

    const F_outline = [ pt(0,0), pt(3,0), pt(3.5,hr3), pt(3,2*hr3), pt(-1,2*hr3) ];
    const F_init = new Geom(F_outline, null);
    F_init.addChild([0.5, 0, 1.5, 0, 0.5, hr3], F_hat);
    F_init.addChild(mul(ttrans(0, 2*hr3), mul([0.5, hr3, 0, -hr3, 0.5, 0], [0.5, 0, 0, 0, 0.5, 0])), F_hat);

    const rules = [
      ['H'], [0, 0, 'P', 2], [1, 0, 'H', 2], [2, 0, 'P', 2], [3, 0, 'H', 2],
      [4, 4, 'P', 2], [0, 4, 'F', 3], [2, 4, 'F', 3], [4, 1, 3, 2, 'F', 0],
      [8, 3, 'H', 0], [9, 2, 'P', 0], [10, 2, 'H', 0], [11, 4, 'P', 2],
      [12, 0, 'H', 2], [13, 0, 'F', 3], [14, 2, 'F', 1], [15, 3, 'H', 4],
      [8, 2, 'F', 1], [17, 3, 'H', 0], [18, 2, 'P', 0], [19, 2, 'H', 2],
      [20, 4, 'F', 3], [20, 0, 'P', 2], [22, 0, 'H', 2], [23, 4, 'F', 3],
      [23, 0, 'F', 3], [16, 0, 'P', 2], [9, 4, 0, 2, 'T', 2], [4, 0, 'F', 3]
    ];

    function constructPatch(H, T, P, F) {
      const ret = new Geom([], null);
      const shapes = { 'H': H, 'T': T, 'P': P, 'F': F };
      for (let r of rules) {
        if (r.length === 1) {
          ret.addChild(ident, shapes[r[0]]);
        } else if (r.length === 4) {
          const poly = ret.children[r[0]].geom.shape;
          const T_m = ret.children[r[0]].T;
          const P_pt = transPt(T_m, poly[(r[1]+1)%poly.length]);
          const Q_pt = transPt(T_m, poly[r[1]]);
          const nshp = shapes[r[2]];
          ret.addChild(matchTwo(nshp.shape[r[3]], nshp.shape[(r[3]+1)%nshp.shape.length], P_pt, Q_pt), nshp);
        } else {
          const chP = ret.children[r[0]];
          const chQ = ret.children[r[2]];
          const P_pt = transPt(chQ.T, chQ.geom.shape[r[3]]);
          const Q_pt = transPt(chP.T, chP.geom.shape[r[1]]);
          const nshp = shapes[r[4]];
          ret.addChild(matchTwo(nshp.shape[r[5]], nshp.shape[(r[5]+1)%nshp.shape.length], P_pt, Q_pt), nshp);
        }
      }
      return ret;
    }

    function constructMetatiles(patch) {
      const bps1 = patch.evalChild(8, 2);
      const bps2 = patch.evalChild(21, 2);
      const rbps = transPt(rotAbout(bps1, -2.0*PI/3.0), bps2);
      const p72 = patch.evalChild(7, 2);
      const p252 = patch.evalChild(25, 2);
      const llc = intersect(bps1, rbps, patch.evalChild(6, 2), p72);
      let w = psub(patch.evalChild(6, 2), llc);

      const new_H_outline = [llc, bps1];
      w = transPt(trot(-PI/3), w);
      new_H_outline.push(padd(new_H_outline[1], w));
      new_H_outline.push(patch.evalChild(14, 2));
      w = transPt(trot(-PI/3), w);
      new_H_outline.push(psub(new_H_outline[3], w));
      new_H_outline.push(patch.evalChild(6, 2));

      const new_H = new Geom(new_H_outline, null);
      for (let ch of [0, 9, 16, 27, 26, 6, 1, 8, 10, 15]) new_H.addChild(patch.children[ch].T, patch.children[ch].geom);

      const new_P_outline = [p72, padd(p72, psub(bps1, llc)), bps1, llc];
      const new_P = new Geom(new_P_outline, null);
      for (let ch of [7, 2, 3, 4, 28]) new_P.addChild(patch.children[ch].T, patch.children[ch].geom);

      const new_F_outline = [bps2, patch.evalChild(24, 2), patch.evalChild(25, 0), p252, padd(p252, psub(llc, bps1))];
      const new_F = new Geom(new_F_outline, null);
      for (let ch of [21, 20, 22, 23, 24, 25]) new_F.addChild(patch.children[ch].T, patch.children[ch].geom);

      const AAA = new_H_outline[2];
      const BBB = padd(new_H_outline[1], psub(new_H_outline[4], new_H_outline[5]));
      const CCC = transPt(rotAbout(BBB, -PI/3), AAA);
      const new_T = new Geom([BBB, CCC, AAA], null);
      new_T.addChild(patch.children[11].T, patch.children[11].geom);

      new_H.recentre(); new_P.recentre(); new_F.recentre(); new_T.recentre();
      return [new_H, new_T, new_P, new_F];
    }

    // Construcción jerárquica del parche mayor de 526 teselas
    const p1 = constructPatch(H_init, T_init, P_init, F_init);
    const t2 = constructMetatiles(p1);
    const p2 = constructPatch(...t2);
    const patch3Hats = [];
    p2.collectHats(ident, patch3Hats);

    function segmentOverlapLength(a, b, c, d) {
      const cross1 = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
      const cross2 = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x);
      const eps = 1.0;
      const lenAB = Math.hypot(b.x - a.x, b.y - a.y);
      if (lenAB < 1e-4) return 0;
      if (Math.abs(cross1) / lenAB > eps || Math.abs(cross2) / lenAB > eps) return 0;

      const ux = (b.x - a.x) / lenAB;
      const uy = (b.y - a.y) / lenAB;

      const minCD = Math.min((c.x - a.x) * ux + (c.y - a.y) * uy, (d.x - a.x) * ux + (d.y - a.y) * uy);
      const maxCD = Math.max((c.x - a.x) * ux + (c.y - a.y) * uy, (d.x - a.x) * ux + (d.y - a.y) * uy);

      const overlapStart = Math.max(0, minCD);
      const overlapEnd = Math.min(lenAB, maxCD);

      return (overlapEnd - overlapStart > 0.5) ? (overlapEnd - overlapStart) : 0;
    }

    function buildHatAdjacency(hats) {
      const n = hats.length;
      const adj = Array.from({ length: n }, () => new Set());
      const edges = [];
      hats.forEach((h, hIdx) => {
        const pts = h.shape;
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i];
          const b = pts[(i + 1) % pts.length];
          edges.push({
            hIdx, a, b,
            minX: Math.min(a.x, b.x) - 1, maxX: Math.max(a.x, b.x) + 1,
            minY: Math.min(a.y, b.y) - 1, maxY: Math.max(a.y, b.y) + 1
          });
        }
      });

      const cellSize = 40.0;
      const grid = new Map();
      function cellKey(gx, gy) { return `${gx},${gy}`; }

      edges.forEach((e) => {
        const minGX = Math.floor(e.minX / cellSize);
        const maxGX = Math.floor(e.maxX / cellSize);
        const minGY = Math.floor(e.minY / cellSize);
        const maxGY = Math.floor(e.maxY / cellSize);

        for (let gx = minGX; gx <= maxGX; gx++) {
          for (let gy = minGY; gy <= maxGY; gy++) {
            const k = cellKey(gx, gy);
            if (!grid.has(k)) grid.set(k, []);
            grid.get(k).push(e);
          }
        }
      });

      for (const cellEdges of grid.values()) {
        for (let i = 0; i < cellEdges.length; i++) {
          const e1 = cellEdges[i];
          for (let j = i + 1; j < cellEdges.length; j++) {
            const e2 = cellEdges[j];
            if (e1.hIdx === e2.hIdx) continue;
            if (adj[e1.hIdx].has(e2.hIdx)) continue;
            if (e1.maxX < e2.minX || e1.minX > e2.maxX || e1.maxY < e2.minY || e1.minY > e2.maxY) continue;

            if (segmentOverlapLength(e1.a, e1.b, e2.a, e2.b) > 0.5) {
              adj[e1.hIdx].add(e2.hIdx);
              adj[e2.hIdx].add(e1.hIdx);
            }
          }
        }
      }
      return adj.map(s => Array.from(s));
    }

    function colorHatGraph(n, adj) {
      if (n <= 1) return [0];

      for (let seed = 0; seed < 50; seed++) {
        const colors = new Array(n).fill(-1);
        const degrees = adj.map(neighbors => neighbors.length);
        const neighborColors = Array.from({ length: n }, () => new Set());

        for (let step = 0; step < n; step++) {
          let bestV = -1;
          let maxSat = -1;
          let maxDeg = -1;

          for (let v = 0; v < n; v++) {
            if (colors[v] !== -1) continue;
            const sat = neighborColors[v].size;
            const deg = degrees[v] + ((v * 7 + seed * 13) % 5) * 0.1;
            if (sat > maxSat || (sat === maxSat && deg > maxDeg)) {
              maxSat = sat;
              maxDeg = deg;
              bestV = v;
            }
          }

          if (bestV === -1) break;

          let c = 0;
          while (neighborColors[bestV].has(c)) {
            c++;
          }
          colors[bestV] = c;

          for (const u of adj[bestV]) {
            neighborColors[u].add(c);
          }
        }

        if (Math.max(...colors) < 4) {
          return colors;
        }
      }

      // Min-conflicts fallback
      const colors = new Array(n).fill(0).map((_, i) => i % 4);
      for (let iter = 0; iter < 10000; iter++) {
        const conflicts = [];
        for (let u = 0; u < n; u++) {
          for (const v of adj[u]) {
            if (colors[u] === colors[v]) {
              conflicts.push(u);
              break;
            }
          }
        }
        if (conflicts.length === 0) return colors;
        const pick = conflicts[Math.floor(Math.random() * conflicts.length)];
        const colorConflicts = [0, 0, 0, 0];
        for (const v of adj[pick]) {
          if (colors[v] < 4) colorConflicts[colors[v]]++;
        }
        let minC = 0;
        for (let c = 1; c < 4; c++) {
          if (colorConflicts[c] < colorConflicts[minC]) minC = c;
        }
        colors[pick] = minC;
      }
      return colors;
    }

    function normalizePatch(hats, targetDim) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const h of hats) {
        for (const p of h.shape) {
          if (p.x < minX) minX = p.x;
          if (p.x > maxX) maxX = p.x;
          if (p.y < minY) minY = p.y;
          if (p.y > maxY) maxY = p.y;
        }
      }
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      const span = Math.max(maxX - minX, maxY - minY) || 1;
      const sc = targetDim / span;
      const normalizedHats = hats.map(h => ({
        fill: h.fill,
        shape: h.shape.map(p => ({ x: (p.x - cx) * sc, y: (p.y - cy) * sc }))
      }));

      // Asignar coloración de grafos (Teorema de los 4 Colores)
      const adj = buildHatAdjacency(normalizedHats);
      const colors = colorHatGraph(normalizedHats.length, adj);
      normalizedHats.forEach((h, idx) => {
        h.colorIndex = colors[idx];
      });

      return normalizedHats;
    }

    // Normalizar y colorear el mosaico completo de 526 teselas (Teorema de los 4 Colores)
    const fullNormalizedHats = normalizePatch(patch3Hats, 3800);

    // Centrar en el cúmulo canónico H de 4 teselas (1 reflejada central + 3 directas envolventes)
    const cluster4 = [336, 335, 334, 333];
    let avgX = 0, avgY = 0;
    cluster4.forEach(idx => {
      let cx = 0, cy = 0;
      fullNormalizedHats[idx].shape.forEach(p => { cx += p.x; cy += p.y; });
      avgX += cx / fullNormalizedHats[idx].shape.length;
      avgY += cy / fullNormalizedHats[idx].shape.length;
    });
    avgX /= 4; avgY /= 4;

    const centeredHats = fullNormalizedHats.map(h => ({
      fill: h.fill,
      colorIndex: h.colorIndex,
      shape: h.shape.map(p => ({ x: p.x - avgX, y: p.y - avgY }))
    }));

    // Ordenar teselas por distancia radial desde el centro del cúmulo canónico (0, 0)
    const centers = centeredHats.map(h => {
      let cx = 0, cy = 0;
      for (const p of h.shape) { cx += p.x; cy += p.y; }
      cx /= h.shape.length; cy /= h.shape.length;
      return { cx, cy, dist: Math.hypot(cx, cy), hat: h };
    });
    centers.sort((a, b) => a.dist - b.dist);
    const sortedHats = centers.map(c => c.hat);

    // Crecimiento radial progresivo y lineal (de 1 a 526 teselas sin saltos de escala ni conflictos)
    const counts = [1, 4, 12, 28, 64, 130, 240, 380, 526];
    hatCache = counts.map(count => sortedHats.slice(0, count));
    return hatCache;
  }



  const POLYGON_COLORS = {
    triangle:     "#f97316", // Naranja cálido
    square:       "#10b981", // Verde esmeralda
    hexagon:      "#3b82f6", // Azul real
    octagon:      "#ec4899", // Rosa magenta
    dodecagon:    "#eab308", // Amarillo oro
    pentagon:     "#8b5cf6", // Violeta
    pentagon_alt: "#6366f1"  // Índigo (contraste para El Cairo)
  };

  const POLYGON_GRAYS = {
    triangle:     "#d4d4d8", // ~20% densidad (Gris perla claro - veladura sutil)
    square:       "#9ca3af", // ~40% densidad (Gris medio-claro)
    pentagon:     "#808088", // ~50% densidad
    pentagon_alt: "#52525b", // ~70% densidad (contraste alternado en El Cairo)
    hexagon:      "#52525b", // ~70% densidad (Gris grafito)
    octagon:      "#374151", // ~80% densidad (Gris pizarra oscuro)
    dodecagon:    "#1f2937"  // ~90% densidad (Gris carbón muy oscuro)
  };

  const POLYGON_ALPHAS = {
    triangle:     0.22,
    square:       0.42,
    pentagon:     0.48,
    pentagon_alt: 0.72,
    hexagon:      0.72,
    octagon:      0.82,
    dodecagon:    0.90
  };

  const POLYGON_GRAYS_INV = {
    triangle:     "#27272a",
    square:       "#52525b",
    pentagon:     "#6b7280",
    pentagon_alt: "#9ca3af",
    hexagon:      "#9ca3af",
    octagon:      "#d4d4d8",
    dodecagon:    "#f4f4f5"
  };

  function renderTessellationPolygons(ctx, polygons, fillMode, inkColor, bgColor) {
    const isCyano = (state.viewMode === "cyanotype");
    const isInv = state.invert;
    const palette = getActivePalette("semiPalette");
    const polyPaletteMap = {
      triangle:     palette[0],
      square:       palette[1],
      hexagon:      palette[2],
      octagon:      palette[3],
      dodecagon:    palette[3],
      pentagon:     palette[0],
      pentagon_alt: palette[2]
    };

    for (let p = 0; p < polygons.length; p++) {
      const poly = polygons[p];
      const pts = poly.pts;
      if (!pts || pts.length < 3) continue;

      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.closePath();

      if (fillMode === "colors") {
        ctx.fillStyle = polyPaletteMap[poly.polyType] || poly.customColor || POLYGON_COLORS[poly.polyType] || "#64748b";
        ctx.fill();
        ctx.strokeStyle = "#111827";
        ctx.stroke();
      } else if (fillMode === "grayscale") {
        const type = poly.polyType || "square";
        if (isCyano) {
          const a = POLYGON_ALPHAS[type] || 0.50;
          ctx.fillStyle = isInv ? `rgba(255, 255, 255, ${a})` : `rgba(13, 49, 83, ${a})`;
        } else {
          ctx.fillStyle = isInv ? (POLYGON_GRAYS_INV[type] || "#6b7280") : (POLYGON_GRAYS[type] || "#6b7280");
        }
        ctx.fill();
        ctx.strokeStyle = (state.viewMode === "negative") ? (isInv ? "#ffffff" : "#000000") : inkColor;
        ctx.stroke();
      } else {
        ctx.fillStyle = bgColor;
        ctx.fill();
        ctx.strokeStyle = inkColor;
        ctx.stroke();
      }
    }
  }

  function getRegularPolyPts(cx, cy, r, n, startAngle = 0) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = startAngle + (i * 2 * Math.PI) / n;
      pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
    }
    return pts;
  }

  function drawHatTessellation(ctx, step, style, inkColor, bgColor) {
    const patches = getHatPatches();
    const patchIdx = Math.max(0, Math.min(step - 1, patches.length - 1));
    const hats = patches[patchIdx];

    // Obtener paleta de 4 colores activa para sombreros
    let currentPalette = HAT_PALETTES.rainbow.colors;
    if (state.patternParams.hatPaletteColors && state.patternParams.hatPaletteColors.length >= 4) {
      currentPalette = state.patternParams.hatPaletteColors;
    } else if (state.patternParams.hatPalette && HAT_PALETTES[state.patternParams.hatPalette]) {
      currentPalette = HAT_PALETTES[state.patternParams.hatPalette].colors;
    }

    hats.forEach((hat, idx) => {
      ctx.beginPath();
      const first = hat.shape[0];
      ctx.moveTo(first.x, first.y);
      for (let i = 1; i < hat.shape.length; i++) {
        ctx.lineTo(hat.shape[i].x, hat.shape[i].y);
      }
      ctx.closePath();

      const cIdx = (typeof hat.colorIndex === "number") ? hat.colorIndex : (idx % 4);

      if (style === "colors") {
        ctx.fillStyle = currentPalette[cIdx % currentPalette.length];
        ctx.fill();
        ctx.strokeStyle = "#111827";
        ctx.stroke();
      } else if (style === "grayscale") {
        const isCyano = (state.viewMode === "cyanotype");
        const isInv = state.invert;
        const hatAlphas = [0.20, 0.44, 0.68, 0.88];
        const hatGraysNeg = ["#e2e8f0", "#a1a1aa", "#64748b", "#334155"];
        const hatGraysNegInv = ["#334155", "#64748b", "#a1a1aa", "#e2e8f0"];

        if (isCyano) {
          const a = hatAlphas[cIdx % 4];
          ctx.fillStyle = isInv ? `rgba(255, 255, 255, ${a})` : `rgba(13, 49, 83, ${a})`;
        } else {
          ctx.fillStyle = isInv ? hatGraysNegInv[cIdx % 4] : hatGraysNeg[cIdx % 4];
        }
        ctx.fill();
        ctx.strokeStyle = (state.viewMode === "negative") ? (isInv ? "#ffffff" : "#000000") : inkColor;
        ctx.stroke();
      } else if (style === "centers") {
        ctx.fillStyle = bgColor;
        ctx.fill();
        ctx.strokeStyle = inkColor;
        ctx.stroke();

        // Centroide de la tesela
        let cx = 0, cy = 0;
        for (const p of hat.shape) { cx += p.x; cy += p.y; }
        cx /= hat.shape.length; cy /= hat.shape.length;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(3, state.strokeWidth * 1.6), 0, Math.PI * 2);
        ctx.fillStyle = inkColor;
        ctx.fill();
      } else {
        // Outline puro
        ctx.fillStyle = bgColor;
        ctx.fill();
        ctx.strokeStyle = inkColor;
        ctx.stroke();
      }
    });
  }

  // --------------------------------------------------------------------------
  // Algoritmo 5.2: Teselaciones Regulares con Figuras Únicas (Kepler)
  // --------------------------------------------------------------------------
  function drawRegularTessellation(ctx, step, type, fillMode, inkColor, bgColor) {
    const maxReach = Math.ceil(2400 / Math.min(1, state.scale || 1) + Math.hypot(state.offsetX || 0, state.offsetY || 0));
    const boundX = maxReach, boundY = maxReach;
    ctx.save();
    const isCyano = (state.viewMode === "cyanotype");
    const isInv = state.invert;

    const palette = getActivePalette("regPalette");
    const hexPalette = [palette[0], palette[1], palette[2]];

    if (type === "hex") {
      // Hexagonal (6.6.6)
      const R = 280 / (0.8 + Math.max(1, step) * 0.28);
      const colStep = 1.5 * R;
      const rowStep = Math.sqrt(3) * R;
      const maxCols = Math.ceil(boundX / colStep) + 1;
      const maxRows = Math.ceil(boundY / rowStep) + 1;
      const hexGraysCyano = isInv 
        ? ["rgba(255,255,255,0.25)", "rgba(255,255,255,0.55)", "rgba(255,255,255,0.85)"]
        : ["rgba(13,49,83,0.25)", "rgba(13,49,83,0.55)", "rgba(13,49,83,0.85)"];
      const hexGraysNeg = isInv
        ? ["#404048", "#8c8c94", "#d4d4d8"]
        : ["#d4d4d8", "#8c8c94", "#404048"];

      for (let c = -maxCols; c <= maxCols; c++) {
        for (let r = -maxRows; r <= maxRows; r++) {
          const cx = c * colStep;
          const cy = r * rowStep + (Math.abs(c) % 2 === 1 ? rowStep / 2 : 0);
          const dist = Math.hypot(cx, cy);

          // Paso 1: Única tesela básica regular central
          if (step === 1 && (c !== 0 || r !== 0)) continue;
          // Paso 2: Cúmulo de primer orden (hexágono central + 6 vecinos)
          if (step === 2 && dist > 1.8 * rowStep) continue;
          // Paso >= 3: Crecimiento radial suave
          if (step >= 3 && dist > boundX * ((step - 1) / 7)) continue;
          if (Math.abs(cx) > boundX + R || Math.abs(cy) > boundY + R) continue;

          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const ang = (i * 60) * Math.PI / 180;
            const x = cx + R * Math.cos(ang);
            const y = cy + R * Math.sin(ang);
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.closePath();

          const q = c;
          const r_ax = r - Math.floor(c / 2);
          const colorIdx = ((q + 2 * r_ax) % 3 + 3) % 3;

          if (fillMode === "colors") {
            ctx.fillStyle = hexPalette[colorIdx];
            ctx.fill();
            ctx.strokeStyle = "#111827";
            ctx.stroke();
          } else if (fillMode === "grayscale") {
            ctx.fillStyle = isCyano ? hexGraysCyano[colorIdx] : hexGraysNeg[colorIdx];
            ctx.fill();
            ctx.strokeStyle = (state.viewMode === "negative") ? (isInv ? "#ffffff" : "#000000") : inkColor;
            ctx.stroke();
          } else {
            ctx.fillStyle = bgColor; ctx.fill();
            ctx.strokeStyle = inkColor; ctx.stroke();
          }
        }
      }
    } else if (type === "square") {
      // Cuadrada (4.4.4.4)
      const S = 300 / (0.8 + Math.max(1, step) * 0.28);
      const maxCols = Math.ceil(boundX / S) + 1;
      const maxRows = Math.ceil(boundY / S) + 1;
      const sqPalette = [palette[0], palette[1]];
      const sqGraysCyano = isInv
        ? ["rgba(255,255,255,0.30)", "rgba(255,255,255,0.80)"]
        : ["rgba(13,49,83,0.30)", "rgba(13,49,83,0.80)"];
      const sqGraysNeg = isInv
        ? ["#4a4a52", "#dcdcdc"]
        : ["#dcdcdc", "#4a4a52"];

      for (let c = -maxCols; c <= maxCols; c++) {
        for (let r = -maxRows; r <= maxRows; r++) {
          const x = c * S;
          const y = r * S;
          const dist = Math.hypot(x, y);

          // Paso 1: Única tesela cuadrada básica central
          if (step === 1 && (c !== 0 || r !== 0)) continue;
          // Paso 2: Cúmulo de primer orden (cuadrícula 3x3)
          if (step === 2 && (Math.abs(c) > 1 || Math.abs(r) > 1)) continue;
          // Paso >= 3: Crecimiento radial suave
          if (step >= 3 && dist > boundX * ((step - 1) / 7)) continue;
          if (Math.abs(x) > boundX + S || Math.abs(y) > boundY + S) continue;

          ctx.beginPath();
          ctx.rect(x - S/2, y - S/2, S, S);
          ctx.closePath();

          const colorIdx = ((c + r) % 2 + 2) % 2;

          if (fillMode === "colors") {
            ctx.fillStyle = sqPalette[colorIdx];
            ctx.fill();
            ctx.strokeStyle = "#111827";
            ctx.stroke();
          } else if (fillMode === "grayscale") {
            ctx.fillStyle = isCyano ? sqGraysCyano[colorIdx] : sqGraysNeg[colorIdx];
            ctx.fill();
            ctx.strokeStyle = (state.viewMode === "negative") ? (isInv ? "#ffffff" : "#000000") : inkColor;
            ctx.stroke();
          } else {
            ctx.fillStyle = bgColor; ctx.fill();
            ctx.strokeStyle = inkColor; ctx.stroke();
          }
        }
      }
    } else {
      // Triangular (3.3.3.3.3.3)
      const L = 340 / (0.8 + Math.max(1, step) * 0.28);
      const H = L * Math.sqrt(3) / 2;
      const maxCols = Math.ceil(boundX / (L / 2)) + 2;
      const maxRows = Math.ceil(boundY / H) + 2;
      const triPalette = [palette[0], palette[1], palette[2]];
      const triGraysCyano = isInv
        ? ["rgba(255,255,255,0.22)", "rgba(255,255,255,0.52)", "rgba(255,255,255,0.85)"]
        : ["rgba(13,49,83,0.22)", "rgba(13,49,83,0.52)", "rgba(13,49,83,0.85)"];
      const triGraysNeg = isInv
        ? ["#404048", "#9ca3af", "#e4e4e7"]
        : ["#e4e4e7", "#9ca3af", "#404048"];

      for (let r = -maxRows; r <= maxRows; r++) {
        const yBase = r * H;
        for (let c = -maxCols; c <= maxCols; c++) {
          const xBase = c * (L / 2);
          const isUp = ((c + r) % 2 + 2) % 2 === 0;
          const dist = Math.hypot(xBase, yBase);

          // Paso 1: Único triángulo equilátero básico central
          if (step === 1 && (c !== 0 || r !== 0)) continue;
          // Paso 2: Cúmulo de primer orden (hexagrama elemental)
          if (step === 2 && (Math.abs(r) > 1 || Math.abs(c) > 2)) continue;
          // Paso >= 3: Crecimiento radial suave
          if (step >= 3 && dist > boundX * ((step - 1) / 7)) continue;

          ctx.beginPath();
          if (isUp) {
            ctx.moveTo(xBase, yBase - H/2);
            ctx.lineTo(xBase + L/2, yBase + H/2);
            ctx.lineTo(xBase - L/2, yBase + H/2);
          } else {
            ctx.moveTo(xBase, yBase + H/2);
            ctx.lineTo(xBase + L/2, yBase - H/2);
            ctx.lineTo(xBase - L/2, yBase - H/2);
          }
          ctx.closePath();

          const colorIdx = ((c + 2 * r) % 3 + 3) % 3;

          if (fillMode === "colors") {
            ctx.fillStyle = triPalette[colorIdx];
            ctx.fill();
            ctx.strokeStyle = "#111827";
            ctx.stroke();
          } else if (fillMode === "grayscale") {
            ctx.fillStyle = isCyano ? triGraysCyano[colorIdx] : triGraysNeg[colorIdx];
            ctx.fill();
            ctx.strokeStyle = (state.viewMode === "negative") ? (isInv ? "#ffffff" : "#000000") : inkColor;
            ctx.stroke();
          } else {
            ctx.fillStyle = bgColor; ctx.fill();
            ctx.strokeStyle = inkColor; ctx.stroke();
          }
        }
      }
    }
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Algoritmo 5.3: Teselaciones Semirregulares Arquimedianas (8 Clásicas + El Cairo)
  // --------------------------------------------------------------------------
  function drawSemiregularTessellation(ctx, step, type, fillMode, inkColor, bgColor) {
    const maxReach = Math.ceil(2400 / Math.min(1, state.scale || 1) + Math.hypot(state.offsetX || 0, state.offsetY || 0));
    const boundX = maxReach, boundY = maxReach;
    const s = 140 / (0.75 + step * 0.28);
    const polygons = [];
    ctx.save();

    if (type === "4.8.8") {
      // 1. Teselado Cuadrado Truncado (Octógonos y Cuadrados)
      const S = s * (1 + Math.SQRT2);
      const rOct = s / (2 * Math.sin(Math.PI / 8));
      const maxC = Math.ceil(boundX / S) + 1;
      const maxR = Math.ceil(boundY / S) + 1;

      for (let c = -maxC; c <= maxC; c++) {
        for (let r = -maxR; r <= maxR; r++) {
          const cx = c * S;
          const cy = r * S;
          if (Math.abs(cx) > boundX + S || Math.abs(cy) > boundY + S) continue;
          polygons.push({ polyType: "octagon", pts: getRegularPolyPts(cx, cy, rOct, 8, Math.PI / 8) });

          const sqX = cx + S / 2;
          const sqY = cy + S / 2;
          const d = s / Math.SQRT2;
          polygons.push({
            polyType: "square",
            pts: [
              { x: sqX + d, y: sqY },
              { x: sqX, y: sqY + d },
              { x: sqX - d, y: sqY },
              { x: sqX, y: sqY - d }
            ]
          });
        }
      }
    } else if (type === "3.6.3.6") {
      // 2. Teselado Trihexagonal / Kagome (Hexágonos y Triángulos)
      const ux = 2 * s, uy = 0;
      const vx = s, vy = s * Math.sqrt(3);
      const maxC = Math.ceil(boundX / ux) + 1;
      const maxR = Math.ceil(boundY / vy) + 1;

      for (let c = -maxC; c <= maxC; c++) {
        for (let r = -maxR; r <= maxR; r++) {
          const cx = c * ux + r * vx;
          const cy = c * uy + r * vy;
          if (Math.abs(cx) > boundX + 2 * s || Math.abs(cy) > boundY + 2 * s) continue;
          polygons.push({ polyType: "hexagon", pts: getRegularPolyPts(cx, cy, s, 6, 0) });

          // Triángulo hacia arriba
          polygons.push({
            polyType: "triangle",
            pts: [
              { x: cx + s, y: cy },
              { x: cx + 1.5 * s, y: cy + s * Math.sqrt(3) / 2 },
              { x: cx + 0.5 * s, y: cy + s * Math.sqrt(3) / 2 }
            ]
          });
          // Triángulo hacia abajo
          polygons.push({
            polyType: "triangle",
            pts: [
              { x: cx + 1.5 * s, y: cy + s * Math.sqrt(3) / 2 },
              { x: cx + 2 * s, y: cy + s * Math.sqrt(3) },
              { x: cx + 2.5 * s, y: cy + s * Math.sqrt(3) / 2 }
            ]
          });
        }
      }
    } else if (type === "3.12.12") {
      // 3. Teselado Hexagonal Truncado (Dodecágonos y Triángulos)
      const D = s * (2 + Math.sqrt(3));
      const r12 = s / (2 * Math.sin(Math.PI / 12));
      const ux = D, uy = 0;
      const vx = D / 2, vy = D * Math.sqrt(3) / 2;
      const maxC = Math.ceil(boundX / D) + 1;
      const maxR = Math.ceil(boundY / vy) + 1;

      for (let c = -maxC; c <= maxC; c++) {
        for (let r = -maxR; r <= maxR; r++) {
          const cx = c * ux + r * vx;
          const cy = c * uy + r * vy;
          if (Math.abs(cx) > boundX + D || Math.abs(cy) > boundY + D) continue;
          polygons.push({ polyType: "dodecagon", pts: getRegularPolyPts(cx, cy, r12, 12, Math.PI / 12) });

          // Triángulo superior
          polygons.push({
            polyType: "triangle",
            pts: getRegularPolyPts(cx + D / 2, cy + D / (2 * Math.sqrt(3)), s / Math.sqrt(3), 3, -Math.PI / 2)
          });

          // Triángulo inferior
          polygons.push({
            polyType: "triangle",
            pts: getRegularPolyPts(cx + D, cy + D / Math.sqrt(3), s / Math.sqrt(3), 3, Math.PI / 2)
          });
        }
      }
    } else if (type === "3.4.6.4") {
      // 4. Teselado Rombitrihexagonal (Hexágonos, Cuadrados y Triángulos)
      const D = s * (1 + Math.sqrt(3));
      const ux = D, uy = 0;
      const vx = D / 2, vy = D * Math.sqrt(3) / 2;
      const maxC = Math.ceil(boundX / D) + 1;
      const maxR = Math.ceil(boundY / vy) + 1;
      const hexEdgeR = s * Math.sqrt(3) / 2;

      for (let c = -maxC; c <= maxC; c++) {
        for (let r = -maxR; r <= maxR; r++) {
          const cx = c * ux + r * vx;
          const cy = c * uy + r * vy;
          if (Math.abs(cx) > boundX + D || Math.abs(cy) > boundY + D) continue;

          polygons.push({ polyType: "hexagon", pts: getRegularPolyPts(cx, cy, s, 6, Math.PI / 6) });

          // 3 Cuadrados
          const sq1_cx = cx + hexEdgeR + s / 2;
          const sq1_cy = cy;
          polygons.push({
            polyType: "square",
            pts: [
              { x: sq1_cx - s / 2, y: sq1_cy - s / 2 },
              { x: sq1_cx + s / 2, y: sq1_cy - s / 2 },
              { x: sq1_cx + s / 2, y: sq1_cy + s / 2 },
              { x: sq1_cx - s / 2, y: sq1_cy + s / 2 }
            ]
          });

          const sq2_cx = cx + (hexEdgeR + s / 2) * Math.cos(Math.PI / 3);
          const sq2_cy = cy + (hexEdgeR + s / 2) * Math.sin(Math.PI / 3);
          polygons.push({ polyType: "square", pts: getRegularPolyPts(sq2_cx, sq2_cy, s / Math.SQRT2, 4, Math.PI / 12) });

          const sq3_cx = cx + (hexEdgeR + s / 2) * Math.cos(2 * Math.PI / 3);
          const sq3_cy = cy + (hexEdgeR + s / 2) * Math.sin(2 * Math.PI / 3);
          polygons.push({ polyType: "square", pts: getRegularPolyPts(sq3_cx, sq3_cy, s / Math.SQRT2, 4, 5 * Math.PI / 12) });

          // 2 Triángulos (alineados con los vértices de los cuadrados contiguos)
          const t1_cx = cx + D / 2;
          const t1_cy = cy + D / (2 * Math.sqrt(3));
          polygons.push({ polyType: "triangle", pts: getRegularPolyPts(t1_cx, t1_cy, s / Math.sqrt(3), 3, Math.PI / 2) });

          const t2_cx = cx + D;
          const t2_cy = cy + D / Math.sqrt(3);
          polygons.push({ polyType: "triangle", pts: getRegularPolyPts(t2_cx, t2_cy, s / Math.sqrt(3), 3, -Math.PI / 2) });
        }
      }
    } else if (type === "4.6.12") {
      // 5. Teselado Gran Rombitrihexagonal (Dodecágonos, Hexágonos y Cuadrados)
      const D = s * (3 + Math.sqrt(3));
      const r12 = s / (2 * Math.sin(Math.PI / 12));
      const ux = D, uy = 0;
      const vx = D / 2, vy = D * Math.sqrt(3) / 2;
      const maxC = Math.ceil(boundX / D) + 1;
      const maxR = Math.ceil(boundY / vy) + 1;

      for (let c = -maxC; c <= maxC; c++) {
        for (let r = -maxR; r <= maxR; r++) {
          const cx = c * ux + r * vx;
          const cy = c * uy + r * vy;
          if (Math.abs(cx) > boundX + D || Math.abs(cy) > boundY + D) continue;

          polygons.push({ polyType: "dodecagon", pts: getRegularPolyPts(cx, cy, r12, 12, Math.PI / 12) });

          polygons.push({ polyType: "square", pts: getRegularPolyPts(cx + D / 2, cy, s / Math.SQRT2, 4, Math.PI / 4) });
          polygons.push({ polyType: "square", pts: getRegularPolyPts(cx + vx / 2, cy + vy / 2, s / Math.SQRT2, 4, 15 * Math.PI / 180) });
          polygons.push({ polyType: "square", pts: getRegularPolyPts(cx + (vx - ux) / 2, cy + (vy - uy) / 2, s / Math.SQRT2, 4, 75 * Math.PI / 180) });

          const h1_cx = cx + D / 2;
          const h1_cy = cy + D / (2 * Math.sqrt(3));
          polygons.push({ polyType: "hexagon", pts: getRegularPolyPts(h1_cx, h1_cy, s, 6, 0) });

          const h2_cx = cx + D;
          const h2_cy = cy + D / Math.sqrt(3);
          polygons.push({ polyType: "hexagon", pts: getRegularPolyPts(h2_cx, h2_cy, s, 6, 0) });
        }
      }
    } else if (type === "3.3.3.4.4") {
      // 6. Teselado Triangular Alargado (Bandas de Cuadrados y Triángulos)
      const triH = s * Math.sqrt(3) / 2;
      const periodY = s + triH;
      const maxC = Math.ceil(boundX / s) + 1;
      const maxR = Math.ceil(boundY / periodY) + 1;

      for (let r = -maxR; r <= maxR; r++) {
        const baseY = r * periodY;
        for (let c = -maxC; c <= maxC; c++) {
          const baseX = c * s;
          polygons.push({
            polyType: "square",
            pts: [
              { x: baseX, y: baseY },
              { x: baseX + s, y: baseY },
              { x: baseX + s, y: baseY + s },
              { x: baseX, y: baseY + s }
            ]
          });

          polygons.push({
            polyType: "triangle",
            pts: [
              { x: baseX, y: baseY + s },
              { x: baseX + s, y: baseY + s },
              { x: baseX + s / 2, y: baseY + s + triH }
            ]
          });

          polygons.push({
            polyType: "triangle",
            pts: [
              { x: baseX + s / 2, y: baseY + s + triH },
              { x: baseX + 1.5 * s, y: baseY + s + triH },
              { x: baseX + s, y: baseY + s }
            ]
          });
        }
      }
    } else if (type === "3.3.4.3.4") {
      // 7. Teselado Cuadrado Chato / Snub Square (Cuadrados y Triángulos)
      const L = s * Math.sqrt(2 + Math.sqrt(3));
      const rot1 = 15 * Math.PI / 180;
      const rot2 = -15 * Math.PI / 180;
      const sqR = s / Math.SQRT2;
      const maxC = Math.ceil(boundX / L) + 1;
      const maxR = Math.ceil(boundY / L) + 1;

      for (let c = -maxC; c <= maxC; c++) {
        for (let r = -maxR; r <= maxR; r++) {
          const cx = c * L;
          const cy = r * L;
          if (Math.abs(cx) > boundX + L || Math.abs(cy) > boundY + L) continue;

          const sq1 = getRegularPolyPts(cx, cy, sqR, 4, rot1 + Math.PI / 4);
          const sq2 = getRegularPolyPts(cx + L / 2, cy + L / 2, sqR, 4, rot2 + Math.PI / 4);
          const sq2_rd = getRegularPolyPts(cx + L / 2, cy - L / 2, sqR, 4, rot2 + Math.PI / 4);
          const sq2_ld = getRegularPolyPts(cx - L / 2, cy - L / 2, sqR, 4, rot2 + Math.PI / 4);
          const sq2_lu = getRegularPolyPts(cx - L / 2, cy + L / 2, sqR, 4, rot2 + Math.PI / 4);

          polygons.push({ polyType: "square", pts: sq1 });
          polygons.push({ polyType: "square", pts: sq2 });

          polygons.push({ polyType: "triangle", pts: [sq1[3], sq2[2], sq2[3]] });
          polygons.push({ polyType: "triangle", pts: [sq1[2], sq2_rd[1], sq2_rd[2]] });
          polygons.push({ polyType: "triangle", pts: [sq1[1], sq2_ld[0], sq2_ld[1]] });
          polygons.push({ polyType: "triangle", pts: [sq1[0], sq2_lu[3], sq2_lu[0]] });
        }
      }
    } else if (type === "3.3.3.3.6") {
      // 8. Teselado Trihexagonal Chato (Hexágonos rodeados de Triángulos)
      const h = s * Math.sqrt(3) / 2;
      const ux = 2.5 * s, uy = h;
      const vx = 0.5 * s, vy = 3 * h;
      const maxC = Math.ceil(boundX / ux) + 1;
      const maxR = Math.ceil(boundY / vy) + 1;

      for (let c = -maxC; c <= maxC; c++) {
        for (let r = -maxR; r <= maxR; r++) {
          const cx = c * ux + r * vx;
          const cy = c * uy + r * vy;
          if (Math.abs(cx) > boundX + 2.5 * s || Math.abs(cy) > boundY + 3 * h) continue;

          polygons.push({ polyType: "hexagon", pts: getRegularPolyPts(cx, cy, s, 6, 0) });

          const triDefs = [
            [{ x: cx + s,       y: cy },     { x: cx + 0.5 * s, y: cy + h },     { x: cx + 1.5 * s, y: cy + h }],
            [{ x: cx + 0.5 * s, y: cy + h }, { x: cx,           y: cy + 2 * h }, { x: cx + s,       y: cy + 2 * h }],
            [{ x: cx + 0.5 * s, y: cy + h }, { x: cx + s,       y: cy + 2 * h }, { x: cx + 1.5 * s, y: cy + h }],
            [{ x: cx + 1.5 * s, y: cy + 3 * h }, { x: cx + s,   y: cy + 2 * h }, { x: cx + 2 * s,   y: cy + 2 * h }],
            [{ x: cx + 1.5 * s, y: cy + 3 * h }, { x: cx + 2 * s, y: cy + 2 * h }, { x: cx + 2.5 * s, y: cy + 3 * h }],
            [{ x: cx + 1.5 * s, y: cy + 3 * h }, { x: cx + 2 * s, y: cy + 4 * h }, { x: cx + 2.5 * s, y: cy + 3 * h }],
            [{ x: cx + s,       y: cy + 2 * h }, { x: cx + 2 * s, y: cy + 2 * h }, { x: cx + 1.5 * s, y: cy + h }],
            [{ x: cx + 3 * s,   y: cy + 2 * h }, { x: cx + 2 * s, y: cy + 2 * h }, { x: cx + 2.5 * s, y: cy + 3 * h }]
          ];
          for (let i = 0; i < triDefs.length; i++) {
            polygons.push({ polyType: "triangle", pts: triDefs[i] });
          }
        }
      }
    } else if (type === "cairo") {
      // 9. Teselado Pentagonal de El Cairo (Dual del Cuadrado Chato)
      const L = s * Math.sqrt(2 + Math.sqrt(3));
      const Mx = L / 2, My = L / 2;
      const rot1 = 15 * Math.PI / 180;
      const rot2 = -15 * Math.PI / 180;
      const rSq = s / Math.SQRT2;
      const sq1 = getRegularPolyPts(0, 0, rSq, 4, rot1 + Math.PI / 4);
      const sq2 = getRegularPolyPts(Mx, My, rSq, 4, rot2 + Math.PI / 4);
      const C_down_left = {
        x: (sq1[3].x + sq2[2].x + sq2[3].x) / 3,
        y: (sq1[3].y + sq2[2].y + sq2[3].y) / 3
      };
      const v_x = C_down_left.x - Mx;
      const v_y = C_down_left.y - My;

      const baseRel = [
        { x: 0, y: 0 },
        { x: v_x, y: v_y },
        { x: -Mx, y: -My },
        { x: 2 * v_x + v_y, y: v_x },
        { x: v_y, y: -v_x }
      ];

      const maxC = Math.ceil(boundX / L) + 1;
      const maxR = Math.ceil(boundY / L) + 1;

      for (let c = -maxC; c <= maxC; c++) {
        for (let r = -maxR; r <= maxR; r++) {
          const cx = c * L;
          const cy = r * L;
          if (Math.abs(cx) > boundX + L || Math.abs(cy) > boundY + L) continue;

          for (let rot = 0; rot < 4; rot++) {
            const cos = Math.round(Math.cos(rot * Math.PI / 2));
            const sin = Math.round(Math.sin(rot * Math.PI / 2));
            const pts = baseRel.map(p => ({
              x: cx + Mx + (p.x * cos - p.y * sin),
              y: cy + My + (p.x * sin + p.y * cos)
            }));
            polygons.push({ polyType: (rot % 2 === 0 ? "pentagon" : "pentagon_alt"), pts });
          }
        }
      }
    }

    let filteredPolys = polygons;
    if (step === 1) {
      filteredPolys = polygons.filter(p => {
        let cx = 0, cy = 0;
        for (const pt of p.pts) { cx += pt.x; cy += pt.y; }
        cx /= p.pts.length; cy /= p.pts.length;
        return Math.hypot(cx, cy) <= 1.4 * s;
      });
      if (filteredPolys.length === 0) {
        let minDist = Infinity;
        polygons.forEach(p => {
          let cx = 0, cy = 0;
          for (const pt of p.pts) { cx += pt.x; cy += pt.y; }
          cx /= p.pts.length; cy /= p.pts.length;
          const d = Math.hypot(cx, cy);
          if (d < minDist) minDist = d;
        });
        filteredPolys = polygons.filter(p => {
          let cx = 0, cy = 0;
          for (const pt of p.pts) { cx += pt.x; cy += pt.y; }
          cx /= p.pts.length; cy /= p.pts.length;
          return Math.hypot(cx, cy) <= minDist + 1.2 * s;
        });
      }
    } else if (step === 2) {
      filteredPolys = polygons.filter(p => {
        let cx = 0, cy = 0;
        for (const pt of p.pts) { cx += pt.x; cy += pt.y; }
        cx /= p.pts.length; cy /= p.pts.length;
        return Math.hypot(cx, cy) <= 3.0 * s;
      });
    } else if (step >= 3) {
      const maxR = boundX * ((step - 1) / 7);
      filteredPolys = polygons.filter(p => {
        let cx = 0, cy = 0;
        for (const pt of p.pts) { cx += pt.x; cy += pt.y; }
        cx /= p.pts.length; cy /= p.pts.length;
        return Math.hypot(cx, cy) <= maxR;
      });
    }

    renderTessellationPolygons(ctx, filteredPolys, fillMode, inkColor, bgColor);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Algoritmo 5.4: Teselación de Penrose P3 (Rombos Áureos)
  // Descomposición de Robinson sin distorsión angular (36°, 72°, 108°)
  // --------------------------------------------------------------------------
  function drawPenroseTessellation(ctx, step, style, inkColor, bgColor) {
    const phi = (1 + Math.sqrt(5)) / 2;

    function subdivide(triangles) {
      const result = [];
      for (const tri of triangles) {
        const { color, A, B, C } = tri;
        if (color === 0) {
          // Triángulo agudo (36° en A, 72° en B y C)
          const P = { x: A.x + (B.x - A.x) / phi, y: A.y + (B.y - A.y) / phi };
          result.push({ color: 0, A: C, B: P, C: B });
          result.push({ color: 1, A: P, B: C, C: A });
        } else {
          // Triángulo obtuso (108° en B, 36° en A y C)
          const Q = { x: B.x + (A.x - B.x) / phi, y: B.y + (A.y - B.y) / phi };
          const R = { x: B.x + (C.x - B.x) / phi, y: B.y + (C.y - B.y) / phi };
          result.push({ color: 1, A: R, B: C, C: A });
          result.push({ color: 1, A: Q, B: R, C: B });
          result.push({ color: 0, A: R, B: Q, C: A });
        }
      }
      return result;
    }

    if (step === 1) {
      const L = 300;
      // Rombo grueso (left): ángulos 72° y 108°
      const d1_thick = L * Math.sin(36 * Math.PI / 180);
      const d2_thick = L * Math.cos(36 * Math.PI / 180);
      const cx1 = -220, cy1 = 0;
      const thickPts = [
        { x: cx1, y: cy1 - d2_thick },
        { x: cx1 + d1_thick, y: cy1 },
        { x: cx1, y: cy1 + d2_thick },
        { x: cx1 - d1_thick, y: cy1 }
      ];

      // Rombo fino (right): ángulos 36° y 144°
      const d1_thin = L * Math.sin(18 * Math.PI / 180);
      const d2_thin = L * Math.cos(18 * Math.PI / 180);
      const cx2 = 220, cy2 = 0;
      const thinPts = [
        { x: cx2, y: cy2 - d2_thin },
        { x: cx2 + d1_thin, y: cy2 },
        { x: cx2, y: cy2 + d2_thin },
        { x: cx2 - d1_thin, y: cy2 }
      ];

      const rhombs = [
        { pts: thickPts, colorIdx: 0 },
        { pts: thinPts, colorIdx: 2 }
      ];

      const palette = getActivePalette("penrosePalette");
      const isCyano = (state.viewMode === "cyanotype");
      const isInv = state.invert;

      ctx.save();
      for (const r of rhombs) {
        ctx.beginPath();
        ctx.moveTo(r.pts[0].x, r.pts[0].y);
        for (let i = 1; i < 4; i++) ctx.lineTo(r.pts[i].x, r.pts[i].y);
        ctx.closePath();

        if (style === "colors") {
          ctx.fillStyle = palette[r.colorIdx];
          ctx.fill();
          ctx.strokeStyle = "#111827";
        } else if (style === "grayscale") {
          if (isCyano) {
            ctx.fillStyle = (r.colorIdx === 0)
              ? (isInv ? "rgba(255, 255, 255, 0.35)" : "rgba(13, 49, 83, 0.35)")
              : (isInv ? "rgba(255, 255, 255, 0.85)" : "rgba(13, 49, 83, 0.85)");
          } else {
            ctx.fillStyle = (r.colorIdx === 0)
              ? (isInv ? "#4b5563" : "#d4d4d8")
              : (isInv ? "#e4e4e7" : "#374151");
          }
          ctx.fill();
          ctx.strokeStyle = (state.viewMode === "negative") ? (isInv ? "#ffffff" : "#000000") : inkColor;
        } else {
          ctx.fillStyle = bgColor;
          ctx.fill();
          ctx.strokeStyle = inkColor;
        }
        ctx.lineWidth = state.strokeWidth;
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    // Rueda decagonal simétrica inicial de 10 triángulos agudos
    let triangles = [];
    const R = 850;
    for (let i = 0; i < 10; i++) {
      const a1 = (2 * i - 1) * Math.PI / 10;
      const a2 = (2 * i + 1) * Math.PI / 10;
      let B = { x: R * Math.cos(a1), y: R * Math.sin(a1) };
      let C = { x: R * Math.cos(a2), y: R * Math.sin(a2) };
      if (i % 2 === 0) {
        const tmp = B; B = C; C = tmp;
      }
      triangles.push({ color: 0, A: { x: 0, y: 0 }, B, C });
    }

    const iters = (step === 2) ? 0 : Math.max(1, Math.min(5, step - 2));
    for (let s = 0; s < iters; s++) {
      triangles = subdivide(triangles);
    }

    const palette = getActivePalette("penrosePalette");

    ctx.save();
    // 1. Relleno de las figuras
    for (const tri of triangles) {
      ctx.beginPath();
      ctx.moveTo(tri.A.x, tri.A.y);
      ctx.lineTo(tri.B.x, tri.B.y);
      ctx.lineTo(tri.C.x, tri.C.y);
      ctx.closePath();

      if (style === "colors") {
        ctx.fillStyle = (tri.color === 0) ? palette[0] : palette[2]; // Rombos gruesos (C1) vs finos (C3)
        ctx.fill();
      } else if (style === "grayscale") {
        const isCyano = (state.viewMode === "cyanotype");
        const isInv = state.invert;
        if (isCyano) {
          ctx.fillStyle = (tri.color === 0)
            ? (isInv ? "rgba(255, 255, 255, 0.35)" : "rgba(13, 49, 83, 0.35)")
            : (isInv ? "rgba(255, 255, 255, 0.85)" : "rgba(13, 49, 83, 0.85)");
        } else {
          ctx.fillStyle = (tri.color === 0)
            ? (isInv ? "#4b5563" : "#d4d4d8")
            : (isInv ? "#e4e4e7" : "#374151");
        }
        ctx.fill();
      } else {
        ctx.fillStyle = bgColor;
        ctx.fill();
      }
    }

    // 2. Trazo de bordes de los rombos (se omiten las diagonales internas de la base)
    ctx.strokeStyle = (style === "colors") ? "#111827" : inkColor;
    ctx.lineWidth = state.strokeWidth;
    ctx.beginPath();
    for (const tri of triangles) {
      if (tri.color === 0) {
        ctx.moveTo(tri.C.x, tri.C.y);
        ctx.lineTo(tri.A.x, tri.A.y);
        ctx.lineTo(tri.B.x, tri.B.y);
      } else {
        ctx.moveTo(tri.A.x, tri.A.y);
        ctx.lineTo(tri.B.x, tri.B.y);
        ctx.lineTo(tri.C.x, tri.C.y);
      }
    }
    ctx.stroke();

    // 3. Arcos de Ammann
    if (style === "ammann") {
      ctx.strokeStyle = (state.viewMode === "negative") ? (state.invert ? "#ffffff" : "#000000") : inkColor;
      ctx.lineWidth = Math.max(1, state.strokeWidth * 0.8);
      for (const tri of triangles) {
        ctx.beginPath();
        if (tri.color === 0) {
          const r = Math.hypot(tri.B.x - tri.C.x, tri.B.y - tri.C.y) / phi;
          ctx.arc(tri.C.x, tri.C.y, r, 0, Math.PI * 2);
        } else {
          const r = Math.hypot(tri.A.x - tri.B.x, tri.A.y - tri.B.y) / phi;
          ctx.arc(tri.B.x, tri.B.y, r, 0, Math.PI * 2);
        }
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Algoritmo 5.5: Teselación de Penrose P2 (Cometas y Dardos)
  // Generación áurea con simetría 5-fold (Sun pattern)
  // --------------------------------------------------------------------------
  function drawPenroseP2Tessellation(ctx, step, style, inkColor, bgColor) {
    const f = (Math.sqrt(5) - 1) / 2.0;
    const d = 2 * Math.cos(3 * Math.PI / 10);
    const baseL = 800;

    function getKitePts(x, y, h, length) {
      const pts = [{ x, y }];
      let cx = x, cy = y, ch = h;
      const stepDist = (dist) => {
        const rad = ch * Math.PI / 180;
        cx += dist * Math.sin(rad);
        cy += dist * Math.cos(rad);
        return { x: cx, y: cy };
      };
      const fl = f * length;
      ch = (ch - 36 + 360) % 360; pts.push(stepDist(length));
      ch = (ch + 108) % 360; pts.push(stepDist(fl));
      ch = (ch + 36) % 360; pts.push(stepDist(fl));
      ch = (ch + 108) % 360; pts.push(stepDist(length));
      return pts;
    }

    function getDartPts(x, y, h, length) {
      const pts = [{ x, y }];
      let cx = x, cy = y, ch = h;
      const stepDist = (dist) => {
        const rad = ch * Math.PI / 180;
        cx += dist * Math.sin(rad);
        cy += dist * Math.cos(rad);
        return { x: cx, y: cy };
      };
      const fl = f * length;
      ch = (ch - 36 + 360) % 360; pts.push(stepDist(length));
      ch = (ch + 144) % 360; pts.push(stepDist(fl));
      ch = (ch - 36 + 360) % 360; pts.push(stepDist(fl));
      ch = (ch + 144) % 360; pts.push(stepDist(length));
      return pts;
    }

    const palette = getActivePalette("p2Palette");

    function renderP2Tiles(tiles, length) {
      ctx.save();
      tiles.forEach(tile => {
        const pts = tile.pts || (tile.isKite ? getKitePts(tile.x, tile.y, tile.h, length) : getDartPts(tile.x, tile.y, tile.h, length));
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.closePath();

        if (style === "colors") {
          ctx.fillStyle = tile.isKite ? palette[0] : palette[3]; // Cometa (C1) vs Dardo (C4)
          ctx.fill();
          ctx.strokeStyle = "#111827";
          ctx.stroke();
        } else if (style === "grayscale") {
          const isCyano = (state.viewMode === "cyanotype");
          const isInv = state.invert;
          if (isCyano) {
            ctx.fillStyle = tile.isKite
              ? (isInv ? "rgba(255, 255, 255, 0.35)" : "rgba(13, 49, 83, 0.35)")
              : (isInv ? "rgba(255, 255, 255, 0.85)" : "rgba(13, 49, 83, 0.85)");
          } else {
            ctx.fillStyle = tile.isKite
              ? (isInv ? "#4b5563" : "#d4d4d8")
              : (isInv ? "#e4e4e7" : "#374151");
          }
          ctx.fill();
          ctx.strokeStyle = (state.viewMode === "negative") ? (isInv ? "#ffffff" : "#000000") : inkColor;
          ctx.stroke();
        } else {
          ctx.fillStyle = bgColor;
          ctx.fill();
          ctx.strokeStyle = inkColor;
          ctx.stroke();
        }

        // Arcos circulares continuos de Penrose
        if (style === "circular") {
          ctx.strokeStyle = (state.viewMode === "negative") ? (state.invert ? "#ffffff" : "#000000") : inkColor;
          ctx.lineWidth = Math.max(1, state.strokeWidth * 0.9);
          const arcR1 = length * (1 - f);
          const arcR2 = (f * length) * (1 - f);
          ctx.beginPath();
          ctx.arc(pts[0].x, pts[0].y, arcR1, 0, Math.PI * 2);
          ctx.arc(pts[2].x, pts[2].y, arcR2, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
      ctx.restore();
    }

    if (step === 1) {
      const L_sample = 380;
      const kitePts = getKitePts(-220, 160, 0, L_sample);
      const dartPts = getDartPts(220, 160, 0, L_sample);
      renderP2Tiles([{ isKite: true, pts: kitePts }, { isKite: false, pts: dartPts }], L_sample);
      return;
    }

    const iters = (step === 2) ? 0 : Math.max(1, Math.min(5, step - 2));

    let curr = { x: 0.0, y: 0.0, h: 0.0 };
    function fd(dist) {
      const rad = curr.h * Math.PI / 180;
      curr.x += dist * Math.sin(rad);
      curr.y += dist * Math.cos(rad);
    }
    function lt(ang) { curr.h = (curr.h - ang + 360) % 360; }
    function rt(ang) { curr.h = (curr.h + ang) % 360; }

    const tiledict = new Map();

    function inflatekite(length, depth) {
      if (depth === 0) {
        const h = Math.round(curr.h) % 360;
        const x = Math.round(curr.x * 10) / 10;
        const y = Math.round(curr.y * 10) / 10;
        tiledict.set(`${h}|${x}|${y}`, { h, x, y, isKite: true });
        return;
      }
      const fl = f * length;
      lt(36); inflatedart(fl, depth - 1);
      fd(length); rt(144); inflatekite(fl, depth - 1);
      lt(18); fd(length * d); rt(162); inflatekite(fl, depth - 1);
      lt(36); fd(length); rt(180); inflatedart(fl, depth - 1);
      lt(36);
    }

    function inflatedart(length, depth) {
      if (depth === 0) {
        const h = Math.round(curr.h) % 360;
        const x = Math.round(curr.x * 10) / 10;
        const y = Math.round(curr.y * 10) / 10;
        tiledict.set(`${h}|${x}|${y}`, { h, x, y, isKite: false });
        return;
      }
      const fl = f * length;
      inflatekite(fl, depth - 1);
      lt(36); fd(length); rt(180); inflatedart(fl, depth - 1);
      lt(54); fd(length * d); rt(126); inflatedart(fl, depth - 1);
      fd(length); rt(144);
    }

    for (let i = 0; i < 5; i++) {
      inflatekite(baseL, iters);
      lt(72);
    }

    const lFinal = baseL * Math.pow(f, iters);
    renderP2Tiles(Array.from(tiledict.values()), lFinal);
  }


  // ==========================================================================
  // CATEGORÍA 6: CIMÁTICA Y MÚSICA (PATRONES DEL SONIDO)
  // ==========================================================================

  // Funciones auxiliares para Bessel J_m y cálculo de raíces nodales
  function besselJ(m, x) {
    if (x === 0) return (m === 0) ? 1 : 0;
    let sum = 0;
    let term = Math.pow(x / 2, m);
    for (let i = 2; i <= m; i++) term /= i;
    sum += term;
    for (let k = 1; k < 20; k++) {
      term *= -1 * (x * x / 4) / (k * (m + k));
      sum += term;
      if (Math.abs(term) < 1e-11) break;
    }
    return sum;
  }

  function findBesselRoots(m, numRoots = 4) {
    const roots = [];
    let prev = besselJ(m, 0.02);
    for (let x = 0.05; x < 45 && roots.length < numRoots; x += 0.05) {
      const curr = besselJ(m, x);
      if ((prev > 0 && curr < 0) || (prev < 0 && curr > 0)) {
        const root = x - 0.05 + 0.05 * (-prev) / (curr - prev);
        roots.push(root);
      }
      prev = curr;
    }
    return roots;
  }

  // --------------------------------------------------------------------------
  // Algoritmo 6.1: Placa de Chladni (Ondas Estacionarias 2D)
  // --------------------------------------------------------------------------
  function drawChladniPlate(ctx, step, n_param, m_param, coupling_param, style_param, inkColor, bgColor) {
    if (step === 0) return;

    const n = Math.max(1, parseInt(n_param || "3", 10));
    const m = Math.max(1, parseInt(m_param || "5", 10));
    const coupling = Math.max(0.1, parseFloat(coupling_param !== undefined ? coupling_param : "1.0"));
    const style = style_param || "sand";

    const isNegative = (state.viewMode === "negative");
    const isCyano = (state.viewMode === "cyanotype");
    const isInv = state.invert;

    const palKey = state.patternParams.chladniPalette || "ocean";
    const palette = (state.patternParams.chladniPaletteColors && state.patternParams.chladniPaletteColors.length)
      ? state.patternParams.chladniPaletteColors
      : (HAT_PALETTES[palKey] ? HAT_PALETTES[palKey].colors : HAT_PALETTES.ocean.colors);

    ctx.save();

    const L = 1650;
    const halfL = L / 2;

    // 1. Marco metálico exterior de la placa de Chladni
    ctx.lineWidth = Math.max(1.5, state.strokeWidth * 1.0);
    ctx.strokeStyle = (style === "outline" || style === "grayscale")
      ? (isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor)
      : palette[0];
    ctx.strokeRect(-halfL, -halfL, L, L);

    // Borde interno sutil
    ctx.lineWidth = Math.max(0.8, state.strokeWidth * 0.45);
    ctx.globalAlpha = 0.35;
    ctx.strokeRect(-halfL + 18, -halfL + 18, L - 36, L - 36);
    ctx.globalAlpha = 1.0;

    // Postes / tornillos de sujeción en las cuatro esquinas
    const cornerR = 14;
    const cornerDist = halfL - 26;
    const corners = [
      [-cornerDist, -cornerDist],
      [cornerDist, -cornerDist],
      [cornerDist, cornerDist],
      [-cornerDist, cornerDist]
    ];
    corners.forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, cornerR, 0, 2 * Math.PI);
      ctx.fillStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, cornerR * 0.5, 0, 2 * Math.PI);
      ctx.fillStyle = isNegative ? (isInv ? "#000000" : "#ffffff") : (isCyano ? "#0d3153" : "#ffffff");
      ctx.fill();
    });

    // Nodo central de fijación / transductor mecánico
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, 2 * Math.PI);
    ctx.fillStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, 2 * Math.PI);
    ctx.fillStyle = isNegative ? (isInv ? "#000000" : "#ffffff") : (isCyano ? "#0d3153" : "#ffffff");
    ctx.fill();

    // Progresión acústica paso a paso (1 a 10):
    // Paso 1: Tono fundamental simple (n=1, m=1)
    // Pasos 2 a 4: Transición armónica y propagación del frente de onda
    // Pasos 5 a 10: Filigrana de sobretonos e isoclinas secundarias
    let activeN, activeM;
    if (step === 1) {
      activeN = 1;
      activeM = 1;
    } else if (step === 2) {
      activeN = Math.min(2, n);
      activeM = Math.min(2, m);
    } else if (step === 3) {
      activeN = Math.min(Math.max(2, n - 1), n);
      activeM = Math.min(Math.max(2, Math.round(m * 0.7)), m);
    } else {
      activeN = n;
      activeM = m;
    }

    const waveRadius = (step <= 4) ? (halfL * (0.35 + 0.65 * (step / 4))) : halfL;

    function evalW(x, y) {
      const nx = activeN * Math.PI * x / L;
      const my = activeM * Math.PI * y / L;
      const mx = activeM * Math.PI * x / L;
      const ny = activeN * Math.PI * y / L;
      return coupling * Math.cos(nx) * Math.cos(my) - Math.cos(mx) * Math.cos(ny);
    }

    function evalGrad(x, y) {
      const nx = activeN * Math.PI * x / L;
      const my = activeM * Math.PI * y / L;
      const mx = activeM * Math.PI * x / L;
      const ny = activeN * Math.PI * y / L;
      const dwdx = -coupling * (activeN * Math.PI / L) * Math.sin(nx) * Math.cos(my) + (activeM * Math.PI / L) * Math.sin(mx) * Math.cos(ny);
      const dwdy = -coupling * (activeM * Math.PI / L) * Math.cos(nx) * Math.sin(my) + (activeN * Math.PI / L) * Math.cos(nx) * Math.sin(ny);
      return { dwdx, dwdy };
    }

    if (style === "sand") {
      // Modo Arena Chladni: Partículas estocásticas fotoquímicas
      const particleCounts = [4000, 9000, 16000, 26000, 38000, 52000, 68000, 82000, 95000, 110000];
      const nParticles = particleCounts[Math.min(Math.max(1, step) - 1, particleCounts.length - 1)];
      const rng = createLCG(1337 + activeN * 101 + activeM * 37 + step * 43);

      const sandColor = (isNegative)
        ? (isInv ? "#ffffff" : "#000000")
        : (isCyano ? "#dcf4ff" : palette[1 % palette.length]);
      ctx.fillStyle = sandColor;

      const grainSize = Math.max(1.8, state.strokeWidth * 0.7);

      for (let i = 0; i < nParticles; i++) {
        let px = (rng() - 0.5) * (waveRadius * 2 - 40);
        let py = (rng() - 0.5) * (waveRadius * 2 - 40);

        for (let s = 0; s < 2; s++) {
          const val = evalW(px, py);
          const grad = evalGrad(px, py);
          const gsq = grad.dwdx * grad.dwdx + grad.dwdy * grad.dwdy + 1e-6;
          px -= (val / gsq) * grad.dwdx;
          py -= (val / gsq) * grad.dwdy;
        }

        const jx = (rng() + rng() - 1) * 7.0;
        const jy = (rng() + rng() - 1) * 7.0;
        px += jx;
        py += jy;

        if (Math.abs(px) < halfL - 22 && Math.abs(py) < halfL - 22) {
          ctx.fillRect(px - grainSize / 2, py - grainSize / 2, grainSize, grainSize);
        }
      }
    } else if (style === "waves") {
      // Modo Campo de Ondas Continuas con gradación de energía
      const res = 110;
      const cellSize = (L - 44) / res;
      const startX = -halfL + 22;
      const startY = -halfL + 22;
      const maxDist = (step <= 4) ? (halfL * (0.35 + 0.65 * (step / 4))) : halfL;

      for (let j = 0; j < res; j++) {
        const cy = startY + (j + 0.5) * cellSize;
        for (let i = 0; i < res; i++) {
          const cx = startX + (i + 0.5) * cellSize;
          if (Math.hypot(cx, cy) > maxDist * 1.3) continue;

          const w = evalW(cx, cy);
          const amp = Math.min(1.0, Math.abs(w) / (1 + coupling));
          const alpha = Math.pow(amp, 1.2) * (0.40 + 0.55 * (step / 10));

          if (alpha > 0.05) {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = isNegative
              ? (isInv ? "#ffffff" : "#000000")
              : (isCyano ? "#0284c7" : palette[(i + j) % palette.length]);
            ctx.fillRect(startX + i * cellSize, startY + j * cellSize, cellSize + 0.5, cellSize + 0.5);
          }
        }
      }
      ctx.globalAlpha = 1.0;
    } else {
      // Modo Vectorial / Líneas Nodales nítidas con curvas Bézier e isoclinas
      const res = 150;
      const cellStep = (L - 44) / res;
      const startCoord = -halfL + 22;

      const grid = new Float32Array((res + 1) * (res + 1));
      for (let j = 0; j <= res; j++) {
        const y = startCoord + j * cellStep;
        for (let i = 0; i <= res; i++) {
          const x = startCoord + i * cellStep;
          grid[j * (res + 1) + i] = evalW(x, y);
        }
      }

      const interp = (x1, y1, v1, x2, y2, v2, iso) => {
        const denom = (v2 - v1);
        const t = Math.abs(denom) < 1e-7 ? 0.5 : (iso - v1) / denom;
        return { x: x1 + t * (x2 - x1), y: y1 + t * (y2 - y1) };
      };

      const isoclines = [0];
      if (step >= 4) isoclines.push(0.20);
      if (step >= 6) isoclines.push(-0.20, 0.45);
      if (step >= 8) isoclines.push(-0.45, 0.70);
      if (step >= 10) isoclines.push(-0.70, 0.90);

      isoclines.forEach((iso, isoIdx) => {
        ctx.beginPath();
        ctx.lineWidth = (iso === 0)
          ? Math.max(1.8, state.strokeWidth * 1.3)
          : Math.max(0.9, state.strokeWidth * 0.55);

        if (style === "colors") {
          ctx.strokeStyle = palette[isoIdx % palette.length];
        } else if (style === "grayscale") {
          const gList = isInv ? VELADURA_GRAYS_INV : VELADURA_GRAYS;
          ctx.strokeStyle = gList[Math.min(isoIdx, gList.length - 1)];
        } else {
          ctx.strokeStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
        }

        for (let j = 0; j < res; j++) {
          const y0 = startCoord + j * cellStep;
          const y1 = y0 + cellStep;
          for (let i = 0; i < res; i++) {
            const x0 = startCoord + i * cellStep;
            const x1 = x0 + cellStep;

            const v00 = grid[j * (res + 1) + i];
            const v10 = grid[j * (res + 1) + (i + 1)];
            const v11 = grid[(j + 1) * (res + 1) + (i + 1)];
            const v01 = grid[(j + 1) * (res + 1) + i];

            let cellCase = 0;
            if (v00 > iso) cellCase |= 1;
            if (v10 > iso) cellCase |= 2;
            if (v11 > iso) cellCase |= 4;
            if (v01 > iso) cellCase |= 8;

            if (cellCase === 0 || cellCase === 15) continue;

            const e0 = () => interp(x0, y0, v00, x1, y0, v10, iso);
            const e1 = () => interp(x1, y0, v10, x1, y1, v11, iso);
            const e2 = () => interp(x0, y1, v01, x1, y1, v11, iso);
            const e3 = () => interp(x0, y0, v00, x0, y1, v01, iso);

            let segs = [];
            switch (cellCase) {
              case 1: case 14: segs.push([e3(), e0()]); break;
              case 2: case 13: segs.push([e0(), e1()]); break;
              case 3: case 12: segs.push([e3(), e1()]); break;
              case 4: case 11: segs.push([e1(), e2()]); break;
              case 5: segs.push([e3(), e2()], [e0(), e1()]); break;
              case 6: case 9: segs.push([e0(), e2()]); break;
              case 7: case 8: segs.push([e3(), e2()]); break;
              case 10: segs.push([e3(), e0()], [e1(), e2()]); break;
            }

            segs.forEach(([pA, pB]) => {
              ctx.moveTo(pA.x, pA.y);
              ctx.lineTo(pB.x, pB.y);
            });
          }
        }
        ctx.stroke();
      });
    }

    ctx.restore();
  }

    // --------------------------------------------------------------------------
  // Algoritmo 6.2: Resonancia Circular & Cuenco Tibetano (Funciones de Bessel)
  // --------------------------------------------------------------------------
  function drawBesselResonance(ctx, step, m_param, n_param, rim_param, style_param, inkColor, bgColor) {
    if (step === 0) return;

    const m_target = Math.max(0, parseInt(m_param !== undefined ? m_param : "4", 10));
    const n_target = Math.max(1, parseInt(n_param || "3", 10));
    const rimBase = Math.max(0, parseInt(rim_param !== undefined ? rim_param : "20", 10)) / 100;
    const style = style_param || "vector";

    const isNegative = (state.viewMode === "negative");
    const isCyano = (state.viewMode === "cyanotype");
    const isInv = state.invert;

    const palKey = state.patternParams.besselPalette || "ocean";
    const palette = (state.patternParams.besselPaletteColors && state.patternParams.besselPaletteColors.length)
      ? state.patternParams.besselPaletteColors
      : (HAT_PALETTES[palKey] ? HAT_PALETTES[palKey].colors : HAT_PALETTES.ocean.colors);

    ctx.save();

    const maxR = 800;

    // Progresión didáctica paso a paso (1 a 10):
    // Paso 1: Modo fundamental (1 anillo nodal central puro, 0 rayos)
    // Paso 2: Modo dipolar (2 anillos nodales, 1 diámetro / 2 rayos)
    // Pasos 3 y 4: Crecimiento hacia los parámetros fijados por el usuario
    // Pasos 5 a 10: Resonancia poliarmónica de sobretonos concéntricos y rizos de Faraday
    let activeN, activeM;
    if (step === 1) {
      activeN = 1;
      activeM = 0;
    } else if (step === 2) {
      activeN = Math.min(2, n_target);
      activeM = Math.min(1, m_target);
    } else if (step === 3) {
      activeN = Math.min(Math.max(2, n_target - 1), n_target);
      activeM = Math.min(Math.max(2, Math.round(m_target * 0.65)), m_target);
    } else {
      activeN = n_target;
      activeM = m_target;
    }

    const extraOvertones = (step > 4) ? (step - 4) : 0;

    // Modulación perimetral de Faraday creciente con el paso
    const rimPerturb = rimBase * (0.35 + 0.65 * Math.min(1, step / 4)) * (1 + 0.12 * extraOvertones);

    // Raíces primarias de Bessel para los anillos nodales activos
    const roots = findBesselRoots(activeM, activeN);
    const maxRoot = (roots.length > 0) ? roots[roots.length - 1] : 10;
    const primaryRadii = roots.map(rt => maxR * (rt / maxRoot));

    // Anillos armónicos secundarios de sobretonos (Pasos 5 a 10)
    const secondaryRadii = [];
    if (extraOvertones > 0) {
      for (let k = 1; k <= extraOvertones; k++) {
        const frac = k / (extraOvertones + 1);
        const rHarmonic = maxR * (0.15 + 0.75 * frac);
        secondaryRadii.push(rHarmonic);
      }
    }

    // Aro exterior del cuenco / resonador
    ctx.lineWidth = Math.max(2.0, state.strokeWidth * 1.4);
    ctx.strokeStyle = (style === "outline" || style === "grayscale")
      ? (isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor)
      : palette[0];

    ctx.beginPath();
    if (rimPerturb === 0) {
      ctx.arc(0, 0, maxR, 0, 2 * Math.PI);
    } else {
      const steps = 360;
      for (let i = 0; i <= steps; i++) {
        const th = (i / steps) * 2 * Math.PI;
        const rad = maxR * (1 + rimPerturb * 0.08 * Math.cos((activeM || 1) * th));
        const px = rad * Math.cos(th);
        const py = rad * Math.sin(th);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }
    ctx.stroke();

    // Borde externo concéntrico decorativo
    ctx.lineWidth = Math.max(0.8, state.strokeWidth * 0.45);
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(0, 0, maxR + 18, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.globalAlpha = 1.0;

    // Centro del cuenco
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, 2 * Math.PI);
    ctx.fillStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, 2 * Math.PI);
    ctx.fillStyle = isNegative ? (isInv ? "#000000" : "#ffffff") : (isCyano ? "#0d3153" : "#ffffff");
    ctx.fill();

    // Rayos nodales radiales primarios
    const rayAngles = [];
    if (activeM > 0) {
      for (let k = 0; k < 2 * activeM; k++) {
        rayAngles.push((Math.PI * (2 * k + 1)) / (2 * activeM));
      }
    }

    // Rayos secundarios de sobretonos para pasos 7 a 10
    const secondaryRayAngles = [];
    if (step >= 7 && activeM > 0) {
      for (let k = 0; k < 2 * activeM; k++) {
        secondaryRayAngles.push((Math.PI * k) / activeM);
      }
    }

    if (style === "sand") {
      const particleCounts = [4000, 8000, 15000, 25000, 38000, 52000, 68000, 84000, 98000, 115000];
      const nParticles = particleCounts[Math.min(Math.max(1, step) - 1, particleCounts.length - 1)];
      const rng = createLCG(2024 + activeM * 53 + activeN * 29 + step * 71);

      const sandColor = (isNegative)
        ? (isInv ? "#ffffff" : "#000000")
        : (isCyano ? "#dcf4ff" : palette[1 % palette.length]);
      ctx.fillStyle = sandColor;
      const grainSize = Math.max(1.8, state.strokeWidth * 0.7);

      const allRadii = [...primaryRadii, ...secondaryRadii];

      for (let i = 0; i < nParticles; i++) {
        let px, py;
        if (rayAngles.length > 0 && rng() < 0.40) {
          const useSec = (secondaryRayAngles.length > 0 && rng() < 0.35);
          const rayList = useSec ? secondaryRayAngles : rayAngles;
          const angBase = rayList[Math.floor(rng() * rayList.length)];
          const rVal = rng() * maxR;
          const jTh = (rng() + rng() - 1) * (0.05 / (activeM || 1));
          const finalTh = angBase + jTh;
          const jR = (rng() - 0.5) * 4;
          px = (rVal + jR) * Math.cos(finalTh);
          py = (rVal + jR) * Math.sin(finalTh);
        } else {
          const ringBase = (allRadii.length > 0) ? allRadii[Math.floor(rng() * allRadii.length)] : maxR * 0.5;
          const ang = rng() * 2 * Math.PI;
          const rimMod = (rimPerturb > 0) ? (1 + rimPerturb * 0.08 * Math.cos((activeM || 1) * ang)) : 1.0;
          const targetR = ringBase * rimMod;
          const jR = (rng() + rng() - 1) * 6.5;
          px = (targetR + jR) * Math.cos(ang);
          py = (targetR + jR) * Math.sin(ang);
        }

        if (Math.hypot(px, py) <= maxR) {
          ctx.fillRect(px - grainSize / 2, py - grainSize / 2, grainSize, grainSize);
        }
      }
    } else if (style === "waves") {
      // Campo de ondas concéntricas en expansión desde el centro según el paso
      const activeOuterR = maxR * (0.35 + 0.65 * (step / 10));
      const rings = Math.min(80, 20 + step * 6);
      const angSteps = Math.max(36, activeM * 16);

      for (let rIdx = 1; rIdx <= rings; rIdx++) {
        const rVal = (rIdx / rings) * activeOuterR;
        const rootX = (rVal / maxR) * maxRoot;
        const besselVal = besselJ(activeM, rootX);

        for (let aIdx = 0; aIdx < angSteps; aIdx++) {
          const th = (aIdx / angSteps) * 2 * Math.PI;
          const angVal = Math.cos((activeM || 1) * th);
          const amp = Math.abs(besselVal * angVal);
          const alpha = Math.min(0.85, Math.pow(amp, 1.1));

          if (alpha > 0.06) {
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = isNegative
              ? (isInv ? "#ffffff" : "#000000")
              : (isCyano ? "#0284c7" : palette[aIdx % palette.length]);

            const thNext = ((aIdx + 1) / angSteps) * 2 * Math.PI;
            const rNext = ((rIdx + 1) / rings) * activeOuterR;

            ctx.beginPath();
            ctx.arc(0, 0, rNext, th, thNext);
            ctx.arc(0, 0, rVal, thNext, th, true);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }
      }
    } else {
      // Modo Vectorial / Líneas Nodales nítidas (Bézier continuas)
      // 1. Anillos nodales primarios
      primaryRadii.forEach((rNodal, idx) => {
        ctx.beginPath();
        ctx.lineWidth = Math.max(1.8, state.strokeWidth * (1.3 - idx * 0.08));

        if (style === "colors") {
          ctx.strokeStyle = palette[idx % palette.length];
        } else if (style === "grayscale") {
          const gList = isInv ? VELADURA_GRAYS_INV : VELADURA_GRAYS;
          ctx.strokeStyle = gList[Math.min(idx, gList.length - 1)];
        } else {
          ctx.strokeStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
        }

        if (rimPerturb === 0) {
          ctx.arc(0, 0, rNodal, 0, 2 * Math.PI);
        } else {
          const nPts = 180;
          for (let i = 0; i <= nPts; i++) {
            const th = (i / nPts) * 2 * Math.PI;
            const rad = rNodal * (1 + rimPerturb * 0.08 * Math.cos((activeM || 1) * th));
            const px = rad * Math.cos(th);
            const py = rad * Math.sin(th);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
        }
        ctx.stroke();
      });

      // 2. Anillos de sobretonos secundarios (Pasos 5 a 10)
      secondaryRadii.forEach((rSec, idx) => {
        ctx.beginPath();
        ctx.lineWidth = Math.max(0.9, state.strokeWidth * 0.55);
        ctx.globalAlpha = 0.65;

        if (style === "colors") {
          ctx.strokeStyle = palette[(idx + primaryRadii.length) % palette.length];
        } else if (style === "grayscale") {
          const gList = isInv ? VELADURA_GRAYS_INV : VELADURA_GRAYS;
          ctx.strokeStyle = gList[(idx + 2) % gList.length];
        } else {
          ctx.strokeStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
        }

        const nPts = 180;
        for (let i = 0; i <= nPts; i++) {
          const th = (i / nPts) * 2 * Math.PI;
          const rad = rSec * (1 + rimPerturb * 0.05 * Math.cos((activeM || 1) * th));
          const px = rad * Math.cos(th);
          const py = rad * Math.sin(th);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.globalAlpha = 1.0;
      });

      // 3. Rayos nodales primarios
      rayAngles.forEach((th, idx) => {
        ctx.beginPath();
        ctx.lineWidth = Math.max(1.4, state.strokeWidth * 1.0);
        if (style === "colors") {
          ctx.strokeStyle = palette[(idx + primaryRadii.length) % palette.length];
        } else if (style === "grayscale") {
          const gList = isInv ? VELADURA_GRAYS_INV : VELADURA_GRAYS;
          ctx.strokeStyle = gList[Math.min(idx, gList.length - 1)];
        } else {
          ctx.strokeStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
        }

        ctx.moveTo(0, 0);
        const rimMod = (rimPerturb > 0) ? (1 + rimPerturb * 0.08 * Math.cos((activeM || 1) * th)) : 1.0;
        const endR = maxR * rimMod;
        ctx.lineTo(endR * Math.cos(th), endR * Math.sin(th));
        ctx.stroke();
      });

      // 4. Rayos secundarios sutiles de sobretonos (Pasos 7 a 10)
      secondaryRayAngles.forEach((th, idx) => {
        ctx.beginPath();
        ctx.lineWidth = Math.max(0.8, state.strokeWidth * 0.45);
        ctx.globalAlpha = 0.50;
        if (style === "colors") {
          ctx.strokeStyle = palette[(idx + primaryRadii.length + rayAngles.length) % palette.length];
        } else {
          ctx.strokeStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
        }
        ctx.moveTo(0, 0);
        const rimMod = (rimPerturb > 0) ? (1 + rimPerturb * 0.08 * Math.cos((activeM || 1) * th)) : 1.0;
        ctx.lineTo(maxR * rimMod * Math.cos(th), maxR * rimMod * Math.sin(th));
        ctx.stroke();
        ctx.globalAlpha = 1.0;
      });
    }

    ctx.restore();
  }


// --------------------------------------------------------------------------
  // Algoritmo 6.3: Armonógrafo Musical (Intervalos y Acordes de Pitágoras)
  // --------------------------------------------------------------------------
  function drawHarmonograph(ctx, step, interval_param, damping_param, phase_param, stroke_param, style_param, inkColor, bgColor) {
    if (step === 0) return;

    const interval = interval_param || "fifth";
    const dampingVal = Math.max(0, parseInt(damping_param !== undefined ? damping_param : "12", 10));
    const phaseDeg = parseInt(phase_param !== undefined ? phase_param : "45", 10);
    const strokeEffect = stroke_param || "ribbon";
    const style = style_param || "colors";

    const isNegative = (state.viewMode === "negative");
    const isCyano = (state.viewMode === "cyanotype");
    const isInv = state.invert;

    const palKey = state.patternParams.harmoPalette || "ocean";
    const palette = (state.patternParams.harmoPaletteColors && state.patternParams.harmoPaletteColors.length)
      ? state.patternParams.harmoPaletteColors
      : (HAT_PALETTES[palKey] ? HAT_PALETTES[palKey].colors : HAT_PALETTES.ocean.colors);

    ctx.save();

    let fx1 = 3, fy1 = 2, fx2 = 0, fy2 = 0;
    switch (interval) {
      case "octave": fx1 = 2; fy1 = 1; break;
      case "fifth": fx1 = 3; fy1 = 2; break;
      case "fourth": fx1 = 4; fy1 = 3; break;
      case "major_third": fx1 = 5; fy1 = 4; break;
      case "major_chord": fx1 = 5; fy1 = 4; fx2 = 6; fy2 = 3; break;
      case "unison": fx1 = 1; fy1 = 1; break;
      case "pythagorean_scale": fx1 = 9; fy1 = 8; break;
      default: fx1 = 3; fy1 = 2; break;
    }

    const d = 0.00008 * dampingVal;
    const p1 = (phaseDeg * Math.PI) / 180;
    const p2 = Math.PI / 2;

    const A1 = 780;
    const A2 = (fx2 > 0) ? 220 : 0;
    const A3 = 780;
    const A4 = (fy2 > 0) ? 220 : 0;

    // Duración estrictamente creciente de 1 a 10:
    // Paso 1: 3.5s (1 órbita primordial limpia para que no vaya directo a la última)
    // Pasos 2 a 10: expansión armónica de 17s a 330s
    const maxT = (step === 1) ? 3.5 : (8 + Math.pow(step - 1, 2) * 3.3 + (step - 1) * 6);
    const dt = 0.015;

    const pts = [];
    for (let t = 0; t <= maxT; t += dt) {
      const env = Math.exp(-d * t);
      const x = (A1 * Math.sin(2 * Math.PI * (fx1 / 10) * t + p1) + A2 * Math.sin(2 * Math.PI * (fx2 / 10) * t)) * env;
      const y = (A3 * Math.sin(2 * Math.PI * (fy1 / 10) * t + p2) + A4 * Math.sin(2 * Math.PI * (fy2 / 10) * t)) * env;

      const dx = 2 * Math.PI * (fx1 / 10) * A1 * Math.cos(2 * Math.PI * (fx1 / 10) * t + p1) * env;
      const dy = 2 * Math.PI * (fy1 / 10) * A3 * Math.cos(2 * Math.PI * (fy1 / 10) * t + p2) * env;
      const speed = Math.hypot(dx, dy) || 1;
      const nx = -dy / speed;
      const ny = dx / speed;
      const tangAngle = Math.atan2(dy, dx);

      pts.push({ x, y, nx, ny, tangAngle, frac: t / maxT });
    }

    if (pts.length >= 2) {
      if (strokeEffect === "ribbon") {
        const computeW = (pt) => {
          const ad = pt.tangAngle - Math.PI / 4;
          return Math.max(1.2, state.strokeWidth * (0.8 + 2.2 * Math.pow(Math.sin(ad), 2)));
        };

        const segCount = pts.length - 1;
        const numBands = Math.min(32, Math.max(8, step * 3));
        const bandSize = Math.floor(segCount / numBands);

        for (let b = 0; b < numBands; b++) {
          const start = b * bandSize;
          const end = (b === numBands - 1) ? segCount : (b + 1) * bandSize;
          if (start >= end) continue;

          let segColor;
          if (style === "colors" || style === "gradient") {
            const h = (b / numBands) * 360 + (step * 20);
            segColor = `hsl(${h % 360}, 90%, 55%)`;
          } else if (style === "grayscale") {
            const gList = isInv ? VELADURA_GRAYS_INV : VELADURA_GRAYS;
            segColor = gList[b % gList.length];
          } else {
            segColor = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
          }

          ctx.fillStyle = segColor;
          ctx.strokeStyle = segColor;
          ctx.lineWidth = Math.max(0.6, state.strokeWidth * 0.25);

          ctx.beginPath();
          const p0 = pts[start];
          const w0 = computeW(p0);
          ctx.moveTo(p0.x + p0.nx * w0, p0.y + p0.ny * w0);

          for (let i = start; i < end; i++) {
            const ptA = pts[i];
            const ptB = pts[i + 1];
            const wB = computeW(ptB);
            const nx1 = ptA.x + ptA.nx * computeW(ptA);
            const ny1 = ptA.y + ptA.ny * computeW(ptA);
            const nx2 = ptB.x + ptB.nx * wB;
            const ny2 = ptB.y + ptB.ny * wB;
            ctx.quadraticCurveTo(nx1, ny1, (nx1 + nx2) / 2, (ny1 + ny2) / 2);
          }
          const pEnd = pts[end];
          const wEnd = computeW(pEnd);
          ctx.lineTo(pEnd.x + pEnd.nx * wEnd, pEnd.y + pEnd.ny * wEnd);
          ctx.lineTo(pEnd.x - pEnd.nx * wEnd, pEnd.y - pEnd.ny * wEnd);

          for (let i = end - 1; i >= start; i--) {
            const ptA = pts[i + 1];
            const ptB = pts[i];
            const wB = computeW(ptB);
            const nx1 = ptA.x - ptA.nx * computeW(ptA);
            const ny1 = ptA.y - ptA.ny * computeW(ptA);
            const nx2 = ptB.x - ptB.nx * wB;
            const ny2 = ptB.y - ptB.ny * wB;
            ctx.quadraticCurveTo(nx1, ny1, (nx1 + nx2) / 2, (ny1 + ny2) / 2);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else {
        ctx.strokeStyle = (style === "colors" || style === "gradient")
          ? palette[0]
          : (isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor);
        ctx.lineWidth = Math.max(1.4, state.strokeWidth * 1.1);

        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 0; i < pts.length - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) / 2;
          const my = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
        }
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  // =========================================================================
  // CIMÁTICA Y MÚSICA: NOTAS MUSICALES Y ACORDES (CYMASCOPE EN AGUA)
  // =========================================================================

  const NOTE_DEFS = {
    "do":    { name: "Do",   m: 8,  k1: 3.2, k2: 7.2,  eyeR: 0.24, sharp: 2.2, color: "#e11d48", hue: 350, desc: "8 pétalos con pupila central" },
    "do_s":  { name: "Do#",  m: 8,  k1: 4.2, k2: 8.4,  eyeR: 0.16, sharp: 1.6, color: "#ea580c", hue: 25,  desc: "Rosetón octogonal de 8 lóbulos" },
    "re":    { name: "Re",   m: 8,  k1: 3.0, k2: 6.4,  eyeR: 0.18, sharp: 2.6, color: "#d97706", hue: 42,  desc: "Estrella de 8 puntas con núcleo radiante" },
    "re_s":  { name: "Re#",  m: 0,  k1: 5.5, k2: 11.0, eyeR: 0.08, sharp: 1.0, color: "#ca8a04", hue: 58,  desc: "Anillos concéntricos puros de Faraday" },
    "mi":    { name: "Mi",   m: 6,  k1: 3.2, k2: 6.8,  eyeR: 0.12, sharp: 3.0, color: "#65a30d", hue: 92,  desc: "Estrella cristalina de 6 vértices" },
    "fa":    { name: "Fa",   m: 6,  k1: 2.8, k2: 6.0,  eyeR: 0.22, sharp: 2.4, color: "#16a34a", hue: 142, desc: "Tríada y hexágono de espinas de agua" },
    "fa_s":  { name: "Fa#",  m: 12, k1: 4.2, k2: 9.0,  eyeR: 0.28, sharp: 1.8, color: "#0d9488", hue: 175, desc: "Corona de 12 pétalos finos" },
    "sol":   { name: "Sol",  m: 10, k1: 4.0, k2: 8.0,  eyeR: 0.16, sharp: 2.0, color: "#0284c7", hue: 205, desc: "Rosetón denso de 10 lóbulos" },
    "sol_s": { name: "Sol#", m: 10, k1: 4.5, k2: 9.5,  eyeR: 0.14, sharp: 2.4, color: "#1d4ed8", hue: 235, desc: "Margarita sónica de 10 pétalos" },
    "la":    { name: "La",   m: 2,  k1: 2.5, k2: 5.0,  eyeR: 0.26, sharp: 1.6, color: "#4f46e5", hue: 265, desc: "Simetría bilateral de 2 lóbulos (La 440 Hz)" },
    "la_s":  { name: "La#",  m: 10, k1: 3.8, k2: 7.5,  eyeR: 0.32, sharp: 1.8, color: "#7c3aed", hue: 290, desc: "Corona radiante de 10 aspas" },
    "si":    { name: "Si",   m: 6,  k1: 3.5, k2: 7.5,  eyeR: 0.18, sharp: 2.0, color: "#c026d3", hue: 320, desc: "Flor hexagonal de 6 pétalos de agua" }
  };

  const CHORD_DEFS = {
    "do_mayor":     { name: "Do Mayor", notes: ["do", "mi", "sol"] },
    "la_menor":     { name: "La Menor", notes: ["la", "do", "mi"] },
    "sol_septima":  { name: "Sol 7ª",   notes: ["sol", "si", "re", "fa"] },
    "fa_mayor":     { name: "Fa Mayor", notes: ["fa", "la", "do"] },
    "quinta_do_sol":{ name: "Quinta Justa", notes: ["do", "sol"] },
    "octava_do":    { name: "Octava Do",    notes: ["do", "do"] }
  };

  const NOTE_FREQS = {
    "do": 261.63, "do_s": 277.18, "re": 293.66, "re_s": 311.13,
    "mi": 329.63, "fa": 349.23, "fa_s": 369.99, "sol": 392.00,
    "sol_s": 415.30, "la": 440.00, "la_s": 466.16, "si": 493.88
  };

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

  function getCymaticFrequencies(mode, noteKey, chordKey, octave) {
    const octOffset = Math.max(-1, Math.min(1, octave - 3));
    const mult = Math.pow(2, octOffset);
    const notes = (mode === "chord")
      ? (CHORD_DEFS[chordKey] ? CHORD_DEFS[chordKey].notes : ["do", "mi", "sol"])
      : [noteKey];

    return notes.map((k, idx) => {
      let base = NOTE_FREQS[k] || 261.63;
      if (chordKey === "octava_do" && idx === 1) base *= 2;
      return +(base * mult).toFixed(2);
    });
  }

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
    } else {
      const mode = params.noteMode || "single";
      const noteKey = params.noteSelect || "do";
      const chordKey = params.chordSelect || "do_mayor";
      const octave = parseInt(params.cymaticOctave || "2", 10);
      return getCymaticFrequencies(mode, noteKey, chordKey, octave);
    }
  }

  // Sintetizador acústico Web Audio API para notas y acordes de cimática
  const cymaticAudio = {
    ctx: null,
    oscillators: [],
    masterGain: null,
    fadeTimeout: null,
    isPlaying: false
  };

  function playCymaticAudio(patternId, patternParams) {
    try {
      const AudioContext = (typeof window !== "undefined") ? (window.AudioContext || window.webkitAudioContext) : null;
      if (!AudioContext) return;

      stopCymaticAudio(0.08);

      if (!cymaticAudio.ctx) {
        cymaticAudio.ctx = new AudioContext();
      }
      if (cymaticAudio.ctx.state === "suspended") {
        cymaticAudio.ctx.resume();
      }

      const actx = cymaticAudio.ctx;
      const masterGain = actx.createGain();
      masterGain.connect(actx.destination);
      masterGain.gain.setValueAtTime(0.0001, actx.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(0.24, actx.currentTime + 0.30);

      const pId = patternId || state.currentPatternId;
      const freqs = getCymaticPatternFrequencies(pId, patternParams);

      cymaticAudio.oscillators = [];
      cymaticAudio.masterGain = masterGain;
      cymaticAudio.isPlaying = true;

      const perVoiceGain = 1.0 / Math.max(1, freqs.length);

      freqs.forEach((f, fIdx) => {
        const osc = actx.createOscillator();
        const vGain = actx.createGain();

        if (pId === "chladni") {
          // Timbre de placa metálica frotada con arco
          osc.type = "sawtooth";
          const filter = actx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(Math.min(2200, f * 3.5), actx.currentTime);
          vGain.gain.setValueAtTime(perVoiceGain * 0.40, actx.currentTime);
          osc.connect(filter);
          filter.connect(vGain);
        } else if (pId === "bessel") {
          // Timbre cuenco tibetano meditativo con batido LFO
          osc.type = "sine";
          osc.frequency.setValueAtTime(f, actx.currentTime);
          vGain.gain.setValueAtTime(perVoiceGain * 0.65, actx.currentTime);

          if (fIdx === 0) {
            const lfo = actx.createOscillator();
            const lfoGain = actx.createGain();
            lfo.frequency.setValueAtTime(2.2, actx.currentTime);
            lfoGain.gain.setValueAtTime(perVoiceGain * 0.15, actx.currentTime);
            lfo.connect(vGain.gain);
            lfo.start();
            cymaticAudio.oscillators.push(lfo);
          }
          osc.connect(vGain);
        } else {
          // Senoidal puro (notas CymaScope y armonógrafo pitagórico)
          osc.type = "sine";
          osc.frequency.setValueAtTime(f, actx.currentTime);
          vGain.gain.setValueAtTime(perVoiceGain * 0.70, actx.currentTime);
          osc.connect(vGain);

          // Segundo armónico suave para calidez
          const oscHarm = actx.createOscillator();
          const harmGain = actx.createGain();
          oscHarm.type = "sine";
          oscHarm.frequency.setValueAtTime(f * 2, actx.currentTime);
          harmGain.gain.setValueAtTime(perVoiceGain * 0.22, actx.currentTime);
          oscHarm.connect(harmGain);
          harmGain.connect(masterGain);
          oscHarm.start();
          cymaticAudio.oscillators.push(oscHarm);
        }

        vGain.connect(masterGain);
        osc.start();
        cymaticAudio.oscillators.push(osc);
      });
    } catch (err) {
      console.warn("Web Audio API cymatics:", err);
    }
  }

  function fadeOutCymaticAudio(fadeDuration = 2.5) {
    if (!cymaticAudio.isPlaying || !cymaticAudio.masterGain || !cymaticAudio.ctx) return;
    try {
      const actx = cymaticAudio.ctx;
      const mg = cymaticAudio.masterGain;
      const now = actx.currentTime;
      mg.gain.cancelScheduledValues(now);
      mg.gain.setValueAtTime(mg.gain.value, now);
      mg.gain.linearRampToValueAtTime(0.0001, now + fadeDuration);

      setTimeout(() => {
        stopCymaticAudio(0);
      }, fadeDuration * 1000 + 40);
    } catch (e) {
      stopCymaticAudio(0);
    }
  }

  function stopCymaticAudio(immediateFade = 0.1) {
    if (cymaticAudio.fadeTimeout) {
      clearTimeout(cymaticAudio.fadeTimeout);
      cymaticAudio.fadeTimeout = null;
    }
    if (!cymaticAudio.isPlaying) return;
    cymaticAudio.isPlaying = false;

    if (cymaticAudio.masterGain && cymaticAudio.ctx && immediateFade > 0) {
      try {
        const actx = cymaticAudio.ctx;
        const mg = cymaticAudio.masterGain;
        const now = actx.currentTime;
        mg.gain.cancelScheduledValues(now);
        mg.gain.setValueAtTime(mg.gain.value, now);
        mg.gain.linearRampToValueAtTime(0.0001, now + immediateFade);
        setTimeout(() => {
          cleanupOscillators();
        }, immediateFade * 1000 + 20);
        return;
      } catch (e) {}
    }
    cleanupOscillators();
  }

  function cleanupOscillators() {
    cymaticAudio.oscillators.forEach(osc => {
      try { osc.stop(); osc.disconnect(); } catch (e) {}
    });
    cymaticAudio.oscillators = [];
    if (cymaticAudio.masterGain) {
      try { cymaticAudio.masterGain.disconnect(); } catch (e) {}
      cymaticAudio.masterGain = null;
    }
  }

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

    // 1. Plato circular del cimascopio
    if (style === "psychedelic") {
      ctx.strokeStyle = "hsl(280, 100%, 75%)";
    } else if (style === "colors") {
      ctx.strokeStyle = NOTE_DEFS[activeNotes[0]].color;
    } else if (isCyano || style === "cymaprussian") {
      ctx.strokeStyle = "#dcf4ff";
    } else {
      ctx.strokeStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
    }

    ctx.lineWidth = Math.max(2.2, state.strokeWidth * 1.5);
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

    // Borde concéntrico exterior
    ctx.lineWidth = Math.max(0.8, state.strokeWidth * 0.4);
    ctx.globalAlpha = 0.40;
    ctx.beginPath();
    ctx.arc(0, 0, maxR + 16, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.globalAlpha = 1.0;

    // Progresión de pasos (1 a 10)
    const ringsCount = Math.min(detail, Math.max(2, Math.round(detail * (step / 10))));
    const angularResolution = 240;

    // Evaluación de la altura y color compuesto en coordenadas polares
    function evalWavePoint(rFrac, th) {
      let totalH = 0;
      let vx = 0;
      let vy = 0;

      activeNotes.forEach((nKey, nIdx) => {
        const nDef = NOTE_DEFS[nKey] || NOTE_DEFS["do"];
        const m = nDef.m;
        const phaseOffset = (nIdx * Math.PI) / (activeNotes.length * (m || 2));
        const thMod = th + phaseOffset;

        let waveH;
        if (m === 0) {
          waveH = 0.045 * Math.cos(24 * thMod) + 0.02 * Math.cos(48 * thMod);
        } else if (m === 2) {
          const cos2 = Math.cos(2 * thMod);
          waveH = 0.18 * Math.pow(Math.abs(cos2), nDef.sharp) * Math.sign(cos2) + 0.05 * Math.cos(6 * thMod);
        } else {
          const cosM = Math.cos(m * thMod);
          const petalEnv = Math.pow(Math.abs(cosM), nDef.sharp) * Math.sign(cosM);
          waveH = 0.14 * petalEnv + Math.cos(m * 2 * thMod) * 0.04;
        }
        const octMod = (octave > 2) ? 0.03 * Math.cos(m * octave * thMod) : 0;
        const hContrib = waveH + octMod;
        totalH += hContrib;

        const hRad = ((nDef.hue || 0) * Math.PI) / 180;
        const w = 0.5 + 0.5 * (m === 0 ? Math.cos(16 * thMod) : Math.cos(m * thMod));
        vx += Math.cos(hRad) * w;
        vy += Math.sin(hRad) * w;
      });

      const avgH = totalH / activeNotes.length;
      let hue = (Math.atan2(vy, vx) * 180) / Math.PI;
      if (hue < 0) hue += 360;

      return { avgH, hue };
    }

    // A) ANILLOS Y PÉTALOS CON CLAROSCURO VOLUMÉTRICO Y MEZCLA PSICODÉLICA
    for (let rIdx = 1; rIdx <= ringsCount; rIdx++) {
      const fracR = rIdx / ringsCount;
      const baseR = maxR * (0.10 + 0.86 * fracR);

      const ringPts = [];
      for (let a = 0; a <= angularResolution; a++) {
        const th = (a / angularResolution) * 2 * Math.PI;
        const wave = evalWavePoint(fracR, th);
        const totalR = baseR * (1 + wave.avgH * Math.sin(fracR * Math.PI));
        ringPts.push({
          x: totalR * Math.cos(th),
          y: totalR * Math.sin(th),
          waveH: wave.avgH,
          hue: wave.hue,
          th: th
        });
      }

      if (style === "cymaprussian" || style === "caustics") {
        // 1. Valle en sombra (Trough) - Azul de Prusia profundo (volumen de agua)
        ctx.lineWidth = Math.max(12, state.strokeWidth * 4.2);
        ctx.strokeStyle = "rgba(3, 16, 38, 0.65)";
        ctx.beginPath();
        ctx.moveTo(ringPts[0].x, ringPts[0].y);
        for (let i = 1; i < ringPts.length; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
        ctx.closePath();
        ctx.stroke();

        // 2. Flanco ascendente (Slope) - Azul medio de agua viva
        ctx.lineWidth = Math.max(5.5, state.strokeWidth * 2.0);
        ctx.strokeStyle = "rgba(28, 105, 175, 0.70)";
        ctx.beginPath();
        ctx.moveTo(ringPts[0].x, ringPts[0].y);
        for (let i = 1; i < ringPts.length; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
        ctx.closePath();
        ctx.stroke();

        // 3. Cresta reflectante (Peak highlight) - Blanco puro de cáustica
        ctx.lineWidth = (rIdx % 2 === 0) ? Math.max(1.8, state.strokeWidth * 1.1) : Math.max(1.0, state.strokeWidth * 0.6);
        ctx.strokeStyle = "rgba(235, 250, 255, 0.95)";
        ctx.beginPath();
        ctx.moveTo(ringPts[0].x, ringPts[0].y);
        for (let i = 1; i < ringPts.length; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
        ctx.closePath();
        ctx.stroke();

      } else if (style === "psychedelic") {
        // Mapeo cromático psicodélico por segmentos armónicos continuos
        const segCount = 48;
        const ptsPerSeg = Math.floor(ringPts.length / segCount);

        for (let s = 0; s < segCount; s++) {
          const startIdx = s * ptsPerSeg;
          const endIdx = (s === segCount - 1) ? ringPts.length - 1 : (s + 1) * ptsPerSeg;
          const midPt = ringPts[Math.floor((startIdx + endIdx) / 2)];

          const hShift = (midPt.hue + fracR * 140) % 360;
          const light = 50 + midPt.waveH * 35;
          const sat = 95;

          // Valle profundo saturado
          ctx.lineWidth = Math.max(10, state.strokeWidth * 3.8);
          ctx.strokeStyle = `hsla(${hShift}, ${sat}%, ${Math.max(15, light - 30)}%, 0.50)`;
          ctx.beginPath();
          ctx.moveTo(ringPts[startIdx].x, ringPts[startIdx].y);
          for (let i = startIdx + 1; i <= endIdx; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
          ctx.stroke();

          // Cresta de luz iridiscente
          ctx.lineWidth = Math.max(2.0, state.strokeWidth * 1.2);
          ctx.strokeStyle = `hsla(${hShift}, 80%, ${Math.min(95, light + 20)}%, 0.95)`;
          ctx.beginPath();
          ctx.moveTo(ringPts[startIdx].x, ringPts[startIdx].y);
          for (let i = startIdx + 1; i <= endIdx; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
          ctx.stroke();
        }

      } else if (style === "colors") {
        const primHue = NOTE_DEFS[activeNotes[0]].hue || 350;

        // Valle en sombra del mismo tono
        ctx.lineWidth = Math.max(9, state.strokeWidth * 3.2);
        ctx.strokeStyle = `hsla(${primHue}, 85%, 20%, 0.60)`;
        ctx.beginPath();
        ctx.moveTo(ringPts[0].x, ringPts[0].y);
        for (let i = 1; i < ringPts.length; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
        ctx.closePath();
        ctx.stroke();

        // Flanco saturado
        ctx.lineWidth = Math.max(4.5, state.strokeWidth * 1.8);
        ctx.strokeStyle = `hsla(${primHue}, 90%, 50%, 0.75)`;
        ctx.beginPath();
        ctx.moveTo(ringPts[0].x, ringPts[0].y);
        for (let i = 1; i < ringPts.length; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
        ctx.closePath();
        ctx.stroke();

        // Cresta luminosa
        ctx.lineWidth = Math.max(1.6, state.strokeWidth * 1.0);
        ctx.strokeStyle = `hsla(${primHue}, 70%, 88%, 0.95)`;
        ctx.beginPath();
        ctx.moveTo(ringPts[0].x, ringPts[0].y);
        for (let i = 1; i < ringPts.length; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
        ctx.closePath();
        ctx.stroke();

      } else {
        // Vector limpio para negativo fotográfico láser
        ctx.lineWidth = (rIdx % 2 === 0) ? Math.max(1.8, state.strokeWidth * 1.1) : Math.max(1.0, state.strokeWidth * 0.6);
        ctx.strokeStyle = isNegative ? (isInv ? "#ffffff" : "#000000") : inkColor;
        ctx.beginPath();
        ctx.moveTo(ringPts[0].x, ringPts[0].y);
        for (let i = 1; i < ringPts.length; i++) ctx.lineTo(ringPts[i].x, ringPts[i].y);
        ctx.closePath();
        ctx.stroke();
      }
    }

    // B) Pupila / Rosetón central con relieve y claroscuro
    const primDef = NOTE_DEFS[activeNotes[0]];
    const eyeRadius = maxR * primDef.eyeR;
    const primM2 = primDef.m;

    ctx.lineWidth = Math.max(2.0, state.strokeWidth * 1.4);
    ctx.strokeStyle = (style === "cymaprussian" || isCyano)
      ? "#ffffff"
      : (style === "colors" ? primDef.color : (style === "psychedelic" ? "hsl(50, 100%, 80%)" : inkColor));

    ctx.beginPath();
    if (primM2 === 0) {
      ctx.arc(0, 0, eyeRadius, 0, 2 * Math.PI);
    } else {
      const eyePts = 120;
      for (let i = 0; i <= eyePts; i++) {
        const th = (i / eyePts) * 2 * Math.PI;
        const r = eyeRadius * (1 + 0.18 * Math.cos(primM2 * th));
        const px = r * Math.cos(th);
        const py = r * Math.sin(th);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }
    ctx.stroke();

    // Núcleo brillante central
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(4, eyeRadius * 0.28), 0, 2 * Math.PI);
    ctx.stroke();

    // C) Crestas de agua radiales con relieve
    if (step >= 4 && primM2 > 0) {
      const nSpokes = (step >= 7) ? (2 * primM2) : primM2;
      for (let s = 0; s < nSpokes; s++) {
        const ang = (s * 2 * Math.PI / nSpokes);
        const midR = maxR * 0.55;
        const endR = maxR * 0.95;
        const waveOffset = (s % 2 === 0 ? 0.04 : -0.04);
        const midX = midR * Math.cos(ang + waveOffset);
        const midY = midR * Math.sin(ang + waveOffset);
        const endX = endR * Math.cos(ang);
        const endY = endR * Math.sin(ang);

        // Flanco sombra
        ctx.lineWidth = Math.max(4, state.strokeWidth * 1.5);
        ctx.globalAlpha = 0.40;
        ctx.strokeStyle = (style === "cymaprussian" || isCyano) ? "rgba(10, 40, 90, 0.6)" : "rgba(0,0,0,0.3)";
        ctx.beginPath();
        ctx.moveTo(eyeRadius * 0.8 * Math.cos(ang), eyeRadius * 0.8 * Math.sin(ang));
        ctx.quadraticCurveTo(midX, midY, endX, endY);
        ctx.stroke();

        // Cresta de luz
        ctx.lineWidth = Math.max(1.2, state.strokeWidth * 0.7);
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = (style === "cymaprussian" || isCyano) ? "#ffffff" : (style === "psychedelic" ? "hsl(180, 100%, 85%)" : primDef.color);
        ctx.beginPath();
        ctx.moveTo(eyeRadius * 0.8 * Math.cos(ang), eyeRadius * 0.8 * Math.sin(ang));
        ctx.quadraticCurveTo(midX, midY, endX, endY);
        ctx.stroke();
      }
    }

    ctx.globalAlpha = 1.0;
    ctx.restore();
  }

  // Iniciar al cargar el DOM
  document.addEventListener("DOMContentLoaded", init);
})();
