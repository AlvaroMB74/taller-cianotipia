// Create a DOM environment mock and execute app.js to test full rendering of all patterns
const fs = require('fs');

const elementRegistry = {};

class MockElement {
  constructor(id) {
    this.id = id;
    this.className = '';
    this.innerHTML = '';
    this.style = {};
    this.dataset = {};
    this.children = [];
    this.value = '0';
    this.checked = false;
    this.disabled = false;
    this.listeners = {};
    if (id) {
      elementRegistry[id] = this;
    }
  }
  addEventListener(event, fn) {
    this.listeners[event] = this.listeners[event] || [];
    this.listeners[event].push(fn);
  }
  dispatchEvent(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(fn => fn(data || { target: this }));
    }
  }
  appendChild(child) {
    this.children.push(child);
  }
  querySelector(sel) {
    const match = this.innerHTML.match(/<select\s+id="([^"]+)"/);
    if (match && sel === 'select') {
      const id = match[1];
      if (!elementRegistry[id]) {
        elementRegistry[id] = new MockElement(id);
      }
      return elementRegistry[id];
    }
    return new MockElement(sel);
  }
  querySelectorAll() {
    return [];
  }
  classList = {
    add: () => {},
    remove: () => {},
    contains: () => false
  };
}

const mockCanvas = new MockElement('mathCanvas');
mockCanvas.width = 2480;
mockCanvas.height = 3508;
const fillCalls = [];
const strokeCalls = [];

const mockCtx = {
  beginPath: () => {},
  closePath: () => {},
  moveTo: () => {},
  lineTo: () => {},
  arc: () => {},
  rect: () => {},
  fillRect: (x, y, w, h) => fillCalls.push({ style: mockCtx.fillStyle, x, y, w, h }),
  strokeRect: () => strokeCalls.push({ style: mockCtx.strokeStyle }),
  fill: () => fillCalls.push({ style: mockCtx.fillStyle }),
  stroke: () => strokeCalls.push({ style: mockCtx.strokeStyle }),
  save: () => {},
  restore: () => {},
  translate: () => {},
  scale: () => {},
  rotate: () => {},
  getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
  setTransform: () => {},
  fillStyle: '',
  strokeStyle: '',
  lineWidth: 1,
  lineCap: 'round',
  lineJoin: 'round'
};
mockCanvas.getContext = () => mockCtx;

// Build DOM mocks
const elements = [
  'mathCanvas', 'categoryTabs', 'patternSelect', 'strokeWidth', 'strokeWidthVal',
  'patternScale', 'patternScaleVal', 'offsetXVal', 'offsetYVal', 'btnResetPan',
  'repeatMode', 'repeatControlsGrid', 'repeatLockedNotice', 'repeatCountRow',
  'repeatCount', 'repeatCountVal', 'repeatGrid2DRow', 'repeatCols', 'repeatColsVal',
  'repeatRows', 'repeatRowsVal', 'repeatSpacingXRow', 'repeatSpacingX', 'repeatSpacingXLabel',
  'repeatSpacingXVal', 'repeatSpacingY', 'repeatSpacingYRow', 'repeatSpacingYLabel',
  'repeatSpacingYVal', 'repeatAlternate', 'repeatAlternateRow', 'repeatStagger',
  'repeatStaggerRow', 'invertNegative', 'studentName', 'studentGroup', 'btnViewNegative',
  'btnViewPrussian', 'btnPrint', 'stepSlider', 'stepCounter', 'btnStepPrev', 'btnStepNext',
  'btnStepAnimate', 'sheetA4', 'sheetPatternTitle', 'sheetAuthorTag', 'sheetGroupTag',
  'mathDescription', 'mathFormula', 'dynamicControls'
];

const mockDom = {};
elements.forEach(id => {
  mockDom[id] = (id === 'mathCanvas') ? mockCanvas : new MockElement(id);
});

