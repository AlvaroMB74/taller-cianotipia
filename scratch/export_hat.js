/**
 * Taller de Cianotipia Matemática - CPI Ponte Carreira
 * Motor de generación y visualización de patrones matemáticos
 */

let getHatPatchesExport;
  'use strict';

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
          maxSteps: 8,
          defaultStep: 4,
          controls: [
            {
              id: "regType",
              type: "select",
              label: "Polígono regular:",
              options: [
                { value: "hex", label: "Hexagonal (6.6.6 - Panal de abeja)" },
                { value: "square", label: "Cuadrada (4.4.4.4 - Enlosado regular)" },
                { value: "triangle", label: "Triangular (3.3.3.3.3.3 - Red Delta)" }
              ],
              default: "hex"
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
            }
          ]
        },
        semiregular: {
          id: "semiregular",
          name: "Las 8 Teselaciones Semirregulares (Arquimedianas)",
          isBase: false,
          description: "Las 8 únicas teselaciones semirregulares posibles del plano euclídeo (Kepler, 1619), donde dos o más polígonos regulares comparten la misma secuencia exacta en cada vértice, más el teselado pentagonal de El Cairo.",
          formula: "\\text{Las 8 combinaciones de Kepler: } 4.8.8, \\; 3.6.3.6, \\; 3.12.12, \\; 3.4.6.4, \\; 4.6.12, \\; 3.3.3.4.4, \\; 3.3.4.3.4, \\; 3.3.3.3.6",
          maxSteps: 8,
          defaultStep: 4,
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
            }
          ]
        },
        penrose_p2: {
          id: "penrose_p2",
          name: "Teselación de Penrose P2 (Cometas y Dardos)",
          isBase: false,
          description: "La célebre teselación cuasiperiódica descubierta por Sir Roger Penrose en 1974 compuesta por dos cuadriláteros áureos: Cometas (Kites, ángulos de 72°, 72°, 72°, 144°) y Dardos (Darts, con ángulo reflex cóncavo de 216°). Posee simetría rotacional 5-fold y una proporción de cometas a dardos que converge exactamente al número áureo \\(\\phi \\approx 1.618\\).",
          formula: "\\phi = \\frac{1+\\sqrt{5}}{2} \\approx 1.618 \\quad | \\quad \\lim_{n\\to\\infty} \\frac{N_\\text{cometas}}{N_\\text{dardos}} = \\phi",
          maxSteps: 6,
          defaultStep: 3,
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
            }
          ]
        },
        penrose: {
          id: "penrose",
          name: "Teselación de Penrose P3 (Rombos Áureos)",
          isBase: false,
          description: "Descubierta por Sir Roger Penrose (1977). Utiliza dos rombos áureos: Rombo grueso (ángulos de 72° y 108°) y Rombo fino (ángulos de 36° y 144°) en base a la sección áurea \\(\\phi \\approx 1.618\\). Posee simetría rotacional quíntuple (orden 5), base geométrica de los cuasicristales galardonados con el Nobel de Química en 2011.",
          formula: "\\phi = \\frac{1+\\sqrt{5}}{2} \\approx 1.618 \\quad | \\quad \\lim_{n\\to\\infty} \\frac{N_\\text{gruesos}}{N_\\text{finos}} = \\phi",
          maxSteps: 6,
          defaultStep: 3,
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
            }
          ]
        },
        einstein: {
          id: "einstein",
          name: "Tesela Monotile 'El Sombrero' (Einstein, 2023)",
          isBase: false,
          description: "¡El descubrimiento matemático de 2023! Resuelve el 'Problema de Einstein' (del alemán ein Stein: 'una sola piedra'): encontrar una única tesela capaz de embaldosar el plano entero de manera aperiódica (sin repetirse periódicamente jamás por traslación). Descubierto por David Smith, Joseph Myers, Craig Kaplan y Chaim Goodman-Strauss.",
          formula: "\\text{Monotile Aperiódico 'El Sombrero' (2023): Teselación aperiódica pura}",
          maxSteps: 3,
          defaultStep: 2,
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
          description: "Simula una rueda de radio r rodando dentro de un aro de radio R con un lápiz a distancia d. El número de pétalos y vueltas para cerrarse depende de la fracción irreducible r/R (MCM / MCD).",
          formula: "x(\\theta)=(R-r)\\cos\\theta + d\\cos\\left(\\frac{R-r}{r}\\theta\\right), \\; y(\\theta)=(R-r)\\sin\\theta - d\\sin\\left(\\frac{R-r}{r}\\theta\\right)",
          maxSteps: 10,
          defaultStep: 8,
          controls: [
            { id: "spiroR", type: "range", label: "Radio Aro Mayor (R):", min: 120, max: 320, step: 5, default: 240, unit: " mm" },
            { id: "spiror", type: "range", label: "Radio Rueda Menor (r):", min: 20, max: 180, step: 2, default: 68, unit: " mm" },
            { id: "spirod", type: "range", label: "Posición Lápiz (d):", min: 20, max: 180, step: 2, default: 110, unit: " mm" }
          ]
        },
        sunflower: {
          id: "sunflower",
          name: "Filotaxis Áurea (Girasol)",
          isBase: false,
          description: "Puntos distribuidos en coordenadas polares usando el ángulo áureo (137.5077°), idéntico al empaquetamiento óptimo de semillas en girasoles y piñas.",
          formula: "r = c\\sqrt{n}, \\quad \\theta = n \\cdot 137.5077^\\circ",
          maxSteps: 10,
          defaultStep: 6,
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
          name: "Rosa Polar Armónica",
          isBase: false,
          description: "Curvas polares sinusoidales cerradas. Si k es impar tiene k pétalos; si k es par tiene 2k pétalos.",
          formula: "r = A \\cdot \\cos(k \\cdot \\theta)",
          maxSteps: 8,
          defaultStep: 5,
          controls: [
            { id: "roseK", type: "range", label: "Número armónico (k):", min: 2, max: 12, step: 1, default: 5, unit: "" },
            { id: "roseLayers", type: "range", label: "Capas concéntricas:", min: 1, max: 6, step: 1, default: 3, unit: "" }
          ]
        }
      }
    },

    geometric: {
      name: "Fractales Geométricos",
      patterns: {
        koch: {
          id: "koch",
          name: "Copo de Nieve de Koch (Base)",
          isBase: true,
          description: "Comienza con un triángulo equilátero. En cada lado, se reemplaza el tercio central por un triángulo equilátero más pequeño sin base. En cada paso el perímetro se multiplica por 4/3. ¡En el límite, el perímetro es infinito pero el área permanece finita!",
          formula: "L_{n} = L_0 \\cdot (4/3)^n \\quad \\longrightarrow \\quad \\text{Perímetro } \\infty, \\text{ Área finita}",
          maxSteps: 5,
          defaultStep: 3,
          controls: [
            {
              id: "kochStyle",
              type: "select",
              label: "Acabado gráfico:",
              options: [
                { value: "outline", label: "Solo bordes / aristas (Cianotipia B/N)" },
                { value: "grayscale", label: "Escala de grises (Veladura para cianotipia)" },
                { value: "solid", label: "Silueta sólida opaca (B/N)" },
                { value: "colors", label: "Vista en Colores Vivos (Didáctica)" }
              ],
              default: "outline"
            }
          ]
        },
        sierpinski: {
          id: "sierpinski",
          name: "Triángulo de Sierpinski",
          isBase: false,
          description: "Se divide un triángulo equilátero en 4 triángulos menores y se retira el central invertido. El proceso se repite infinitamente en los 3 restantes. Tiene dimensión fractal approx. 1.585.",
          formula: "N_n = 3^n \\quad | \\quad \\text{Dimensión } D = \\frac{\\log 3}{\\log 2} \\approx 1.585",
          maxSteps: 6,
          defaultStep: 4,
          controls: [
            {
              id: "sierpinskiStyle",
              type: "select",
              label: "Acabado gráfico:",
              options: [
                { value: "solid", label: "Relleno sólido opaco (B/N clásico)" },
                { value: "grayscale", label: "Escala de grises (Veladuras por rama para cianotipia)" },
                { value: "colors", label: "Vista en Colores Vivos (Didáctica)" },
                { value: "outline", label: "Solo bordes / alambre (Cianotipia lineal)" }
              ],
              default: "solid"
            }
          ]
        },
        dragon: {
          id: "dragon",
          name: "Curva del Dragón (Heighway)",
          isBase: false,
          description: "Generada al doblar una tira de papel por la mitad sucesivamente y desplegar cada pliegue a 90°. Embaldosa el plano perfectamente sin superponerse.",
          formula: "\\text{Pliegue iterativo: } G_{n} = G_{n-1} + R + \\text{rev}(G_{n-1})",
          maxSteps: 13,
          defaultStep: 10,
          controls: []
        }
      }
    },

    branching: {
      name: "Patrones de Ramificación",
      patterns: {
        barnsley: {
          id: "barnsley",
          name: "Helecho de Barnsley (Base)",
          isBase: true,
          description: "Homenaje a Anna Atkins (1843). Se construye mediante el 'Juego del Caos' con 4 transformaciones afines simples (tallo, foliolos, ramas izquierda y derecha). Es la prueba de cómo fórmulas matemáticas modelan la botánica.",
          formula: "f_i(x, y) = \\begin{pmatrix} a_i & b_i \\\\ c_i & d_i \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix} + \\begin{pmatrix} e_i \\\\ f_i \\end{pmatrix}",
          maxSteps: 7,
          defaultStep: 5,
          controls: [
            {
              id: "fernType",
              type: "select",
              label: "Variedad botánica:",
              options: [
                { value: "classic", label: "Helecho Común (Black Spleenwort)" },
                { value: "culcita", label: "Helecho de Culcita" },
                { value: "cycloid", label: "Árbol Cíclico" }
              ],
              default: "classic"
            }
          ]
        },
        tree: {
          id: "tree",
          name: "Árbol Fractal Simétrico",
          isBase: false,
          description: "Un tronco se ramifica en 2 ramas hijas con un ángulo y una relación de reducción de tamaño, repitiéndose en cada generación ($2^n$ ramas en el nivel $n$).",
          formula: "N = 2^n \\text{ ramas} \\quad | \\quad L_n = L_0 \\cdot r^n",
          maxSteps: 11,
          defaultStep: 7,
          controls: [
            { id: "treeAngle", type: "range", label: "Ángulo de bifurcación:", min: 15, max: 60, step: 1, default: 28, unit: "°" },
            { id: "treeRatio", type: "range", label: "Razón de longitud:", min: 0.6, max: 0.85, step: 0.01, default: 0.72, unit: "" }
          ]
        },
        lsystem: {
          id: "lsystem",
          name: "Planta L-System (Lindenmayer)",
          isBase: false,
          description: "Gramática formal de símbolos descubierta por Aristid Lindenmayer en 1968. Regla: X -> F+[[X]-X]-F[-FX]+X.",
          formula: "\\text{Axioma: } X \\quad | \\quad \\text{Regla: } X \\to F+[[X]-X]-F[-FX]+X",
          maxSteps: 6,
          defaultStep: 4,
          controls: []
        }
      }
    },

    automata: {
      name: "Autómatas Celulares",
      patterns: {
        wolfram: {
          id: "wolfram",
          name: "Autómata 1D de Wolfram (Base)",
          isBase: true,
          description: "Cada celda decide su color según sus 3 vecinas superiores. La Regla 90 genera el Triángulo de Sierpinski; la Regla 30 genera el patrón de caracoles marinos (Conus textile); la Regla 110 es Turing-completa.",
          formula: "C_{t+1}(i) = \\text{Regla}(C_t(i-1), C_t(i), C_t(i+1)) \\quad [0 \\dots 255]",
          maxSteps: 10,
          defaultStep: 6,
          controls: [
            {
              id: "wolframRule",
              type: "select",
              label: "Regla de Wolfram:",
              options: [
                { value: "90", label: "Regla 90 (Fractal de Sierpinski)" },
                { value: "30", label: "Regla 30 (Caracol Conus Textile / Caos)" },
                { value: "110", label: "Regla 110 (Computación Universal / Turing)" },
                { value: "150", label: "Regla 150 (Patrón textil cruzado)" },
                { value: "182", label: "Regla 182 (Estructura geométrica densa)" },
                { value: "22", label: "Regla 22 (Complejidad piramidal)" }
              ],
              default: "90"
            },
            {
              id: "wolframInit",
              type: "select",
              label: "Condición Inicial:",
              options: [
                { value: "single", label: "Un solo punto en el centro" },
                { value: "random", label: "Fila aleatoria" }
              ],
              default: "single"
            },
            {
              id: "wolframStyle",
              type: "select",
              label: "Acabado gráfico:",
              options: [
                { value: "solid", label: "Relleno sólido opaco (B/N clásico)" },
                { value: "grayscale", label: "Escala de grises (Veladura temporal para cianotipia)" },
                { value: "colors", label: "Vista en Colores Vivos (Gradiente espectral)" },
                { value: "outline", label: "Solo bordes / celdas huecas" }
              ],
              default: "solid"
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
    btnViewNegative: document.getElementById("btnViewNegative"),
    btnViewPrussian: document.getElementById("btnViewPrussian"),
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

  function selectPattern(patternId) {
    state.currentPatternId = patternId;
    state.offsetX = 0;
    state.offsetY = 0;
    state.rotation = 0;
    updateRotationUI();

    // Reseteo del modo de repetición al cambiar de patrón o categoría
    state.repeatMode = "none";
    if (dom.repeatMode) {
      dom.repeatMode.value = "none";
    }
    updateRepeatAvailability();

    const pattern = PATTERN_CATALOG[state.currentCategory].patterns[patternId];

    // Actualizar metadatos didácticos
    dom.sheetPatternTitle.textContent = pattern.name.replace(" (Base)", "");
    dom.mathDescription.textContent = pattern.description;
    dom.mathFormula.textContent = pattern.formula;

    // Ajustar slider de pasos
    dom.stepSlider.max = pattern.maxSteps;
    dom.stepSlider.min = (pattern.id === "spirograph" || pattern.id === "sunflower" || pattern.id === "penrose" || pattern.id === "penrose_p2" || pattern.id === "regular" || pattern.id === "semiregular") ? 1 : 0;
    state.currentStep = pattern.defaultStep;
    dom.stepSlider.value = state.currentStep;
    updateStepLabel();

    // Crear controles dinámicos específicos
    buildDynamicControls(pattern);

    // Redibujar
    render();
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
          render();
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
          render();
        });
      }

      dom.dynamicControls.appendChild(item);
    });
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

    // Botón Imprimir
    dom.btnPrint.addEventListener("click", () => {
      window.print();
    });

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
      const newScale = Math.min(2.5, Math.max(0.3, Math.round((state.scale + delta) * 100) / 100));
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
    const pattern = PATTERN_CATALOG[state.currentCategory].patterns[state.currentPatternId];
    if (pattern.id === "barnsley") {
      const pts = [5000, 15000, 30000, 60000, 100000, 150000, 220000, 300000];
      dom.stepCounter.textContent = (pts[state.currentStep] / 1000) + "k pts";
    } else if (pattern.id === "spirograph") {
      dom.stepCounter.textContent = (state.currentStep * 10) + "% vuelta";
    } else if (pattern.id === "wolfram") {
      const rows = [15, 30, 50, 75, 100, 140, 180, 240, 300, 380, 480];
      dom.stepCounter.textContent = rows[state.currentStep] + " filas";
    } else if (pattern.id === "einstein") {
      const labels = ["1 Monotile", "Parche 4 teselas", "Parche 77 teselas", "Parche 526 teselas"];
      dom.stepCounter.textContent = labels[state.currentStep] || ("Nivel " + state.currentStep);
    } else if (pattern.id === "penrose") {
      const tris = [0, 20, 50, 130, 340, 890];
      dom.stepCounter.textContent = "Nivel " + state.currentStep + " (" + (tris[state.currentStep] || "") + " triáng.)";
    } else if (pattern.id === "penrose_p2") {
      const tiles = [0, 15, 45, 125, 345, 935];
      dom.stepCounter.textContent = "Nivel " + state.currentStep + " (" + (tiles[state.currentStep] || "") + " teselas)";
    } else if (pattern.id === "regular" || pattern.id === "semiregular") {
      dom.stepCounter.textContent = "Densidad " + state.currentStep;
    } else {
      dom.stepCounter.textContent = "Paso " + state.currentStep;
    }
  }

  function toggleAnimation() {
    if (state.isAnimating) {
      clearInterval(state.animInterval);
      state.isAnimating = false;
      dom.btnStepAnimate.textContent = "▶️ Animar";
    } else {
      state.isAnimating = true;
      dom.btnStepAnimate.textContent = "⏸️ Pausar";
      const min = parseInt(dom.stepSlider.min, 10);
      const max = parseInt(dom.stepSlider.max, 10);

      state.currentStep = min;
      dom.stepSlider.value = state.currentStep;
      updateStepLabel();
      render();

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
      switch (state.currentPatternId) {
        case "koch":
          drawKochSnowflake(targetCtx, state.currentStep, state.patternParams.kochStyle || "outline", inkColor, bgColor);
          break;
        case "sierpinski":
          drawSierpinski(targetCtx, state.currentStep, state.patternParams.sierpinskiStyle || "solid", inkColor, bgColor);
          break;
        case "dragon":
          drawDragonCurve(targetCtx, state.currentStep);
          break;
        case "barnsley":
          drawBarnsleyFern(targetCtx, state.currentStep, state.patternParams.fernType, inkColor);
          break;
        case "tree":
          drawFractalTree(targetCtx, state.currentStep, state.patternParams.treeAngle, state.patternParams.treeRatio);
          break;
        case "lsystem":
          drawLSystemPlant(targetCtx, state.currentStep);
          break;
        case "spirograph":
          drawSpirograph(targetCtx, state.currentStep, state.patternParams.spiroR, state.patternParams.spiror, state.patternParams.spirod);
          break;
        case "sunflower":
          drawSunflowerSpiral(targetCtx, state.currentStep, state.patternParams.seedSize, state.patternParams.sunflowerStyle || "solid", inkColor, bgColor);
          break;
        case "rose":
          drawPolarRose(targetCtx, state.currentStep, state.patternParams.roseK, state.patternParams.roseLayers);
          break;
        case "wolfram":
          drawWolframAutomata(targetCtx, state.currentStep, state.patternParams.wolframRule, state.patternParams.wolframInit, state.patternParams.wolframStyle || "solid", inkColor, bgColor);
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
        case "einstein": return { w: 1800, h: 1800 };
        case "regular": return { w: 1800, h: 1800 };
        case "semiregular": return { w: 1800, h: 1800 };
        case "penrose": return { w: 1800, h: 1800 };
        case "penrose_p2": return { w: 1800, h: 1800 };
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
  // Algoritmo 1.1: Copo de Nieve de Koch
  // --------------------------------------------------------------------------
  function drawKochSnowflake(ctx, step, style, inkColor, bgColor) {
    const size = 1400;
    const h = size * Math.sqrt(3) / 2;

    // Tres vértices del triángulo equilátero inicial centrados en (0, 0)
    const p1 = { x: 0, y: -h * 2 / 3 };
    const p2 = { x: size / 2, y: h / 3 };
    const p3 = { x: -size / 2, y: h / 3 };

    ctx.beginPath();
    kochSegment(ctx, p1, p2, step);
    kochSegment(ctx, p2, p3, step);
    kochSegment(ctx, p3, p1, step);
    ctx.closePath();

    if (style === "solid" || style === true) {
      ctx.fillStyle = inkColor;
      ctx.fill();
      ctx.stroke();
    } else if (style === "grayscale") {
      if (state.viewMode === "cyanotype") {
        ctx.fillStyle = state.invert ? "rgba(255, 255, 255, 0.48)" : "rgba(13, 49, 83, 0.48)";
      } else {
        ctx.fillStyle = state.invert ? "#52525b" : "#9ca3af";
      }
      ctx.fill();
      ctx.strokeStyle = (state.viewMode === "negative") ? (state.invert ? "#ffffff" : "#000000") : inkColor;
      ctx.stroke();
    } else if (style === "colors") {
      ctx.fillStyle = "#3b82f6";
      ctx.fill();
      ctx.strokeStyle = "#111827";
      ctx.stroke();
    } else {
      // "outline"
      ctx.stroke();
    }
  }

  function kochSegment(ctx, a, b, depth) {
    if (depth === 0) {
      ctx.lineTo(b.x, b.y);
      return;
    }

    const dx = (b.x - a.x) / 3;
    const dy = (b.y - a.y) / 3;

    const pA = a;
    const pB = { x: a.x + dx, y: a.y + dy };
    const pD = { x: a.x + 2 * dx, y: a.y + 2 * dy };
    const pE = b;

    const cos60 = 0.5;
    const sin60 = -Math.sqrt(3) / 2;
    const pC = {
      x: pB.x + (dx * cos60 - dy * sin60),
      y: pB.y + (dx * sin60 + dy * cos60)
    };

    kochSegment(ctx, pA, pB, depth - 1);
    kochSegment(ctx, pB, pC, depth - 1);
    kochSegment(ctx, pC, pD, depth - 1);
    kochSegment(ctx, pD, pE, depth - 1);
  }

  // --------------------------------------------------------------------------
  // Algoritmo 1.2: Triángulo de Sierpinski
  // --------------------------------------------------------------------------
  function drawSierpinski(ctx, step, style, inkColor, bgColor) {
    const size = 1500;
    const h = size * Math.sqrt(3) / 2;

    // Centrado exactamente en el punto medio de su envolvente para simetría perfecta [-h/2, +h/2]
    const p1 = { x: 0, y: -h / 2 };
    const p2 = { x: size / 2, y: h / 2 };
    const p3 = { x: -size / 2, y: h / 2 };

    const isCyano = (state.viewMode === "cyanotype");
    const isInv = state.invert;

    const graysCyano = isInv 
      ? ["rgba(255, 255, 255, 0.25)", "rgba(255, 255, 255, 0.55)", "rgba(255, 255, 255, 0.85)"]
      : ["rgba(13, 49, 83, 0.25)", "rgba(13, 49, 83, 0.55)", "rgba(13, 49, 83, 0.85)"];
    const graysNeg = isInv
      ? ["#374151", "#6b7280", "#d1d5db"]
      : ["#d1d5db", "#6b7280", "#374151"];
    const lobeColors = ["#f97316", "#10b981", "#3b82f6"];

    function subdivide(a, b, c, depth, lobe = 0) {
      if (depth === 0) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.lineTo(c.x, c.y);
        ctx.closePath();

        if (style === "outline") {
          ctx.strokeStyle = (state.viewMode === "negative") ? (isInv ? "#ffffff" : "#000000") : inkColor;
          ctx.stroke();
        } else if (style === "grayscale") {
          ctx.fillStyle = isCyano ? graysCyano[lobe % 3] : graysNeg[lobe % 3];
          ctx.fill();
          ctx.strokeStyle = (state.viewMode === "negative") ? (isInv ? "#ffffff" : "#000000") : inkColor;
          ctx.stroke();
        } else if (style === "colors") {
          ctx.fillStyle = lobeColors[lobe % 3];
          ctx.fill();
          ctx.strokeStyle = "#111827";
          ctx.stroke();
        } else {
          // "solid" (B/N clásico)
          ctx.fillStyle = inkColor;
          ctx.fill();
          ctx.stroke();
        }
        return;
      }
      const ab = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const bc = { x: (b.x + c.x) / 2, y: (b.y + c.y) / 2 };
      const ca = { x: (c.x + a.x) / 2, y: (c.y + a.y) / 2 };

      subdivide(a, ab, ca, depth - 1, 0);
      subdivide(ab, b, bc, depth - 1, 1);
      subdivide(ca, bc, c, depth - 1, 2);
    }

    subdivide(p1, p2, p3, step, 0);
  }

  // --------------------------------------------------------------------------
  // Algoritmo 1.3: Curva del Dragón (Heighway) - Auto-centrado perfecto
  // --------------------------------------------------------------------------
  function drawDragonCurve(ctx, step) {
    let turns = [];
    for (let i = 0; i < step; i++) {
      let next = [...turns, 1];
      for (let j = turns.length - 1; j >= 0; j--) {
        next.push(turns[j] === 1 ? -1 : 1);
      }
      turns = next;
    }

    const segLen = 1400 / Math.pow(Math.SQRT2, step);
    let angle = -step * Math.PI / 4;
    let currX = 0, currY = 0;
    const pts = [{ x: 0, y: 0 }];
    let minX = 0, maxX = 0, minY = 0, maxY = 0;

    for (let i = 0; i < turns.length; i++) {
      currX += segLen * Math.cos(angle);
      currY += segLen * Math.sin(angle);
      pts.push({ x: currX, y: currY });
      if (currX < minX) minX = currX;
      if (currX > maxX) maxX = currX;
      if (currY < minY) minY = currY;
      if (currY > maxY) maxY = currY;
      angle += turns[i] * Math.PI / 2;
    }

    // Centrar en el origen
    const midX = (minX + maxX) / 2;
    const midY = (minY + maxY) / 2;

    ctx.beginPath();
    ctx.moveTo(pts[0].x - midX, pts[0].y - midY);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x - midX, pts[i].y - midY);
    }
    ctx.stroke();
  }

  // --------------------------------------------------------------------------
  // Algoritmo 2.1: Helecho de Barnsley (Renderizado directo y centrado)
  // --------------------------------------------------------------------------
  function drawBarnsleyFern(ctx, step, fernType, inkColor) {
    const ptCounts = [6000, 15000, 35000, 70000, 120000, 180000, 260000, 350000];
    const totalPoints = ptCounts[step] || 70000;

    // Coeficientes de matrices afines: [a, b, c, d, e, f, p]
    let transforms;
    if (fernType === "culcita") {
      transforms = [
        [0.0,  0.0,  0.0,  0.25, 0.0, -0.4, 0.02],
        [0.85, 0.02,-0.02, 0.83, 0.0,  1.0,  0.84],
        [0.09,-0.28, 0.3,  0.11, 0.0,  0.2,  0.07],
        [-0.09, 0.28, 0.3,  0.11, 0.0,  0.2,  0.07]
      ];
    } else if (fernType === "cycloid") {
      transforms = [
        [0.0,  0.0,  0.0,  0.2,  0.0,  0.0,  0.01],
        [0.84, 0.03,-0.03, 0.84, 0.0,  1.6,  0.85],
        [0.2, -0.26, 0.23, 0.22, 0.0,  1.6,  0.07],
        [-0.15, 0.28, 0.26, 0.24, 0.0,  0.44, 0.07]
      ];
    } else {
      // Clásico Barnsley
      transforms = [
        [0.0,  0.0,  0.0,  0.16, 0.0,  0.0,  0.01],
        [0.85, 0.04,-0.04, 0.85, 0.0,  1.6,  0.85],
        [0.2, -0.26, 0.23, 0.22, 0.0,  1.6,  0.07],
        [-0.15, 0.28, 0.26, 0.24, 0.0,  0.44, 0.07]
      ];
    }

    let x = 0, y = 0;
    const scale = 230;
    const ptSize = Math.max(2, state.strokeWidth * 1.5);
    ctx.fillStyle = inkColor;

    for (let i = 0; i < totalPoints; i++) {
      const rand = Math.random();
      let t;
      if (rand < transforms[0][6]) t = transforms[0];
      else if (rand < transforms[0][6] + transforms[1][6]) t = transforms[1];
      else if (rand < transforms[0][6] + transforms[1][6] + transforms[2][6]) t = transforms[2];
      else t = transforms[3];

      const nx = t[0] * x + t[1] * y + t[4];
      const ny = t[2] * x + t[3] * y + t[5];
      x = nx;
      y = ny;

      if (i > 20) {
        // En Barnsley clásico, y va de 0 a 10 aprox, y x de -2.5 a 2.5
        // Restar 5.0 a Y centra verticalmente la planta en (0, 0)
        const cx = x * scale;
        const cy = - (y - 5.0) * scale;
        ctx.fillRect(cx - ptSize / 2, cy - ptSize / 2, ptSize, ptSize);
      }
    }
  }

  // --------------------------------------------------------------------------
  // Algoritmo 2.2: Árbol Fractal
  // --------------------------------------------------------------------------
  function drawFractalTree(ctx, step, angleDeg, ratio) {
    const angleRad = (angleDeg || 28) * Math.PI / 180;
    const branchRatio = ratio || 0.72;
    const startLen = 420;

    ctx.save();
    // Base centrada verticalmente
    ctx.translate(0, 750);

    function branch(len, depth) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -len);
      ctx.stroke();

      if (depth === 0) return;

      ctx.save();
      ctx.translate(0, -len);

      // Rama derecha
      ctx.save();
      ctx.rotate(angleRad);
      branch(len * branchRatio, depth - 1);
      ctx.restore();

      // Rama izquierda
      ctx.save();
      ctx.rotate(-angleRad);
      branch(len * branchRatio, depth - 1);
      ctx.restore();

      ctx.restore();
    }

    branch(startLen, step);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Algoritmo 2.3: L-System Botánico
  // --------------------------------------------------------------------------
  function drawLSystemPlant(ctx, step) {
    let axiom = "X";
    const rules = {
      "X": "F+[[X]-X]-F[-FX]+X",
      "F": "FF"
    };

    let str = axiom;
    for (let i = 0; i < step; i++) {
      let nextStr = "";
      for (let ch of str) {
        nextStr += rules[ch] || ch;
      }
      str = nextStr;
    }

    const segLen = 1000 / Math.pow(2, step);
    const angle = 25 * Math.PI / 180;

    ctx.save();
    // Centrar base de la planta verticalmente
    ctx.translate(0, 750);

    const stack = [];
    for (let ch of str) {
      if (ch === "F") {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -segLen);
        ctx.stroke();
        ctx.translate(0, -segLen);
      } else if (ch === "+") {
        ctx.rotate(angle);
      } else if (ch === "-") {
        ctx.rotate(-angle);
      } else if (ch === "[") {
        stack.push({
          matrix: ctx.getTransform()
        });
      } else if (ch === "]") {
        const state = stack.pop();
        if (state) ctx.setTransform(state.matrix);
      }
    }
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // Algoritmo 3.1: Curvas Espirográficas (Hipotrocoides)
  // --------------------------------------------------------------------------
  function drawSpirograph(ctx, step, R, r, d) {
    R = (R || 240) * 3.5;
    r = (r || 68) * 3.5;
    d = (d || 110) * 3.5;

    // Calcular MCM y vueltas completas
    function gcd(a, b) {
      return b === 0 ? a : gcd(b, a % b);
    }
    const g = gcd(Math.round(R), Math.round(r));
    const totalRevolutions = Math.round(r) / g;
    const maxTheta = totalRevolutions * 2 * Math.PI;
    const currentTheta = maxTheta * (step / 10);

    const diff = R - r;
    const ratio = diff / r;
    const dTheta = 0.008;

    ctx.beginPath();
    let isFirst = true;

    for (let theta = 0; theta <= currentTheta; theta += dTheta) {
      const x = diff * Math.cos(theta) + d * Math.cos(ratio * theta);
      const y = diff * Math.sin(theta) - d * Math.sin(ratio * theta);

      if (isFirst) {
        ctx.moveTo(x, y);
        isFirst = false;
      } else {
        ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  }

  // --------------------------------------------------------------------------
  // Algoritmo 3.2: Filotaxis de Fibonacci (Girasol)
  // --------------------------------------------------------------------------
  function drawSunflowerSpiral(ctx, step, seedSize, style, inkColor, bgColor) {
    const seedCounts = [150, 300, 500, 800, 1200, 1800, 2500, 3400, 4500, 6000, 8000];
    const nSeeds = seedCounts[step] || 1500;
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
  // Algoritmo 3.3: Rosa Polar
  // --------------------------------------------------------------------------
  function drawPolarRose(ctx, step, k, layers) {
    k = k || 5;
    layers = layers || 3;
    const maxRadius = 900;
    const maxTheta = (k % 2 === 0 ? 2 : 1) * Math.PI;

    for (let l = 1; l <= layers; l++) {
      const radius = (maxRadius / layers) * l;
      ctx.beginPath();
      let first = true;
      for (let theta = 0; theta <= maxTheta; theta += 0.01) {
        const r = radius * Math.cos(k * theta);
        const x = r * Math.cos(theta);
        const y = r * Math.sin(theta);
        if (first) {
          ctx.moveTo(x, y);
          first = false;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  // --------------------------------------------------------------------------
  // Algoritmo 4.1: Autómata Celular 1D de Wolfram
  // --------------------------------------------------------------------------
  function drawWolframAutomata(ctx, step, ruleNumber, initType, style, inkColor, bgColor) {
    const rowCounts = [20, 40, 70, 100, 140, 190, 250, 320, 400, 500, 600];
    const nRows = rowCounts[step] || 150;
    const nCols = nRows * 2 + 1;
    const rule = parseInt(ruleNumber || 90, 10);

    // Desglosar la regla en 8 bits (tabla de búsqueda)
    const ruleBits = [];
    for (let i = 0; i < 8; i++) {
      ruleBits[i] = (rule >> i) & 1;
    }

    // Fila inicial
    let currentRow = new Uint8Array(nCols);
    if (initType === "random") {
      for (let i = 0; i < nCols; i++) {
        currentRow[i] = Math.random() > 0.5 ? 1 : 0;
      }
    } else {
      // Un solo punto en el centro
      currentRow[Math.floor(nCols / 2)] = 1;
    }

    const cellSize = 1800 / nCols;
    const startX = - (nCols * cellSize) / 2;
    const startY = - (nRows * cellSize) / 2;

    for (let row = 0; row < nRows; row++) {
      // Dibujar fila actual
      const frac = row / Math.max(1, nRows - 1);
      for (let col = 0; col < nCols; col++) {
        if (currentRow[col] === 1) {
          if (style === "outline") {
            ctx.strokeStyle = (state.viewMode === "negative") ? (state.invert ? "#ffffff" : "#000000") : inkColor;
            ctx.strokeRect(startX + col * cellSize, startY + row * cellSize, cellSize, cellSize);
          } else if (style === "grayscale") {
            if (state.viewMode === "cyanotype") {
              const a = (0.90 - frac * 0.65).toFixed(2);
              ctx.fillStyle = state.invert ? `rgba(255, 255, 255, ${a})` : `rgba(13, 49, 83, ${a})`;
            } else {
              const g = Math.round(50 + frac * 160);
              ctx.fillStyle = state.invert ? `rgb(${255 - g}, ${255 - g}, ${255 - g})` : `rgb(${g}, ${g}, ${g})`;
            }
            ctx.fillRect(startX + col * cellSize, startY + row * cellSize, cellSize + 0.5, cellSize + 0.5);
          } else if (style === "colors") {
            const hue = (row / nRows * 280) % 360;
            ctx.fillStyle = `hsl(${hue}, 85%, 52%)`;
            ctx.fillRect(startX + col * cellSize, startY + row * cellSize, cellSize + 0.5, cellSize + 0.5);
          } else {
            // "solid"
            ctx.fillStyle = inkColor;
            ctx.fillRect(startX + col * cellSize, startY + row * cellSize, cellSize + 0.5, cellSize + 0.5);
          }
        }
      }

      // Calcular siguiente fila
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
  }

  // ==========================================================================
  // 5. CATEGORÍA 5: TESELACIONES DEL PLANO
  // ==========================================================================

  // --------------------------------------------------------------------------
  // Algoritmo 5.1: Tesela Monotile Aperiódica 'El Sombrero' (Smith et al., 2023)
  // --------------------------------------------------------------------------
  let hatCache = null;

  getHatPatchesExport = function getHatPatches() {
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

    // Nivel 0: 1 sombrero individual
    const patch0Hats = [{ shape: hat_outline, fill: 0 }];

    // Nivel 1: Parche H_init de 4 sombreros
    const patch1Hats = [];
    H_init.collectHats(ident, patch1Hats);

    // Nivel 2: Parche de 77 sombreros
    const p1 = constructPatch(H_init, T_init, P_init, F_init);
    const patch2Hats = [];
    p1.collectHats(ident, patch2Hats);

    // Nivel 3: Parche de 526 sombreros
    const t2 = constructMetatiles(p1);
    const p2 = constructPatch(...t2);
    const patch3Hats = [];
    p2.collectHats(ident, patch3Hats);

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
      return hats.map(h => ({
        fill: h.fill,
        shape: h.shape.map(p => ({ x: (p.x - cx) * sc, y: (p.y - cy) * sc }))
      }));
    }

    hatCache = [
      normalizePatch(patch0Hats, 1200),
      normalizePatch(patch1Hats, 1450),
      normalizePatch(patch2Hats, 1750),
      normalizePatch(patch3Hats, 1850)
    ];
    return hatCache;
  }

  // Paletas de Colores Vivos para Teselaciones
  const VIVID_HAT_PALETTE = [
    "#3b82f6", // Azul real
    "#10b981", // Verde esmeralda
    "#f59e0b", // Ámbar dorado
    "#ef4444", // Rojo coral
    "#8b5cf6", // Violeta
    "#06b6d4", // Cian
    "#ec4899", // Rosa magenta
    "#84cc16"  // Verde lima
  ];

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
        ctx.fillStyle = poly.customColor || POLYGON_COLORS[poly.polyType] || "#64748b";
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
    const hats = patches[Math.min(step, patches.length - 1)];

    hats.forEach((hat, idx) => {
      ctx.beginPath();
      const first = hat.shape[0];
      ctx.moveTo(first.x, first.y);
      for (let i = 1; i < hat.shape.length; i++) {
        ctx.lineTo(hat.shape[i].x, hat.shape[i].y);
      }
      ctx.closePath();

      if (style === "colors") {
        ctx.fillStyle = VIVID_HAT_PALETTE[idx % VIVID_HAT_PALETTE.length];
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
          const a = hatAlphas[idx % 4];
          ctx.fillStyle = isInv ? `rgba(255, 255, 255, ${a})` : `rgba(13, 49, 83, ${a})`;
        } else {
          ctx.fillStyle = isInv ? hatGraysNegInv[idx % 4] : hatGraysNeg[idx % 4];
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

    if (type === "hex") {
      // Hexagonal (6.6.6)
      const R = 280 / (0.8 + step * 0.28);
      const colStep = 1.5 * R;
      const rowStep = Math.sqrt(3) * R;
      const maxCols = Math.ceil(boundX / colStep) + 1;
      const maxRows = Math.ceil(boundY / rowStep) + 1;
      const hexPalette = ["#3b82f6", "#06b6d4", "#6366f1"];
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
          if (Math.abs(cx) > boundX + R || Math.abs(cy) > boundY + R) continue;

          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const ang = (i * 60) * Math.PI / 180;
            const x = cx + R * Math.cos(ang);
            const y = cy + R * Math.sin(ang);
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.closePath();

          if (fillMode === "colors") {
            ctx.fillStyle = hexPalette[(Math.abs(c * 2 + r)) % 3];
            ctx.fill();
            ctx.strokeStyle = "#111827";
            ctx.stroke();
          } else if (fillMode === "grayscale") {
            ctx.fillStyle = isCyano ? hexGraysCyano[(Math.abs(c * 2 + r)) % 3] : hexGraysNeg[(Math.abs(c * 2 + r)) % 3];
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
      const S = 300 / (0.8 + step * 0.28);
      const maxCols = Math.ceil(boundX / S) + 1;
      const maxRows = Math.ceil(boundY / S) + 1;
      const sqPalette = ["#10b981", "#059669"];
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
          if (Math.abs(x) > boundX + S || Math.abs(y) > boundY + S) continue;

          ctx.beginPath();
          ctx.rect(x - S/2, y - S/2, S, S);
          ctx.closePath();

          if (fillMode === "colors") {
            ctx.fillStyle = sqPalette[(Math.abs(c + r)) % 2];
            ctx.fill();
            ctx.strokeStyle = "#111827";
            ctx.stroke();
          } else if (fillMode === "grayscale") {
            ctx.fillStyle = isCyano ? sqGraysCyano[(Math.abs(c + r)) % 2] : sqGraysNeg[(Math.abs(c + r)) % 2];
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
      const L = 340 / (0.8 + step * 0.28);
      const H = L * Math.sqrt(3) / 2;
      const maxCols = Math.ceil(boundX / (L / 2)) + 2;
      const maxRows = Math.ceil(boundY / H) + 2;
      const triPalette = ["#f97316", "#ea580c", "#fb923c"];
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
          const isUp = (Math.abs(c + r)) % 2 === 0;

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

          if (fillMode === "colors") {
            ctx.fillStyle = triPalette[(Math.abs(c + r * 2)) % 3];
            ctx.fill();
            ctx.strokeStyle = "#111827";
            ctx.stroke();
          } else if (fillMode === "grayscale") {
            ctx.fillStyle = isCyano ? triGraysCyano[(Math.abs(c + r * 2)) % 3] : triGraysNeg[(Math.abs(c + r * 2)) % 3];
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

    renderTessellationPolygons(ctx, polygons, fillMode, inkColor, bgColor);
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

    const iters = Math.max(1, Math.min(5, step));
    for (let s = 0; s < iters; s++) {
      triangles = subdivide(triangles);
    }

    ctx.save();
    // 1. Relleno de las figuras
    for (const tri of triangles) {
      ctx.beginPath();
      ctx.moveTo(tri.A.x, tri.A.y);
      ctx.lineTo(tri.B.x, tri.B.y);
      ctx.lineTo(tri.C.x, tri.C.y);
      ctx.closePath();

      if (style === "colors") {
        ctx.fillStyle = (tri.color === 0) ? "#2563eb" : "#f59e0b"; // Rombos gruesos (azul) vs finos (ámbar)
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
    const iters = Math.max(1, Math.min(5, step));
    const baseL = 800;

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

    ctx.save();
    tiledict.forEach(tile => {
      const pts = tile.isKite ? getKitePts(tile.x, tile.y, tile.h, lFinal) : getDartPts(tile.x, tile.y, tile.h, lFinal);
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.closePath();

      if (style === "colors") {
        ctx.fillStyle = tile.isKite ? "#059669" : "#e11d48"; // Verde esmeralda (Cometa) vs Carmín (Dardo)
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
        const arcR1 = lFinal * (1 - f);
        const arcR2 = (f * lFinal) * (1 - f);
        ctx.beginPath();
        if (tile.isKite) {
          ctx.arc(pts[0].x, pts[0].y, arcR1, 0, Math.PI * 2);
          ctx.arc(pts[2].x, pts[2].y, arcR2, 0, Math.PI * 2);
        } else {
          ctx.arc(pts[0].x, pts[0].y, arcR1, 0, Math.PI * 2);
          ctx.arc(pts[2].x, pts[2].y, arcR2, 0, Math.PI * 2);
        }
        ctx.stroke();
      }
    });

    ctx.restore();
  }

  // Iniciar al cargar el DOM
  
module.exports = getHatPatchesExport;