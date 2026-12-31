const fs = require('node:fs');
const path = require('node:path');

test.each(['README.md', 'README.zh-CN.md', 'index.html', 'test/jspredict-dc.test.js'])(
  'BUG-06: ISS samples have valid TLE check digits in %s',
  file => {
    const text = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
    const lines = text.match(/[12] 25544.{62}/g);
    expect(lines.length).toBeGreaterThanOrEqual(2);
    for (const line of lines) {
      const sum = [...line.slice(0, 68)].reduce(
        (total, c) => total + (c === '-' ? 1 : Number(c) || 0), 0,
      );
      expect(line[68]).toBe(String(sum % 10));
    }
  },
);
