import { readFile } from 'node:fs/promises';
import { resolve as absolute, sep } from 'node:path';
import resolve from '@rollup/plugin-node-resolve';
import commonjs from '@rollup/plugin-commonjs';
import json from '@rollup/plugin-json';
import terser from '@rollup/plugin-terser';
// import dts from 'rollup-plugin-dts';

export default [
  // JS 构建
  {
    input: 'src/bundle.mjs',
    output: [
      {
        file: 'dist/orbit.esm.mjs',
        format: 'esm',
        sourcemap: true,
      },
      {
        file: 'dist/orbit.esm.js',
        format: 'esm',
        sourcemap: true,
      },
      {
        file: 'dist/orbit.cjs.js',
        format: 'cjs',
        sourcemap: true,
        exports: 'named'
      },
      {
        file: 'dist/orbit.umd.js',
        format: 'umd',
        name: 'DaisySpaceOrbit',
        sourcemap: true,
      },
      {
        file: 'dist/orbit.amd.js',
        format: 'amd',
        sourcemap: true,
      }
    ],
    plugins: [
      {
        name: 'portable-source-text',
        async load(id) {
          if (id.startsWith(absolute('src') + sep) && /\.(?:mjs|js)$/.test(id)) {
            return (await readFile(id, 'utf8')).replace(/\r\n/g, '\n');
          }
          return null;
        },
      },
      resolve(),
      commonjs(),
      json(),
      terser()
    ]
  },
  // 类型声明构建
  // {
  //   input: 'types/orbit.d.ts',
  //   output: [{ file: 'dist/orbit.d.ts', format: 'es' }],
  //   plugins: [dts()]
  // }
];
