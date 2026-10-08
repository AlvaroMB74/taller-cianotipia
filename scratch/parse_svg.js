const fs = require('fs');
const svg = fs.readFileSync('C:\\Users\\alvar\\.gemini\\antigravity\\brain\\cdcc77b4-d236-449b-a9c8-81ad1b31f46a\\.system_generated\\steps\\816\\content.md', 'utf8');

// Find all polygon/path definitions and layers
const reLayer = /<g[^>]+inkscape:label="([^"]+)"[^>]*>([\s\S]*?)<\/g>/gi;
let match;
while ((match = reLayer.exec(svg)) !== null) {
  console.log("Found layer:", match[1]);
  // Count paths in layer
  const paths = match[2].match(/<path[^>]+>/g) || [];
  const uses = match[2].match(/<use[^>]+>/g) || [];
  const rects = match[2].match(/<rect[^>]+>/g) || [];
  console.log(`  paths: ${paths.length}, uses: ${uses.length}, rects: ${rects.length}`);
  if (paths.length > 0) {
    console.log("  sample path:", paths[0].substring(0, 150));
  }
}
