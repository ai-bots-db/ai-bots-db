// Downloads the official IP range lists for every bot that publishes one
// and stores them in data/ip-ranges/<bot-id>.json. Files change only when the ranges change.
// Usage: node scripts/fetch-ip-ranges.mjs [--strict]   (--strict exits 1 if any source fails)
import { join } from 'node:path';
import { IP_DIR, formatJSON, loadBots, loadIPRanges, writeIfChanged } from './lib.mjs';
import { parseCIDR } from '../packages/js/src/ip.js';

const strict = process.argv.includes('--strict');
const bots = loadBots().filter((b) => b.verification.ipRangesUrl);
const existing = loadIPRanges();
const today = new Date().toISOString().slice(0, 10);

/** Extract CIDR strings from the common {prefixes:[{ipv4Prefix|ipv6Prefix}]} format and close variants. */
function extractPrefixes(json) {
  const list = Array.isArray(json) ? json : json.prefixes ?? json.ranges ?? json.ips ?? [];
  const out = [];
  for (const item of list) {
    const cidr = typeof item === 'string' ? item : item.ipv4Prefix ?? item.ipv6Prefix ?? item.prefix ?? item.cidr ?? item.ip;
    if (cidr && parseCIDR(cidr)) out.push(cidr.includes('/') ? cidr : `${cidr}${cidr.includes(':') ? '/128' : '/32'}`);
  }
  return [...new Set(out)].sort((a, b) => {
    const pa = parseCIDR(a);
    const pb = parseCIDR(b);
    return pa.version - pb.version || (pa.network < pb.network ? -1 : pa.network > pb.network ? 1 : 0) || a.localeCompare(b);
  });
}

const cache = new Map();
async function fetchSource(url) {
  if (!cache.has(url)) {
    cache.set(
      url,
      (async () => {
        const res = await fetch(url, {
          headers: { 'user-agent': 'ai-bots-db/ip-range-sync (+https://github.com/ai-bots-db/ai-bots-db)', accept: 'application/json' },
          signal: AbortSignal.timeout(30_000),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const prefixes = extractPrefixes(await res.json());
        if (!prefixes.length) throw new Error('no valid prefixes found');
        return prefixes;
      })(),
    );
  }
  return cache.get(url);
}

let failed = 0;
let updated = 0;
for (const bot of bots) {
  const url = bot.verification.ipRangesUrl;
  try {
    const prefixes = await fetchSource(url);
    const prev = existing[bot.id];
    const same = prev && prev.source === url && JSON.stringify(prev.prefixes) === JSON.stringify(prefixes);
    const record = same ? prev : { source: url, updatedAt: today, prefixes };
    if (writeIfChanged(join(IP_DIR, `${bot.id}.json`), formatJSON(record))) {
      updated++;
      console.log(`↻ ${bot.id}: ${prefixes.length} prefixes`);
    } else {
      console.log(`= ${bot.id}: unchanged (${prefixes.length} prefixes)`);
    }
  } catch (e) {
    failed++;
    console.warn(`✖ ${bot.id}: ${url} failed (${e.message}); keeping previous data`);
  }
}

console.log(`\n${bots.length} sources checked, ${updated} updated, ${failed} failed`);
if (strict && failed) process.exit(1);
