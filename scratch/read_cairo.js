const fs = require('fs');
const html = fs.readFileSync('C:\\Users\\alvar\\.gemini\\antigravity\\brain\\cdcc77b4-d236-449b-a9c8-81ad1b31f46a\\.system_generated\\steps\\886\\content.md', 'utf8');

const text = html.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
                 .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
                 .replace(/<[^>]+>/g, ' ')
                 .replace(/\s+/g, ' ');

['Geometry', 'Coordinates', 'Dual', 'equilateral', 'square', 'angles', 'length', 'side'].forEach(term => {
  let pos = 0;
  while ((pos = text.toLowerCase().indexOf(term.toLowerCase(), pos)) !== -1) {
    console.log(`\nMatch for [${term}] at ${pos}:`);
    console.log(text.substring(Math.max(0, pos - 60), Math.min(text.length, pos + 220)));
    pos += term.length + 80;
  }
});
