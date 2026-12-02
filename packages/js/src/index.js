// AI Bots DB: detect and verify AI crawlers, fetchers and agents.
// Works in Node.js, Deno, Bun, browsers and edge runtimes (no Node APIs used).
import BOTS from '../data/bots.js';
import IP_RANGES from '../data/ip-ranges.js';
import { createIPMatcher } from './ip.js';

export { parseIP, parseCIDR, ipInCIDR, createIPMatcher } from './ip.js';
export {
  PURPOSES, DEFAULT_BLOCK, GENERATORS, selectBots,
  robotsTxt, nginx, apache, caddy, cloudflare, haproxy, lighttpd, iis, varnish,
} from './generate.js';

/** All bots in the database. */
export const bots = BOTS;

/** Published IP ranges keyed by bot id. */
export const ipRanges = IP_RANGES;

const byId = new Map(BOTS.map((b) => [b.id, b]));

// Longest pattern first so "Perplexity-User" wins over shorter overlapping patterns.
const uaIndex = BOTS.filter((b) => b.userAgent)
  .map((b) => ({ bot: b, needle: b.userAgent.pattern.toLowerCase() }))
  .sort((a, b) => b.needle.length - a.needle.length);

const ipMatchers = new Map();
function matcherFor(id) {
  if (!ipMatchers.has(id)) {
    const ranges = IP_RANGES[id]?.prefixes;
    ipMatchers.set(id, ranges && ranges.length ? createIPMatcher(ranges) : null);
  }
  return ipMatchers.get(id);
}

/**
 * Look up a bot by id ("gptbot") or exact name ("GPTBot").
 * @param {string} idOrName
 */
export function getBot(idOrName) {
  if (!idOrName) return null;
  const key = String(idOrName).toLowerCase();
  return byId.get(key) ?? BOTS.find((b) => b.name.toLowerCase() === key) ?? null;
}

/**
 * Identify the AI bot behind a User-Agent header.
 * @param {string | null | undefined} userAgent
 */
export function matchUserAgent(userAgent) {
  if (!userAgent) return null;
  const ua = String(userAgent).toLowerCase();
  for (const { bot, needle } of uaIndex) if (ua.includes(needle)) return bot;
  return null;
}

/**
 * true when the User-Agent belongs to a known AI bot.
 * @param {string | null | undefined} userAgent
 */
export function isAIBot(userAgent) {
  return matchUserAgent(userAgent) !== null;
}

/**
 * Check whether an IP address is inside the official ranges of a bot.
 * Returns null when the operator publishes no IP ranges for that bot.
 * @param {string} ip
 * @param {string | object} bot bot id, name or entry
 * @returns {boolean | null}
 */
export function verifyIP(ip, bot) {
  const entry = typeof bot === 'string' ? getBot(bot) : bot;
  if (!entry) return null;
  const match = matcherFor(entry.id);
  return match ? match(ip) : null;
}

/**
 * Find the bots whose published IP ranges contain an address.
 * Several bots can match when an operator publishes one list for all its bots.
 * @param {string} ip
 */
export function findBotsByIP(ip) {
  return Object.keys(IP_RANGES)
    .filter((id) => matcherFor(id)?.(ip))
    .map((id) => byId.get(id))
    .filter(Boolean);
}

/**
 * Identify and verify a request in one call.
 * - verified: true  -> the IP is in the bot's official ranges
 * - verified: false -> the bot publishes ranges and the IP is not in them (likely spoofed)
 * - verified: null  -> cannot be verified by IP (no published ranges, or no IP given)
 * @param {{ userAgent?: string | null, ip?: string | null }} request
 */
export function check({ userAgent, ip } = {}) {
  const bot = matchUserAgent(userAgent);
  const verified = bot && ip ? verifyIP(ip, bot) : null;
  return { bot, isAIBot: bot !== null, verified, spoofed: verified === false };
}

/**
 * Filter bots by purpose, operator name or status.
 * @param {{ purpose?: string | string[], operator?: string, status?: 'active' | 'deprecated' }} [filter]
 */
export function filterBots({ purpose, operator, status } = {}) {
  const purposes = purpose === undefined ? null : [].concat(purpose);
  const op = operator?.toLowerCase();
  return BOTS.filter(
    (b) =>
      (!purposes || purposes.includes(b.purpose)) &&
      (!op || b.operator.name.toLowerCase() === op) &&
      (!status || b.status === status),
  );
}
