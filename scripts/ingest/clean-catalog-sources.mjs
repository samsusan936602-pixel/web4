import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cleanCatalogRecord, parseCatalogJson } from './catalog-copy.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const sourceDir = path.join(here, 'sources');

for (const filename of (await readdir(sourceDir)).filter((name) => name.endsWith('.json'))) {
  const filepath = path.join(sourceDir, filename);
  const parsed = parseCatalogJson(await readFile(filepath, 'utf8'));
  const records = Array.isArray(parsed) ? parsed : parsed.products;
  if (!Array.isArray(records)) continue;
  const cleaned = records.map(cleanCatalogRecord);
  const output = Array.isArray(parsed) ? cleaned : { ...parsed, products: cleaned };
  await writeFile(filepath, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
  console.log(`Cleaned ${cleaned.length} products in ${filename}`);
}
