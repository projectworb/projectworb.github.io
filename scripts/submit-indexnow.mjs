import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const SITE_ORIGIN = (process.env.INDEXNOW_ORIGIN?.trim() || 'https://projectworb.com').replace(/\/+$/, '');
const parsedOrigin = new URL(SITE_ORIGIN);
const SITE_HOST = parsedOrigin.host;
const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

function resolveIndexNowKey() {
  const envKey = process.env.INDEXNOW_KEY?.trim() || '';
  if (/^[a-zA-Z0-9-]{8,128}$/.test(envKey)) {
    return envKey;
  }

  for (const entry of fs.readdirSync(rootDir)) {
    const match = entry.match(/^([a-zA-Z0-9-]{8,128})\.txt$/);
    if (!match) continue;
    const fullPath = path.join(rootDir, entry);
    if (!fs.statSync(fullPath).isFile()) continue;
    const content = fs.readFileSync(fullPath, 'utf8').trim();
    if (content === match[1]) {
      return content;
    }
  }

  throw new Error(
    'No valid IndexNow key found. Set INDEXNOW_KEY in environment secrets or ensure <key>.txt exists in project root.'
  );
}

function collectSitemapPageUrls() {
  const urls = new Set();
  for (const entry of fs.readdirSync(rootDir)) {
    if (!/^sitemap-[a-z-]+\.xml$/.test(entry)) continue;
    const xml = fs.readFileSync(path.join(rootDir, entry), 'utf8');
    const urlLocMatches = xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g);
    for (const match of urlLocMatches) {
      urls.add(match[1].trim());
    }
  }
  return [...urls];
}

async function main() {
  const isDryRun = process.argv.includes('--dry-run');
  const key = resolveIndexNowKey();
  const keyLocation = `${SITE_ORIGIN}/${key}.txt`;
  const urlList = collectSitemapPageUrls();

  if (urlList.length === 0) {
    throw new Error('No page URLs found in sitemap-*.xml files. Run npm run build first.');
  }

  const payload = {
    host: SITE_HOST,
    key,
    keyLocation,
    urlList,
  };

  if (isDryRun) {
    console.log('IndexNow dry-run payload:', JSON.stringify(payload, null, 2));
    return;
  }

  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify(payload),
  });

  const responseText = await response.text();
  if (!response.ok) {
    console.error(`IndexNow submission failed (HTTP ${response.status}): ${responseText}`);
    process.exitCode = 1;
    return;
  }

  console.log(
    `Submitted ${urlList.length} URL(s) to IndexNow (${response.status} ${response.statusText}) using ${keyLocation}.`
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
