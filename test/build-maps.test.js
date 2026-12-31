const fs = require('node:fs');
const path = require('node:path');

test('the legacy browser ESM bundle matches the public ESM entry', () => {
  const read = extension => fs.readFileSync(
    path.resolve(__dirname, '../dist/jspredict-dc.esm.' + extension), 'utf8',
  ).split('//# sourceMappingURL=')[0];
  expect(read('js') === read('mjs')).toBe(true);
});

test.each(['esm.mjs', 'esm.js', 'cjs.js', 'umd.js', 'amd.js'])(
  '%s maps use portable source paths and LF source text', format => {
    const file = 'jspredict-dc.' + format;
    const dist = path.resolve(__dirname, '../dist');
    const map = JSON.parse(fs.readFileSync(path.join(dist, file + '.map'), 'utf8'));
    expect(map.file).toBe(file);
    expect(map.mappings.length).toBeGreaterThan(0);
    expect(map.sources).toContain('../src/utils.js');
    for (const [i, source] of map.sources.entries()) {
      expect(source).toMatch(/^\.\.\/(?:src|node_modules)\//);
      const code = map.sourcesContent[i];
      expect(code.includes('\r')).toBe(false);
      expect(/from ["'](?:[A-Z]:[\\/]|\/)/i.test(code)).toBe(false);
      if (source.startsWith('../src/')) {
        const actual = fs.readFileSync(path.resolve(dist, source), 'utf8');
        expect(code).toBe(actual.replace(/\r\n/g, '\n'));
      }
    }
  },
);
