/**
 * @file scripts/indexnow-ping.mjs
 * @description Pings Bing, Yandex, Seznam, and Naver via the IndexNow protocol using all canonical URLs from public/sitemap.xml.
 * Usage: npm run indexnow
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const HOST = 'playgeoride.com';
const KEY = 'georide-indexnow-key';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

function loadUrlsFromSitemap() {
    const sitemapPath = resolve(import.meta.dirname, '..', 'public', 'sitemap.xml');
    const xml = readFileSync(sitemapPath, 'utf-8');
    const urls = Array.from(xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g), (m) => m[1].trim());
    if (!urls.length) {
        throw new Error('No <loc> entries found in public/sitemap.xml');
    }
    return urls;
}

async function pingIndexNow() {
    const urlList = loadUrlsFromSitemap();
    const payload = {
        host: HOST,
        key: KEY,
        keyLocation: KEY_LOCATION,
        urlList
    };

    try {
        const res = await fetch('https://api.indexnow.org/indexnow', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify(payload)
        });
        console.log(`[IndexNow] Status: ${res.status} (${res.statusText})`);
        console.log(`[IndexNow] Submitted ${urlList.length} URLs for ${HOST}`);
        for (const url of urlList) {
            console.log(`  - ${url}`);
        }
    } catch (err) {
        console.error('[IndexNow] Error submitting URLs:', err.message);
        process.exitCode = 1;
    }
}

pingIndexNow();
