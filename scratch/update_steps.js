const fs = require('fs');

let src = fs.readFileSync('js/app.js', 'utf8');

const patternsMeta = {
  regular: { minStep: 1, defaultStep: 1, maxSteps: 8 },
  semiregular: { minStep: 1, defaultStep: 1, maxSteps: 8 },
  penrose_p2: { minStep: 1, defaultStep: 1, maxSteps: 6 },
  penrose: { minStep: 1, defaultStep: 1, maxSteps: 6 },
  einstein: { minStep: 0, defaultStep: 0, maxSteps: 8 },
  spirograph: { minStep: 1, defaultStep: 1, maxSteps: 10 },
  sunflower: { minStep: 1, defaultStep: 1, maxSteps: 10 },
  rose: { minStep: 1, defaultStep: 1, maxSteps: 8 },
  koch: { minStep: 0, defaultStep: 1, maxSteps: 5 },
  sierpinski: { minStep: 0, defaultStep: 1, maxSteps: 6 },
  dragon: { minStep: 0, defaultStep: 1, maxSteps: 13 },
  barnsley: { minStep: 1, defaultStep: 1, maxSteps: 8 },
  tree: { minStep: 1, defaultStep: 1, maxSteps: 10 },
  lsystem: { minStep: 1, defaultStep: 1, maxSteps: 6 },
  wolfram: { minStep: 1, defaultStep: 1, maxSteps: 10 }
};

for (const [id, meta] of Object.entries(patternsMeta)) {
  // Regex to find: id: "id" ... maxSteps: X, defaultStep: Y,
  const regex = new RegExp(`(id:\\s*"${id}"[\\s\\S]*?)(maxSteps:\\s*\\d+,\\s*defaultStep:\\s*\\d+,)`);
  if (!regex.test(src)) {
    console.error(`Could not match pattern ${id}`);
    process.exit(1);
  }
  src = src.replace(regex, `$1minStep: ${meta.minStep},\n          defaultStep: ${meta.defaultStep},\n          maxSteps: ${meta.maxSteps},`);
}

fs.writeFileSync('js/app.js', src, 'utf8');
console.log('Successfully updated all minStep/defaultStep/maxSteps in PATTERN_CATALOG');
