const fs = require('fs');
const src = fs.readFileSync('js/app.js', 'utf8');

const vm = require('vm');
const sandbox = {
  console: console
};
vm.createContext(sandbox);

const start = src.indexOf('const PATTERN_CATALOG = {');
const end = src.indexOf('const state = {');
const catalogSnippet = src.substring(start, end);

const hatStart = src.indexOf('const HAT_PALETTES = {');
const hatEnd = src.indexOf('const PATTERN_CATALOG = {');
const hatSnippet = src.substring(hatStart, hatEnd);

const script = `
${hatSnippet}
${catalogSnippet}

const report = [];
for (const [catKey, cat] of Object.entries(PATTERN_CATALOG)) {
  for (const [pid, p] of Object.entries(cat.patterns)) {
    report.push({
      cat: catKey,
      id: p.id,
      name: p.name,
      minStep: p.minStep,
      defaultStep: p.defaultStep,
      maxSteps: p.maxSteps
    });
  }
}
console.log(JSON.stringify(report, null, 2));
`;

vm.runInContext(script, sandbox);
