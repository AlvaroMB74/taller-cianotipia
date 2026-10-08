const fs = require('fs');
const html = fs.readFileSync('C:\\Users\\alvar\\.gemini\\antigravity\\brain\\cdcc77b4-d236-449b-a9c8-81ad1b31f46a\\.system_generated\\steps\\799\\content.md', 'utf8');

// Strip HTML tags
const text = html.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
                 .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
                 .replace(/<[^>]+>/g, ' ')
                 .replace(/\s+/g, ' ');

// Look for sections
console.log("Length of text:", text.length);
const idx = text.indexOf("Cartesian");
console.log("Index of Cartesian:", idx);
if (idx !== -1) {
  console.log(text.substring(idx - 100, idx + 500));
}

// Search for coordinates or construction
['coordinate', 'lattice', 'vertex', 'dual', 'Cairo', '3.3.4.3.4'].forEach(term => {
  let pos = 0;
  while ((pos = text.toLowerCase().indexOf(term.toLowerCase(), pos)) !== -1) {
    console.log(`\nMatch for [${term}] at ${pos}:`);
    console.log(text.substring(Math.max(0, pos - 80), Math.min(text.length, pos + 180)));
    pos += term.length + 50;
  }
});
