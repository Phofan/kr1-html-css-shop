import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

const candidateNodeModules = [
  path.join(rootDir, 'node_modules'),
  '/Users/matvei/Documents/vuz/mirealt/node_modules',
];

const existingNodePaths = candidateNodeModules.filter((dir) => fs.existsSync(dir));
const esbuildPath = existingNodePaths
  .map((dir) => path.join(dir, 'esbuild'))
  .find((dir) => fs.existsSync(dir));

if (!esbuildPath) {
  throw new Error('esbuild not found. Run npm install first.');
}

const esbuild = require(esbuildPath);

await esbuild.build({
  entryPoints: [path.join(rootDir, 'src/react/index.jsx')],
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  jsx: 'automatic',
  minify: true,
  outfile: path.join(rootDir, 'js/react-widgets.bundle.js'),
  nodePaths: existingNodePaths,
  define: {
    'process.env.NODE_ENV': '"production"',
  },
});

const size = fs.statSync(path.join(rootDir, 'js/react-widgets.bundle.js')).size;
console.log(`Built js/react-widgets.bundle.js (${(size / 1024).toFixed(1)} KB)`);
