import fs from 'node:fs';
import path from 'node:path';

const HOST = 'jiedianmap.top';
const KEY = process.env.INDEXNOW_KEY || 'jdm2026a9f4c8e1b7d3056f2a8c4e91b';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const DRY_RUN = process.argv.includes('--dry-run');

function loadUrlsFromSitemap(): string[] {
  const sitemapPath = path.resolve(process.cwd(), 'dist/sitemap-0.xml');
  if (!fs.existsSync(sitemapPath)) {
    throw new Error('dist/sitemap-0.xml not found. Run npm run build first.');
  }
  const xml = fs.readFileSync(sitemapPath, 'utf-8');
  const urls: string[] = [];
  const regex = /<loc>(https:\/\/[^<]+)<\/loc>/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(xml)) !== null) {
    urls.push(m[1]);
  }
  return urls;
}

async function main() {
  const customUrls = process.argv.slice(2).filter((a) => a.startsWith('https://'));
  const urlList = customUrls.length > 0 ? customUrls : loadUrlsFromSitemap();

  const payload = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  if (DRY_RUN) {
    console.log(`[DRY-RUN] IndexNow payload ready for ${urlList.length} canonical URLs.`);
    console.log(`Endpoint: https://api.indexnow.org/indexnow`);
    console.log(`KeyLocation: ${KEY_LOCATION}`);
    console.log('Sample URLs:', urlList.slice(0, 5));
    return;
  }

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(payload),
  });

  const text = await res.text();
  console.log(
    `[IndexNow] HTTP ${res.status} (${res.statusText}) for ${urlList.length} URLs. Note: HTTP 200/202 indicates submission accepted for crawl coordination, NOT guaranteed indexing or ranking.`
  );
  if (text) console.log('Response:', text);

  const logDir = path.resolve(process.cwd(), 'scripts/indexnow');
  fs.writeFileSync(
    path.join(logDir, 'last-submission.json'),
    JSON.stringify(
      {
        timestamp: new Date().toISOString(),
        status: res.status,
        submittedCount: urlList.length,
        keyLocation: KEY_LOCATION,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error('[IndexNow Error]', err);
  process.exit(1);
});
