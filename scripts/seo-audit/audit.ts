import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
if (!fs.existsSync(distDir)) {
  console.error('[FAIL] dist/ not found. Run npm run build first.');
  process.exit(1);
}

function walkHtml(dir: string, acc: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind' || entry.name === '_astro') continue;
      walkHtml(full, acc);
    } else if (entry.name.endsWith('.html')) {
      acc.push(full);
    }
  }
  return acc;
}

const files = walkHtml(distDir);
const titles = new Map<string, string>();
let errors = 0;

for (const file of files) {
  const rel = path.relative(distDir, file).replace(/\\/g, '/');
  if (rel === '404.html') continue;
  const html = fs.readFileSync(file, 'utf-8');

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';
  if (!title) {
    console.error(`[FAIL] Missing <title> in ${rel}`);
    errors++;
  } else if (titles.has(title)) {
    console.error(`[FAIL] Duplicate <title> "${title}" in ${rel} and ${titles.get(title)}`);
    errors++;
  } else {
    titles.set(title, rel);
  }

  if (!/<meta\s+name="description"\s+content="[^"]+"/i.test(html)) {
    console.error(`[FAIL] Missing meta description in ${rel}`);
    errors++;
  }

  const h1Count = (html.match(/<h1[\s>]/gi) || []).length;
  if (h1Count !== 1) {
    console.error(`[FAIL] Expected exactly 1 <h1> in ${rel}, found ${h1Count}`);
    errors++;
  }

  if (!/<link\s+rel="canonical"\s+href="https:\/\/jiedianmap\.top\/[^"]*"/i.test(html)) {
    console.error(`[FAIL] Missing or non-production canonical in ${rel}`);
    errors++;
  }

  if (!/<script\s+type="application\/ld\+json"/i.test(html)) {
    console.error(`[FAIL] Missing JSON-LD structured data in ${rel}`);
    errors++;
  }

  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  for (const img of imgs) {
    if (!/\balt="[^"]*"/i.test(img)) {
      console.error(`[FAIL] Image missing alt attribute in ${rel}: ${img}`);
      errors++;
    }
  }
}

if (errors > 0) {
  console.error(`SEO audit failed with ${errors} error(s) across ${files.length} pages.`);
  process.exit(1);
}

console.log(`[PASS] SEO audit succeeded across ${files.length} built HTML pages (unique titles, descriptions, single H1, canonical, JSON-LD, img alt).`);
