const fs = require('fs');
const vm = require('vm');

let appSrc = fs.readFileSync('js/app.js', 'utf8');
appSrc = appSrc.replace(/\(function\s*\(\)\s*\{/, '').replace(/\}\)\(\);\s*$/, '');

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
  appendChild(c) { this.children.push(c); }
  removeChild() {}
}

const mockCanvas = new MockElement('mathCanvas', 'canvas');
mockCanvas.width = 2480;
mockCanvas.height = 3200;
mockCanvas.toDataURL = () => 'data:image/png;base64,mock';
mockCanvas.toBlob = (cb) => cb(new Uint8Array([1, 2, 3]));
let opCount = 0;
mockCanvas.getContext = () => ({
  save: () => {},
  restore: () => {},
  translate: () => {},
  scale: () => {},
  rotate: () => {},
  beginPath: () => { opCount++; },
  closePath: () => {},
  moveTo: () => { opCount++; },
  lineTo: () => { opCount++; },
  arc: () => { opCount++; },
  ellipse: () => { opCount++; },
  quadraticCurveTo: () => { opCount++; },
  bezierCurveTo: () => { opCount++; },
  stroke: () => { opCount++; },
  fill: () => { opCount++; },
  fillRect: () => {},
  clearRect: () => {},
  createLinearGradient: () => ({ addColorStop: () => {} }),
  createRadialGradient: () => ({ addColorStop: () => {} }),
  setLineDash: () => {},
  fillText: () => {}
});

const elements = {
  'mathCanvas': mockCanvas,
  'stepSlider': new MockElement('stepSlider', 'input'),
  'stepCounter': new MockElement('stepCounter', 'span'),
  'sheetPatternTitle': new MockElement('sheetPatternTitle', 'h2'),
  'mathDescription': new MockElement('mathDescription', 'p'),
  'mathFormula': new MockElement('mathFormula', 'code'),
  'patternScale': new MockElement('patternScale', 'input'),
  'patternScaleVal': new MockElement('patternScaleVal', 'span'),
  'patternRotation': new MockElement('patternRotation', 'input'),
  'patternRotationVal': new MockElement('patternRotationVal', 'span'),
  'strokeWidth': new MockElement('strokeWidth', 'input'),
  'strokeWidthVal': new MockElement('strokeWidthVal', 'span'),
  'repeatMode': new MockElement('repeatMode', 'select'),
  'repeatCount': new MockElement('repeatCount', 'input'),
  'repeatCountVal': new MockElement('repeatCountVal', 'span'),
  'repeatSpacingX': new MockElement('repeatSpacingX', 'input'),
  'repeatSpacingXVal': new MockElement('repeatSpacingXVal', 'span'),
  'repeatSpacingY': new MockElement('repeatSpacingY', 'input'),
  'repeatSpacingYVal': new MockElement('repeatSpacingYVal', 'span'),
  'repeatAlternate': new MockElement('repeatAlternate', 'input'),
  'repeatStagger': new MockElement('repeatStagger', 'input'),
  'repeatExtraControls': new MockElement('repeatExtraControls', 'div'),
  'repeatCountRow': new MockElement('repeatCountRow', 'div'),
  'repeatLockedNotice': new MockElement('repeatLockedNotice', 'div'),
  'dynamicControls': new MockElement('dynamicControls', 'div'),
  'sheetA4': new MockElement('sheetA4', 'div')
};

const sandbox = {
  document: {
    getElementById: (id) => elements[id] || new MockElement(id),
    querySelectorAll: (sel) => [],
    querySelector: (sel) => new MockElement(),
    createElement: (tag) => new MockElement('', tag),
    body: new MockElement('body', 'body'),
    addEventListener: () => {}
  },
  window: {},
  console: console,
  setTimeout: setTimeout,
  clearTimeout: clearTimeout,
  setInterval: setInterval,
  clearInterval: clearInterval,
  Math: Math,
  parseInt: parseInt,
  parseFloat: parseFloat,
  Uint8Array: Uint8Array,
  Map: Map,
  localStorage: { getItem: () => null, setItem: () => {} }
};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(appSrc, sandbox);

const testCode = `
  state.currentCategory = 'polar';
  selectPattern('rose');

  const types = ['twisted', 'rhodonea', 'maurer', 'petals_fill'];
  const strokes = ['ribbon', 'double_ribbon', 'uniform'];
  const styles = ['colors', 'gradient', 'grayscale', 'outline'];

  let successCount = 0;
  for (const t of types) {
    for (const st of strokes) {
      for (const sty of styles) {
        state.patternParams.roseType = t;
        state.patternParams.roseStroke = st;
        state.patternParams.roseStyle = sty;
        state.patternParams.roseK = 5;
        state.patternParams.roseLayers = 5;
        state.patternParams.roseRotation = 12;

        for (let step = 1; step <= 8; step++) {
          state.currentStep = step;
          render();
          successCount++;
        }
      }
    }
  }
  console.log("✓ ÉXITO TOTAL: " + successCount + " combinaciones y pasos probados y renderizados limpiamente.");
`;

vm.runInContext(testCode, sandbox);