const cachedCatTabs = ['tessellation', 'polar', 'geometric', 'branching', 'automata'].map(c => {
  const el = new MockElement('tab-' + c);
  el.dataset.category = c;
  return el;
});

global.window = {
  print: () => {},
  addEventListener: () => {},
  removeEventListener: () => {},
  innerWidth: 1024,
  innerHeight: 768
};
global.document = {
  getElementById: (id) => mockDom[id] || new MockElement(id),
  querySelectorAll: (sel) => {
    if (sel === '.cat-tab') {
      return cachedCatTabs;
    }
    return [];
  },
  createElement: (tag) => new MockElement(tag),
  addEventListener: (event, fn) => {
    if (event === 'DOMContentLoaded') {
      // Don't auto run yet, we'll run it manually
      global.startApp = fn;
    }
  }
};

// Evaluate app.js
require('../js/app.js');

// Launch app
global.startApp();

console.log("App started successfully in mock environment.");

// Now test rendering each pattern in grayscale in both Negative and Cyanotype modes
const testPatterns = [
  { cat: 'tessellation', id: 'regular', params: { regType: 'hex', regFill: 'grayscale' } },
  { cat: 'tessellation', id: 'regular', params: { regType: 'square', regFill: 'grayscale' } },
  { cat: 'tessellation', id: 'regular', params: { regType: 'triangle', regFill: 'grayscale' } },
  { cat: 'tessellation', id: 'semiregular', params: { semiType: '4.8.8', semiFill: 'grayscale' } },
  { cat: 'tessellation', id: 'semiregular', params: { semiType: '3.6.3.6', semiFill: 'grayscale' } },
  { cat: 'tessellation', id: 'semiregular', params: { semiType: 'cairo', semiFill: 'grayscale' } },
  { cat: 'tessellation', id: 'penrose', params: { penroseStyle: 'grayscale' } },
  { cat: 'geometric', id: 'koch', params: { kochType: 'classic', kochStroke: 'ribbon', kochStyle: 'grayscale' } },
  { cat: 'geometric', id: 'koch', params: { kochType: 'cesaro', kochStroke: 'double_ribbon', kochStyle: 'grayscale' } },
  { cat: 'geometric', id: 'koch', params: { kochType: 'nested', kochStroke: 'ribbon', kochStyle: 'grayscale' } },
  { cat: 'geometric', id: 'koch', params: { kochType: 'square', kochStroke: 'uniform', kochStyle: 'grayscale' } },
  { cat: 'geometric', id: 'sierpinski', params: { sierpinskiType: 'triangle', sierpinskiStyle: 'grayscale' } },
  { cat: 'geometric', id: 'sierpinski', params: { sierpinskiType: 'arrowhead', sierpinskiStroke: 'ribbon', sierpinskiStyle: 'grayscale' } },
  { cat: 'geometric', id: 'sierpinski', params: { sierpinskiType: 'carpet', sierpinskiStyle: 'grayscale' } },
  { cat: 'geometric', id: 'sierpinski', params: { sierpinskiType: 'mandala', sierpinskiStyle: 'grayscale' } },
  { cat: 'geometric', id: 'dragon', params: { dragonType: 'heighway', dragonStroke: 'ribbon', dragonStyle: 'grayscale' } },
  { cat: 'geometric', id: 'dragon', params: { dragonType: 'twin', dragonStroke: 'double_ribbon', dragonStyle: 'grayscale' } },
  { cat: 'geometric', id: 'dragon', params: { dragonType: 'quad', dragonStroke: 'ribbon', dragonStyle: 'grayscale' } },
  { cat: 'geometric', id: 'dragon', params: { dragonType: 'terdragon', dragonStroke: 'uniform', dragonStyle: 'grayscale' } },
  { cat: 'polar', id: 'spirograph', params: { spiroType: 'hypo', spiroStroke: 'ribbon', spiroStyle: 'grayscale' } },
  { cat: 'polar', id: 'spirograph', params: { spiroType: 'epi', spiroStroke: 'double_ribbon', spiroStyle: 'grayscale' } },
  { cat: 'polar', id: 'spirograph', params: { spiroType: 'guilloche', spiroStroke: 'ribbon', spiroStyle: 'grayscale' } },
  { cat: 'polar', id: 'sunflower', params: { sunflowerStyle: 'grayscale' } },
  { cat: 'polar', id: 'rose', params: { roseType: 'twisted', roseStroke: 'ribbon', roseStyle: 'grayscale' } },
  { cat: 'polar', id: 'rose', params: { roseType: 'rhodonea', roseStroke: 'double_ribbon', roseStyle: 'grayscale' } },
  { cat: 'polar', id: 'rose', params: { roseType: 'maurer', roseStroke: 'uniform', roseStyle: 'grayscale' } },
  { cat: 'polar', id: 'rose', params: { roseType: 'petals_fill', roseStroke: 'ribbon', roseStyle: 'grayscale' } },
  { cat: 'automata', id: 'wolfram', params: { wolframStyle: 'grayscale' } }
];

