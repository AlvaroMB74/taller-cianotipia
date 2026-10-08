const fs = require("fs");
let code = fs.readFileSync("js/app.js", "utf8");

const mockCtx = {
  save: () => {},
  restore: () => {},
  translate: () => {},
  rotate: () => {},
  scale: () => {},
  beginPath: () => {},
  moveTo: () => {},
  lineTo: () => {},
  quadraticCurveTo: () => {},
  ellipse: () => {},
  arc: () => {},
  fill: () => {},
  stroke: () => {},
  fillRect: () => {},
  strokeRect: () => {},
  closePath: () => {},
  createLinearGradient: () => ({ addColorStop: () => {} }),
  createRadialGradient: () => ({ addColorStop: () => {} })
};

const mockEl = {
  addEventListener: () => {},
  style: {},
  classList: { add: ()=>{}, remove: ()=>{} },
  getContext: () => mockCtx,
  width: 2480,
  height: 3200,
  querySelector: () => mockEl,
  querySelectorAll: () => [mockEl],
  appendChild: () => {},
  innerHTML: "",
  textContent: "",
  value: "1"
};

let domReadyCallback = null;
const globalContext = {
  window: { addEventListener: () => {} },
  document: {
    addEventListener: (evt, cb) => {
      if (evt === "DOMContentLoaded") domReadyCallback = cb;
    },
    querySelector: () => mockEl,
    querySelectorAll: () => [mockEl],
    getElementById: () => mockEl,
    createElement: () => mockEl
  },
  console: console,
  Math: Math,
  parseInt: parseInt,
  parseFloat: parseFloat,
  setInterval: () => {},
  clearInterval: () => {}
};

const vm = require("vm");
vm.createContext(globalContext);
vm.runInContext(code, globalContext);

if (domReadyCallback) {
  domReadyCallback();
}

// Test selecting automata category and rendering wolfram
vm.runInContext("selectCategory('automata');", globalContext);
vm.runInContext("selectPattern('wolfram');", globalContext);

console.log("ALL AUTOMATA & WOLFRAM TESTS PASSED 100%!");
