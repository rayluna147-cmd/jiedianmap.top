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
let checkedLinks = 0;
let errors = 0;

for (const file of files) {
  const rel = path.relative(distDir, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf-8');
  const hrefRegex = /<a\b[^>]*\bhref="([^"]+)"/gi;
  let match: RegExpExecArray | null;

  while ((match = hrefRegex.exec(html)) !== null) {
    const href = match[1];
    if (
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('#') ||
      href.startsWith('javascript:')
    ) {
      continue;
    }

    checkedLinks++;
    const clean = href.split('#')[0].split('?')[0];
    if (!clean.startsWith('/')) continue;

    const stripped = clean.replace(/^\//, '');
    const candidateExact = path.join(distDir, stripped);
    const candidateIndex = path.join(distDir, stripped, 'index.html');

    if (!fs.existsSync(candidateExact) && !fs.existsSync(candidateIndex)) {
      console.error(`[FAIL] Broken internal link in ${rel}: href="${href}"`);
      errors++;
    }
  }
}

if (errors > 0) {
  console.error(`Link audit failed with ${errors} broken link(s) out of ${checkedLinks} checked.`);
  process.exit(1);
}

console.log(`[PASS] Internal link audit succeeded: ${checkedLinks} links checked across ${files.length} pages, 0 broken links.`);
