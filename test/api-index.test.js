const { readFileSync } = require('node:fs');
const api = require('../jspredict-dc');

test.each([
  ['README.md', 'All exported APIs'],
  ['README.zh-CN.md', '全部导出 API'],
])('%s indexes every public export exactly once', (file, heading) => {
  const section = readFileSync(file, 'utf8').split('## ' + heading)[1].split('\n## ')[0];
  const entries = Array.from(section.matchAll(/^\| `(\w+)(?:\(|`)/gm), match => match[1]);
  expect(entries.sort()).toEqual(Object.keys(api).sort());
});
