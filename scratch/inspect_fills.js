const fs = require('fs');
const content = fs.readFileSync('js/app.js', 'utf8');

// Find all control definitions in PATTERN_CATALOG
const controlMatch = [...content.matchAll(/{\s*id:\s*"([^"]+)",\s*type:\s*"([^"]+)",\s*label:\s*"([^"]+)"[\s\S]*?options:\s*(\[[^\]]+\])/g)];
console.log("Controls with options:");
controlMatch.forEach(m => {
  console.log(`ID: ${m[1]} (${m[2]}) - Label: ${m[3]}`);
  console.log(`  Options: ${m[4].replace(/\s+/g, ' ')}`);
});

// Also check Koch snowflake checkbox (kochFill)
const checkMatch = [...content.matchAll(/{\s*id:\s*"([^"]+)",\s*type:\s*"checkbox"[\s\S]*?label:\s*"([^"]+)"/g)];
console.log("\nCheckbox controls:");
checkMatch.forEach(m => {
  console.log(`ID: ${m[1]} - Label: ${m[2]}`);
});
