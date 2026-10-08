const fs = require('fs');

// Mock DOM & Canvas environment
class MockContext {
  constructor() {
    this.fills = [];
    this.strokes = [];
    this.paths = [];
    this.currentPath = [];
    this.fillStyle = "#000000";
    this.strokeStyle = "#000000";
    this.lineWidth = 1;
    this.globalAlpha = 1;
  }
  beginPath() { this.currentPath = []; }
  moveTo(x, y) { this.currentPath.push({ type: 'M', x, y }); }
  lineTo(x, y) { this.currentPath.push({ type: 'L', x, y }); }
  closePath() { this.currentPath.push({ type: 'Z' }); }
  fill() { this.fills.push({ style: this.fillStyle, alpha: this.globalAlpha, len: this.currentPath.length }); }
  stroke() { this.strokes.push({ style: this.strokeStyle, width: this.lineWidth, len: this.currentPath.length }); }
  save() {}
  restore() {}
  createLinearGradient() {
    return { addColorStop: () => {} };
  }
}

global.document = {
  getElementById: () => ({ addEventListener: () => {}, value: "", textContent: "", style: {}, classList: { add: () => {}, remove: () => {} } }),
  querySelectorAll: () => [],
  createElement: () => ({ appendChild: () => {}, classList: { add: () => {} } })
};
global.window = { addEventListener: () => {} };

const js = fs.readFileSync('js/app.js', 'utf8');
eval(js);

console.log('Testing Spirograph configurations:');

const types = ["hypo", "epi", "guilloche"];
const pens = ["1", "2", "3", "4"];
const strokes = ["ribbon", "double_ribbon", "uniform"];
const styles = ["colors", "gradient", "grayscale", "outline"];

let testCount = 0;
let passCount = 0;

for (const t of types) {
  for (const p of pens) {
    for (const str of strokes) {
      for (const sty of styles) {
        testCount++;
        const ctx = new MockContext();
        try {
          drawSpirograph(ctx, 10, 240, 68, 110, t, p, str, sty, "#000000", "#ffffff");
          if (ctx.fills.length > 0 || ctx.strokes.length > 0) {
            passCount++;
          } else {
            console.error(`FAIL: No fills or strokes for ${t} / ${p} / ${str} / ${sty}`);
          }
        } catch (err) {
          console.error(`ERROR: ${t} / ${p} / ${str} / ${sty}:`, err);
        }
      }
    }
  }
}

console.log(`Passed ${passCount}/${testCount} Spirograph test configurations! 🎉`);
