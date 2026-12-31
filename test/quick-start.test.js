const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const { iss, station, start } = require('./orbits');

test.each(['README.md', 'README.zh-CN.md'])('%s first example prints the documented ISS pass', file => {
  const doc = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const code = doc.split('```js\n')[1].split('\n```')[0];
  const expected = doc.split('```text\n')[1].split('\n```')[0];
  const output = execFileSync(process.execPath, ['--input-type=module', '-e', code], {
    encoding: 'utf8', timeout: 10000,
  });
  expect(output.trim().replace(/\r\n/g, '\n')).toBe(expected);
});

test('the browser script exposes the same Orbit methods and observation as CommonJS', () => {
  const sdk = require('@daisyspace/orbit');
  const sandbox = {};
  runInNewContext(readFileSync('dist/orbit.umd.js', 'utf8'), sandbox);
  const browser = sandbox.DaisySpaceOrbit;
  expect(Object.keys(browser).sort()).toEqual(Object.keys(sdk).sort());
  expect(browser.observeAt(iss, station, start)).toEqual(sdk.observeAt(iss, station, start));
  expect(readFileSync('index.html', 'utf8')).toContain('src="./dist/orbit.umd.js"');
});
