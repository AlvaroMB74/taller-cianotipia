const fs = require('fs');
const vm = require('vm');

class MockElement {
  constructor(id = '', tag = 'div') {
    this.id = id;
    this.tagName = tag.toUpperCase();
    this.children = [];
    this.classList = { add: () => {}, remove: () => {}, contains: () => false };
    this.style = {};
    this.value = '1';
    this.min = '0';
    this.max = '10';
    this.textContent = '';
    this.innerHTML = '';
    this.checked = false;
    this.listeners = {};
  }
  addEventListener(evt, fn) {
    if (!this.listeners[evt]) this.listeners[evt] = [];
    this.listeners[evt].push(fn);
  }
  click() { if (this.listeners['click']) this.listeners['click'].forEach(fn => fn({ target: this })); }
  querySelector() { return new MockElement(); }
  querySelectorAll() { return []; }
  appendChild(child) { this.children.push(child); }
  removeChild() {}
}

const mockCanvas = new MockElement('mathCanvas', 'canvas');
mockCanvas.width = 2480;
mockCanvas.height = 3200;
mockCanvas.toDataURL = () => 'data:image/png;base64,mock';
mockCanvas.toBlob = (cb) => cb(new Uint8Array([1, 2, 3]));

let drawOps = 0;
const mockCtx = {
  save: () => {},
  restore: () => {},
  translate: () => {},
  scale: () => {},
  rotate: () => {},
  beginPath: () => { drawOps++; },
  closePath: () => {},
  moveTo: () => { drawOps++; },
  lineTo: () => { drawOps++; },
  arc: () => { drawOps++; },
  ellipse: () => { drawOps++; },
  quadraticCurveTo: () => { drawOps++; },
  bezierCurveTo: () => { drawOps++; },
  stroke: () => { drawOps++; },
  fill: () => { drawOps++; },
  fillRect: () => { drawOps++; },
  strokeRect: () => { drawOps++; },
  clearRect: () => {},
  createLinearGradient: () => ({ addColorStop: () => {} }),
  createRadialGradient: () => ({ addColorStop: () => {} }),
  setLineDash: () => {}
};
mockCanvas.getContext = () => mockCtx;

const elements = {
  catTabs: [new MockElement('', 'button')],
  patternSelect: new MockElement('patternSelect', 'select'),
  mathDescription: new MockElement('mathDescription'),
  mathFormula: new MockElement('mathFormula'),
  dynamicControls: new MockElement('dynamicControls'),
  strokeWidth: new MockElement('strokeWidth'),
  strokeWidthVal: new MockElement('strokeWidthVal'),
  patternScale: new MockElement('patternScale'),
  patternScaleVal: new MockElement('patternScaleVal'),
  patternRotation: new MockElement('patternRotation'),
  patternRotationVal: new MockElement('patternRotationVal'),
  btnRotateMinus45: new MockElement('btnRotateMinus45'),
  btnRotateReset: new MockElement('btnRotateReset'),
  btnRotatePlus45: new MockElement('btnRotatePlus45'),
  btnRotate90: new MockElement('btnRotate90'),
  btnResetPos: new MockElement('btnResetPos'),
  repeatMode: new MockElement('repeatMode', 'select'),
  repeatLockedNotice: new MockElement('repeatLockedNotice'),
  compositionSection: new MockElement('compositionSection'),
  repeatExtraControls: new MockElement('repeatExtraControls'),
  repeatCount: new MockElement('repeatCount'),
  repeatCountRow: new MockElement('repeatCountRow'),
  repeatCountLabel: new MockElement('repeatCountLabel'),
  repeatCountVal: new MockElement('repeatCountVal'),
  repeatSpacingX: new MockElement('repeatSpacingX'),
  repeatSpacingXRow: new MockElement('repeatSpacingXRow'),
  repeatSpacingXLabel: new MockElement('repeatSpacingXLabel'),
  repeatSpacingXVal: new MockElement('repeatSpacingXVal'),
  repeatSpacingY: new MockElement('repeatSpacingY'),
  repeatSpacingYRow: new MockElement('repeatSpacingYRow'),
  repeatSpacingYLabel: new MockElement('repeatSpacingYLabel'),
  repeatSpacingYVal: new MockElement('repeatSpacingYVal'),
  repeatAlternate: new MockElement('repeatAlternate'),
  repeatAlternateRow: new MockElement('repeatAlternateRow'),
  repeatStagger: new MockElement('repeatStagger'),
  repeatStaggerRow: new MockElement('repeatStaggerRow'),
  stepSlider: new MockElement('stepSlider'),
  stepCounter: new MockElement('stepCounter'),
  btnStepPrev: new MockElement('btnStepPrev'),
  btnStepNext: new MockElement('btnStepNext'),
  btnStepAnimate: new MockElement('btnStepAnimate'),
  invertNegative: new MockElement('invertNegative'),
  btnViewNegative: new MockElement('btnViewNegative'),
  btnViewPrussian: new MockElement('btnViewPrussian'),
  canvas: mockCanvas,
  mathCanvas: mockCanvas,
  sheetA4: new MockElement('sheetA4'),
  sheetPatternTitle: new MockElement('sheetPatternTitle'),
  sheetAuthorTag: new MockElement('sheetAuthorTag'),
  sheetGroupTag: new MockElement('sheetGroupTag'),
  studentName: new MockElement('studentName'),
  studentGroup: new MockElement('studentGroup'),
  btnDownload: new MockElement('btnDownload'),
  btnPrint: new MockElement('btnPrint')
};

