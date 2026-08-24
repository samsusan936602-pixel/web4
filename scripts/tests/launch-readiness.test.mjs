import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import path from 'node:path';

const PUBLIC_SOURCE_DIRS = ['src/app', 'src/components', 'src/lib'];
const BLOCKED_PUBLIC_PHRASES = [
  /backend pending/i,
  /demo account/i,
  /demo checkout/i,
  /demo order/i,
  /demo session/i,
  /preview queued/i,
  /static preview content/i,
  /static storefront/i,
  /browser-only/i,
  /payment unavailable/i,
  /no payment/i,
  /no real order/i,
  /legal review/i,
  /commerce is enabled/i,
  /before launch/i,
  /live support/i,
  /localStorage_only/i,
  /supplier/i,
  /sourcePageUrl/i,
  /sourceDomain/i,
  /candidateStatus/i,
  /reviewNote/i
];
const INTERNAL_ONLY_FILES = new Set([
  path.normalize('src/lib/catalog-internal.mjs')
]);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    if (!/\.(tsx|ts|mjs|js)$/.test(entry.name)) return [];
    return [full];
  });
}

test('public source avoids unfinished demo and private sourcing language', () => {
  const failures = [];
  for (const dir of PUBLIC_SOURCE_DIRS) {
    for (const file of walk(path.join(process.cwd(), dir))) {
      const relative = path.normalize(path.relative(process.cwd(), file));
      if (INTERNAL_ONLY_FILES.has(relative)) continue;
      const text = fs.readFileSync(file, 'utf8');
      for (const pattern of BLOCKED_PUBLIC_PHRASES) {
        if (pattern.test(text)) failures.push(`${file}: ${pattern}`);
      }
    }
  }
  assert.deepEqual(failures, []);
});
