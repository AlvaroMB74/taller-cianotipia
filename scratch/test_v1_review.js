const fs = require('fs');
const vm = require('vm');

console.log("=== INICIANDO TEST DE REVISIÓN Y VERIFICACIÓN V1.0 ===");

// 1. Mock DOM
class MockElement {
  constructor(id = '', tag = 'div') {
    this.id = id;
    this.tagName = tag.toUpperCase();
    this.children = [];
    this.classList = {
      add: () => {},
      remove: () => {},
      contains: () => false
    };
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
  click() {
    if (this.listeners['click']) this.listeners['click'].forEach(fn => fn({ target: this }));
  }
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
mockCanvas.getContext = () => ({
  save: () => {},
  restore: () => {},
  translate: () => {},
  scale: () => {},
  rotate: () => {},
  beginPath: () => {},
  closePath: () => {},
  moveTo: () => {},
  lineTo: () => {},
  arc: () => {},
  ellipse: () => {},
  quadraticCurveTo: () => {},
  bezierCurveTo: () => {},
  stroke: () => {},
  fill: () => {},
  fillRect: () => {},
  clearRect: () => {},
  createLinearGradient: () => ({ addColorStop: () => {} }),
  setLineDash: () => {}
});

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
  invertNegative: new MockElement('invertNegative'),
  studentName: new MockElement('studentName'),
  studentGroup: new MockElement('studentGroup'),
  btnViewNegative: new MockElement('btnViewNegative'),
  btnViewPrussian: new MockElement('btnViewPrussian'),
  btnDownload: new MockElement('btnDownload'),
  btnPrint: new MockElement('btnPrint'),
  stepSlider: new MockElement('stepSlider'),
  stepCounter: new MockElement('stepCounter'),
  btnStepPrev: new MockElement('btnStepPrev'),
  btnStepNext: new MockElement('btnStepNext'),
  btnStepAnimate: new MockElement('btnStepAnimate'),
  sheetA4: new MockElement('sheetA4'),
  sheetPatternTitle: new MockElement('sheetPatternTitle'),
  sheetAuthorTag: new MockElement('sheetAuthorTag'),
  sheetGroupTag: new MockElement('sheetGroupTag'),
  sheetDateTag: new MockElement('sheetDateTag'),
  mathCanvas: mockCanvas
};

const sandbox = {
  document: {
    getElementById: (id) => elements[id] || new MockElement(id),
    querySelectorAll: (sel) => {
      if (sel === '.cat-tab') return elements.catTabs;
      return [];
    },
    createElement: (tag) => new MockElement('', tag),
    addEventListener: (evt, fn) => {
      if (evt === 'DOMContentLoaded') setTimeout(fn, 0);
    },
    body: new MockElement('body')
  },
  window: {
    addEventListener: () => {},
    print: () => {}
  },
  URL: {
    createObjectURL: () => 'blob:mock',
    revokeObjectURL: () => {}
  },
  console: console,
  setInterval: setInterval,
  clearInterval: clearInterval,
  setTimeout: setTimeout,
  Math: Math,
  parseInt: parseInt,
  parseFloat: parseFloat,
  Uint8Array: Uint8Array
};

vm.createContext(sandbox);

// 2. Load app.js unwrapping IIFE so internal variables are accessible
let appSrc = fs.readFileSync('js/app.js', 'utf8');
appSrc = appSrc.replace(/\(function\s*\(\)\s*\{/, '').replace(/\}\)\(\);\s*$/, '');
vm.runInContext(appSrc, sandbox);

console.log("✓ js/app.js cargado correctamente en contexto de prueba.");

// 3. Inspeccionar CATÁLOGO y verificar que todos los patrones se resetean adecuadamente
const checkScript = `
let failures = 0;

for (const [catKey, cat] of Object.entries(PATTERN_CATALOG)) {
  for (const [pid, p] of Object.entries(cat.patterns)) {
    // Probar selectPattern
    state.currentCategory = catKey;
    selectPattern(p.id);

    // Verificar estado de paso
    const expectedMin = (p.minStep !== undefined) ? p.minStep : 1;
    const expectedDefault = (p.defaultStep !== undefined) ? p.defaultStep : expectedMin;

    if (parseInt(dom.stepSlider.min, 10) !== expectedMin) {
      console.error("ERROR en patrón " + p.id + ": slider.min esperado " + expectedMin + ", obtenido " + dom.stepSlider.min);
      failures++;
    }
    if (parseInt(dom.stepSlider.max, 10) !== p.maxSteps) {
      console.error("ERROR en patrón " + p.id + ": slider.max esperado " + p.maxSteps + ", obtenido " + dom.stepSlider.max);
      failures++;
    }
    if (state.currentStep !== expectedDefault) {
      console.error("ERROR en patrón " + p.id + ": currentStep esperado " + expectedDefault + ", obtenido " + state.currentStep);
      failures++;
    }

    // Verificar que zoom se reinició al 100%
    if (state.scale !== 1.0) {
      console.error("ERROR en patrón " + p.id + ": scale no se reinició a 1.0");
      failures++;
    }
    // Verificar que coordenadas se centraron
    if (state.offsetX !== 0 || state.offsetY !== 0) {
      console.error("ERROR en patrón " + p.id + ": offsets no se centraron");
      failures++;
    }
    // Verificar que rotación es 0
    if (state.rotation !== 0) {
      console.error("ERROR en patrón " + p.id + ": rotation no se reinició a 0");
      failures++;
    }
    // Verificar que modo repetición es 'none'
    if (state.repeatMode !== "none") {
      console.error("ERROR en patrón " + p.id + ": repeatMode no se reinició a none");
      failures++;
    }

    // Probar updateStepLabel para todos los pasos desde minStep hasta maxSteps
    for (let s = expectedMin; s <= p.maxSteps; s++) {
      state.currentStep = s;
      updateStepLabel();
      const txt = dom.stepCounter.textContent;
      if (!txt || txt.includes("undefined") || txt.includes("NaN")) {
        console.error("ERROR en updateStepLabel de " + p.id + " para paso " + s + ": '" + txt + "'");
        failures++;
      }
    }

    // Probar render en paso minStep y defaultStep
    state.currentStep = expectedMin;
    render();
    state.currentStep = expectedDefault;
    render();
  }
}

if (failures === 0) {
  let totalCount = 0;
  for (const cat of Object.values(PATTERN_CATALOG)) totalCount += Object.keys(cat.patterns).length;
  console.log("✓ Todos los " + totalCount + " patrones verificados con éxito: reinicio a 0 o 1, sliders min/max, centrado, zoom y render sin errores.");
} else {
  console.error("Fueron detectados " + failures + " fallos.");
  process.exit(1);
}
`;

vm.runInContext(checkScript, sandbox);
console.log("=== TEST DE REVISIÓN COMPLETADO CON ÉXITO ===");
