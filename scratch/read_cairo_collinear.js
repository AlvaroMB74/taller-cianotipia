const fs = require('fs');
const html = fs.readFileSync('C:\\Users\\alvar\\.gemini\\antigravity\\brain\\cdcc77b4-d236-449b-a9c8-81ad1b31f46a\\.system_generated\\steps\\886\\content.md', 'utf8');

const text = html.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
                 .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
                 .replace(/<[^>]+>/g, ' ')
                 .replace(/\s+/g, ' ');

console.log(text.substring(8400, 9400));