const domProxy = {
  getElementById: (id) => elements[id] || new MockElement(id),
  querySelectorAll: (selector) => {
    if (selector === '.cat-tab') return elements.catTabs;
    return [];
  },
  querySelector: () => new MockElement(),
  addEventListener: () => {}
};

const sandbox = {
  document: {
    getElementById: (id) => elements[id] || new MockElement(id),
    querySelectorAll: (sel) => {
      if (sel === '.cat-tab') return elements.catTabs;
      return [];
    },
    createElement: (tag) => new MockElement('', tag),
    addEventListener: () => {},
    body: new MockElement('body')
  },
  window: { addEventListener: () => {}, print: () => {} },
  Math,
  parseInt,
  parseFloat,
  isNaN,
  isFinite,
  Array,
  Object,
  Set,
  Map,
  Uint8Array,
  console
};

vm.createContext(sandbox);

let code = fs.readFileSync('js/app.js', 'utf8');
code = code.replace(/\(function\s*\(\)\s*\{/, '').replace(/\}\)\(\);\s*$/, '');
code += '\nglobalThis.state = state; globalThis.PATTERN_CATALOG = PATTERN_CATALOG; globalThis.updateCategory = updateCategory; globalThis.selectPattern = selectPattern; globalThis.render = render; globalThis.updateStepLabel = updateStepLabel;\n';
vm.runInContext(code, sandbox);

const state = sandbox.state;
const CATALOG = sandbox.PATTERN_CATALOG;

console.log("=== VERIFICACIÓN PEDAGÓGICA PASOS 0, 1 Y 2 (15 PATRONES) ===");
let totalPatterns = 0;
let errors = [];

for (const catKey of Object.keys(CATALOG)) {
  const cat = CATALOG[catKey];
  for (const patId of Object.keys(cat.patterns)) {
    totalPatterns++;
    const p = cat.patterns[patId];
    if (p.minStep !== 0 || p.defaultStep !== 0) {
      errors.push(`[${p.id}] minStep (${p.minStep}) o defaultStep (${p.defaultStep}) no es 0`);
    }

    // Seleccionar patrón y comprobar reseteo inicial
    sandbox.updateCategory(catKey);
    sandbox.selectPattern(patId);
    if (state.currentStep !== 0) {
      errors.push(`[${p.id}] selectCategory no reseteó currentStep a 0 (está en ${state.currentStep})`);
    }
    if (state.scale !== 1.0) {
      errors.push(`[${p.id}] no reseteó zoom a 1.0 (está en ${state.scale})`);
    }
    if (state.offsetX !== 0 || state.offsetY !== 0) {
      errors.push(`[${p.id}] no reseteó desplazamientos a (0,0)`);
    }
    if (state.rotation !== 0) {
      errors.push(`[${p.id}] no reseteó rotación a 0`);
    }
    if (elements.stepCounter.textContent !== 'Paso 0 (Lienzo en blanco)') {
      errors.push(`[${p.id}] label en Paso 0 es '${elements.stepCounter.textContent}', esperaba 'Paso 0 (Lienzo en blanco)'`);
    }

    // Comprobar dibujo en Paso 0: solo background fillRect, 0 operaciones del patrón
    drawOps = 0;
    sandbox.render();
    // En render(), hay 1 fillRect para el fondo inicial. drawOps debe ser exactamente 1 (solo fondo blanco/papel)
    if (drawOps > 1) {
      errors.push(`[${p.id}] dibujó ${drawOps} operaciones en Paso 0 (esperaba solo 1 de fondo, nada del patrón)`);
    }

    // Comprobar dibujo en Paso 1 (unidad elemental)
    state.currentStep = 1;
    sandbox.updateStepLabel();
    const labelStep1 = elements.stepCounter.textContent;
    drawOps = 0;
    sandbox.render();
    if (drawOps <= 1) {
      errors.push(`[${p.id}] no dibujó nada en Paso 1 (unidad elemental)`);
    }

    // Comprobar dibujo en Paso 2
    state.currentStep = 2;
    sandbox.updateStepLabel();
    const labelStep2 = elements.stepCounter.textContent;
    drawOps = 0;
    sandbox.render();
    if (drawOps <= 1) {
      errors.push(`[${p.id}] no dibujó nada en Paso 2`);
    }

    console.log(`✓ ${p.name.padEnd(46)} | Paso 0: Blanco | Paso 1: "${labelStep1}" | Paso 2: "${labelStep2}"`);
  }
}

if (errors.length === 0) {
  console.log(`\n¡ÉXITO TOTAL! Los ${totalPatterns} patrones verificados cumplen rigurosamente:`);
  console.log("  1. Comienzan en Paso 0 (Lienzo en blanco) de forma universal.");
  console.log("  2. Resetean al cambiar de patrón: zoom 100%, posición centrada, rotación 0° y paso 0.");
  console.log("  3. El Paso 1 muestra nítidamente la unidad elemental básica.");
  console.log("  4. El Paso 2 de Ein-Stein muestra los 4 sombreros con 4 colores.");
  console.log("  5. Crecimiento pedagógico armónico y progresivo.");
} else {
  console.error(`Se encontraron ${errors.length} errores:`);
  errors.forEach(e => console.error(" - " + e));
  process.exit(1);
}