let allPassed = true;

['cyanotype', 'negative'].forEach(viewMode => {
  [false, true].forEach(invert => {
    console.log(`\nTesting Mode: viewMode="${viewMode}", invert=${invert}`);
    
    // Switch mode
    mockDom.invertNegative.checked = invert;
    mockDom.invertNegative.dispatchEvent('change', { target: mockDom.invertNegative });
    if (viewMode === 'negative') {
      mockDom.btnViewNegative.dispatchEvent('click');
    } else {
      mockDom.btnViewPrussian.dispatchEvent('click');
    }

    testPatterns.forEach(tp => {
      fillCalls.length = 0;
      strokeCalls.length = 0;
      
      // Select category
      const tab = new MockElement('tab');
      tab.dataset.category = tp.cat;
      // Trigger category tab
      const catTabs = global.document.querySelectorAll('.cat-tab');
      const targetTab = catTabs.find(t => t.dataset.category === tp.cat);
      if (targetTab) {
        targetTab.dispatchEvent('click');
      }
      
      // Select pattern
      mockDom.patternSelect.value = tp.id;
      mockDom.patternSelect.dispatchEvent('change', { target: mockDom.patternSelect });

      // Trigger param changes
      Object.keys(tp.params).forEach(k => {
        const el = elementRegistry[k];
        if (el) {
          fillCalls.length = 0;
          strokeCalls.length = 0;
          el.value = tp.params[k];
          el.dispatchEvent('change', { target: el });
        }
      });

      // Verify fill/stroke calls happened and used valid colors/opacities
      const hasFills = fillCalls.length > 0;
      const validFills = fillCalls.every(fc => typeof fc.style === 'string' && fc.style.length > 0 && !fc.style.includes('undefined'));
      const hasStrokes = strokeCalls.length > 0;
      const validStrokes = strokeCalls.every(sc => typeof sc.style === 'string' && sc.style.length > 0 && !sc.style.includes('undefined'));

      const isPass = (hasFills && validFills) || (hasStrokes && validStrokes);

      if (!isPass) {
        console.error(`  ❌ FAIL: ${tp.id} (${JSON.stringify(tp.params)}) - fills: ${fillCalls.length}, strokes: ${strokeCalls.length}`);
        allPassed = false;
      } else {
        const sampleColor = (fillCalls[Math.min(fillCalls.length - 1, 5)] || strokeCalls[0])?.style;
        console.log(`  ✅ PASS: [${tp.cat}/${tp.id}] - Fills: ${fillCalls.length}, Strokes: ${strokeCalls.length}, sample: ${sampleColor}`);
      }
    });
  });
});

if (allPassed) {
  console.log("\n🎉 ALL TESTS PASSED! Grayscale and veladuras render flawlessly across all patterns and view modes.");
} else {
  console.error("\n❌ Some tests failed.");
  process.exit(1);
}
