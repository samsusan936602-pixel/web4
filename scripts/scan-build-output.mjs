import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const roots = ['.next', 'out', 'scripts/ingest/output/products.public.generated.mjs']
  .map((item) => path.join(process.cwd(), item))
  .filter((item) => fs.existsSync(item));

const blocked = [
  { label: 'sourceUrl', pattern: /sourceUrl/ },
  { label: 'sourcePageUrl', pattern: /sourcePageUrl/ },
  { label: 'sourceDomain', pattern: /sourceDomain/ },
  { label: 'licenseStatus', pattern: /licenseStatus/ },
  { label: 'candidateStatus', pattern: /candidateStatus/ },
  { label: 'reviewNote', pattern: /reviewNote/ },
  { label: 'backend pending', pattern: /backend pending/i },
  { label: 'demo account', pattern: /demo account/i },
  { label: 'demo checkout', pattern: /demo checkout/i },
  { label: 'demo order', pattern: /demo order/i },
  { label: 'supplier feed', pattern: /supplier feed/i },
  { label: 'acne treatment', pattern: /acne treatment/i },
  { label: 'eczema treatment', pattern: /eczema treatment/i },
  { label: 'spf', pattern: /\bspf\b/i },
  { label: 'sunscreen', pattern: /\bsunscreen\b/i },
  { label: 'medical', pattern: /\bmedical\b/i },
  { label: 'cure', pattern: /\bcure\b/i },
  { label: 'heal', pattern: /\bheal\b/i }
];

const textExtensions = new Set(['.html', '.js', '.json', '.txt', '.xml', '.rsc', '.mjs', '.css']);

function walk(filePath) {
  const stat = fs.statSync(filePath);
  if (stat.isDirectory()) {
    const base = path.basename(filePath);
    if (['cache', 'trace'].includes(base)) return [];
    return fs.readdirSync(filePath).flatMap((entry) => walk(path.join(filePath, entry)));
  }
  if (!textExtensions.has(path.extname(filePath))) return [];
  return [filePath];
}

const failures = [];
for (const root of roots) {
  for (const file of walk(root)) {
    const text = fs.readFileSync(file, 'utf8');
    for (const { label, pattern } of blocked) {
      if (pattern.test(text)) failures.push(`${path.relative(process.cwd(), file)}: ${label}`);
    }
  }
}

assert.deepEqual(failures, []);
console.log(`Build scan passed across ${roots.map((root) => path.relative(process.cwd(), root)).join(', ')}`);
