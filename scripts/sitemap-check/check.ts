import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const requiredFiles = [
  'robots.txt',
  'sitemap-index.xml',
  'sitemap-0.xml',
  'rss.xml',
  'jdm2026a9f4c8e1b7d3056f2a8c4e91b.txt',
  'pagefind/pagefind.js',
];

let errors = 0;
for (const rel of requiredFiles) {
  const full = path.join(distDir, rel);
  if (!fs.existsSync(full)) {
    console.error(`[FAIL] Required build artifact missing: dist/${rel}`);
    errors++;
  }
}

const sitemapPath = path.join(distDir, 'sitemap-0.xml');
let urlCount = 0;
if (fs.existsSync(sitemapPath)) {
  const xml = fs.readFileSync(sitemapPath, 'utf-8');
  urlCount = (xml.match(/<loc>/g) || []).length;
  if (urlCount < 35) {
    console.error(`[FAIL] Expected >= 35 URLs in sitemap-0.xml, found ${urlCount}`);
    errors++;
  }
}

if (errors > 0) {
  console.error(`Sitemap & infrastructure check failed with ${errors} error(s).`);
  process.exit(1);
}

console.log(`[PASS] Sitemap, robots.txt, RSS, IndexNow key & Pagefind verified (${urlCount} URLs in sitemap-0.xml).`);
