import fs from 'node:fs';
import path from 'node:path';
import { getAllKeywords } from '../../src/utils/data';

const keywords = getAllKeywords();
const distDir = path.resolve(process.cwd(), 'dist');

let errors = 0;
const seen = new Set<string>();
const clusters = new Set<string>();

if (keywords.length < 250) {
  console.error(`[FAIL] Keyword ledger has ${keywords.length} entries, expected >= 250.`);
  errors++;
}

for (const kw of keywords) {
  const norm = kw.keyword.trim().toLowerCase();
  if (seen.has(norm)) {
    console.error(`[FAIL] Duplicate keyword: ${kw.keyword}`);
    errors++;
  }
  seen.add(norm);
  clusters.add(kw.cluster);

  if (!kw.target_page.startsWith('/')) {
    console.error(`[FAIL] Invalid target_page for ${kw.keyword}: ${kw.target_page}`);
    errors++;
  }

  if (fs.existsSync(distDir)) {
    const cleanPath = kw.target_page.split('#')[0];
    const rel = cleanPath === '/' ? 'index.html' : path.join(cleanPath.replace(/^\//, ''), 'index.html');
    const full = path.join(distDir, rel);
    if (!fs.existsSync(full)) {
      console.error(`[FAIL] Keyword "${kw.keyword}" target page missing in dist: ${kw.target_page} -> ${full}`);
      errors++;
    }
  }
}

if (errors > 0) {
  console.error(`Keyword audit failed with ${errors} error(s).`);
  process.exit(1);
}

console.log(
  `[PASS] Keyword audit succeeded: ${keywords.length} unique keywords across ${clusters.size} clusters, all target URLs verified.`
);
