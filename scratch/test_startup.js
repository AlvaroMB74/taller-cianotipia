const fs = require('fs');

// Read app.js and index.html
const appJs = fs.readFileSync('js/app.js', 'utf8');
const indexHtml = fs.readFileSync('index.html', 'utf8');

console.log("Checking index.html button order:");
const tabMatches = [...indexHtml.matchAll(/data-category="([^"]+)"[^>]*>[\s\S]*?<span class="tab-label">([^<]+)<\/span>/g)];
tabMatches.forEach((m, idx) => {
  console.log(`  [${idx + 1}] Category: ${m[1].padEnd(14)} -> Label: ${m[2].trim()}`);
});

const expectedOrder = [
  "tessellation",
  "polar",
  "geometric",
  "branching",
  "automata"
];

let ok = true;
if (tabMatches.length !== 5) {
  console.error("FAIL: Expected 5 category buttons, found " + tabMatches.length);
  ok = false;
}

tabMatches.forEach((m, idx) => {
  if (m[1] !== expectedOrder[idx]) {
    console.error(`FAIL at [${idx + 1}]: expected ${expectedOrder[idx]}, got ${m[1]}`);
    ok = false;
  }
});

// Check state in app.js
const stateMatch = appJs.match(/const state = \{[\s\S]*?currentCategory:\s*"([^"]+)",[\s\S]*?currentPatternId:\s*"([^"]+)"/);
if (stateMatch) {
  console.log(`\nInitial state in app.js:`);
  console.log(`  Category: ${stateMatch[1]}`);
  console.log(`  Pattern:  ${stateMatch[2]}`);
  if (stateMatch[1] !== "tessellation" || stateMatch[2] !== "regular") {
    console.error("FAIL: Expected initial category tessellation and pattern regular");
    ok = false;
  }
} else {
  console.error("FAIL: Could not parse state from app.js");
  ok = false;
}

if (ok) {
  console.log("\n🎉 Category reordering and initial state verification PASSED!");
} else {
  process.exit(1);
}
