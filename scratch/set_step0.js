const fs = require('fs');

let src = fs.readFileSync('js/app.js', 'utf8');

const patternsMeta = {
  regular: { minStep: 0, defaultStep: 0, maxSteps: 8 },
  semiregular: { minStep: 0, defaultStep: 0, maxSteps: 8 },
  penrose_p2: { minStep: 0, defaultStep: 0, maxSteps: 6 },
  penrose: { minStep: 0, defaultStep: 0, maxSteps: 6 },
  einstein: { minStep: 0, defaultStep: 0, maxSteps: 9 },
  spirograph: { minStep: 0, defaultStep: 0, maxSteps: 10 },
  sunflower: { minStep: 0, defaultStep: 0, maxSteps: 10 },
  rose: { minStep: 0, defaultStep: 0, maxSteps: 8 },
  koch: { minStep: 0, defaultStep: 0, maxSteps: 6 },
  sierpinski: { minStep: 0, defaultStep: 0, maxSteps: 7 },
  dragon: { minStep: 0, defaultStep: 0, maxSteps: 13 },
  barnsley: { minStep: 0, defaultStep: 0, maxSteps: 8 },
  tree: { minStep: 0, defaultStep: 0, maxSteps: 10 },
  lsystem: { minStep: 0, defaultStep: 0, maxSteps: 6 },
  wolfram: { minStep: 0, defaultStep: 0, maxSteps: 10 }
};

for (const [id, meta] of Object.entries(patternsMeta)) {
  const regex = new RegExp(`(id:\\s*"${id}"[\\s\\S]*?)(minStep:\\s*\\d+,\\s*defaultStep:\\s*\\d+,\\s*maxSteps:\\s*\\d+,)`);
  if (!regex.test(src)) {
    console.error(`Could not match pattern ${id}`);
    process.exit(1);
  }
  src = src.replace(regex, `$1minStep: ${meta.minStep},\n          defaultStep: ${meta.defaultStep},\n          maxSteps: ${meta.maxSteps},`);
}

fs.writeFileSync('js/app.js', src, 'utf8');
console.log('Successfully updated all patterns to minStep: 0 and defaultStep: 0');
