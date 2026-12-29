#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ASSETS_DIR = path.resolve(process.cwd(), 'dist/assets');

const BUDGETS_KB = {
  maxCssGzip: 16,
  maxInitialJsGzip: 150,
  maxThreeChunkGzip: 155,
  maxTotalJsGzip: 360
};

function gzipSizeKb(filePath) {
  const buf = fs.readFileSync(filePath);
  return zlib.gzipSync(buf).byteLength / 1024;
}

if (!fs.existsSync(ASSETS_DIR)) {
  console.error(`Missing ${ASSETS_DIR}. Run pnpm run build first.`);
  process.exit(1);
}

const files = fs.readdirSync(ASSETS_DIR);
const failures = [];
let cssGzip = 0;
let initialJsGzip = 0;
let threeJsGzip = 0;
let totalJsGzip = 0;

for (const file of files) {
  const fullPath = path.join(ASSETS_DIR, file);
  if (!fs.statSync(fullPath).isFile()) continue;

  if (file.endsWith('.css')) {
    cssGzip += gzipSizeKb(fullPath);
  } else if (file.endsWith('.js')) {
    const size = gzipSizeKb(fullPath);
    totalJsGzip += size;
    if (/^index-.*\.js$/.test(file)) {
      initialJsGzip = Math.max(initialJsGzip, size);
    } else if (/^(?:three\.module|starfield-runtime)-.*\.js$/.test(file)) {
      threeJsGzip = Math.max(threeJsGzip, size);
    }
  }
}

const checks = [
  ['CSS (gzip)', cssGzip, BUDGETS_KB.maxCssGzip],
  ['Initial index JS (gzip)', initialJsGzip, BUDGETS_KB.maxInitialJsGzip],
  ['Lazy Three.js chunk (gzip)', threeJsGzip, BUDGETS_KB.maxThreeChunkGzip],
  ['Total JS (gzip)', totalJsGzip, BUDGETS_KB.maxTotalJsGzip]
];

console.log('Bundle Budget Report:');
for (const [label, actual, limit] of checks) {
  const status = actual <= limit ? 'PASS' : 'FAIL';
  console.log(`  [${status}] ${label}: ${actual.toFixed(2)} kB / ${limit} kB`);
  if (actual > limit) {
    failures.push(`${label} exceeded budget (${actual.toFixed(2)} kB > ${limit} kB)`);
  }
}

if (failures.length > 0) {
  console.error('\nBudget violations:');
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
