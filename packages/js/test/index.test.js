import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  bots, ipRanges, getBot, matchUserAgent, isAIBot, verifyIP, findBotsByIP, check, filterBots,
  parseIP, parseCIDR, ipInCIDR, robotsTxt, nginx, apache, caddy, cloudflare, haproxy, lighttpd, iis, varnish,
} from '../src/index.js';

const firstIP = (cidr) => cidr.split('/')[0];

test('database is loaded and well-formed', () => {
  assert.ok(bots.length >= 40);
  assert.equal(new Set(bots.map((b) => b.id)).size, bots.length);
});

test('every example user-agent resolves to its own bot', () => {
  for (const bot of bots) {
    for (const ua of bot.userAgent?.examples ?? []) {
      assert.equal(matchUserAgent(ua)?.id, bot.id, `example of ${bot.id} matched ${matchUserAgent(ua)?.id}`);
    }
  }
});

test('every pattern resolves to its own bot (no shadowing)', () => {
  for (const bot of bots.filter((b) => b.userAgent)) {
    const ua = `Mozilla/5.0 (compatible; ${bot.userAgent.pattern}/1.0; +https://example.com)`;
    assert.equal(matchUserAgent(ua)?.id, bot.id);
  }
});

test('matching is case-insensitive and ignores browsers', () => {
  assert.equal(matchUserAgent('mozilla/5.0 gptbot/1.4')?.id, 'gptbot');
  assert.equal(isAIBot('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36'), false);
  assert.equal(isAIBot(''), false);
  assert.equal(isAIBot(undefined), false);
});

test('getBot works by id and by name', () => {
  assert.equal(getBot('claudebot')?.name, 'ClaudeBot');
  assert.equal(getBot('ClaudeBot')?.id, 'claudebot');
  assert.equal(getBot('nope'), null);
});

test('verifyIP uses official ranges', () => {
  const range = ipRanges.gptbot.prefixes.find((p) => !p.includes(':'));
  assert.equal(verifyIP(firstIP(range), 'gptbot'), true);
  assert.equal(verifyIP('192.0.2.1', 'gptbot'), false);
  assert.equal(verifyIP('192.0.2.1', 'bytespider'), null, 'no published ranges -> null');
});

test('check() flags spoofed bots', () => {
  const ua = getBot('gptbot').userAgent.examples[0];
  const real = firstIP(ipRanges.gptbot.prefixes.find((p) => !p.includes(':')));
  assert.deepEqual(
    { ...check({ userAgent: ua, ip: real }), bot: undefined },
    { bot: undefined, isAIBot: true, verified: true, spoofed: false },
  );
  const fake = check({ userAgent: ua, ip: '198.51.100.7' });
  assert.equal(fake.spoofed, true);
  assert.equal(check({ userAgent: 'curl/8.0' }).isAIBot, false);
});

test('findBotsByIP returns every bot owning an address', () => {
  const ip = firstIP(ipRanges.claudebot.prefixes.find((p) => !p.includes(':')));
  const ids = findBotsByIP(ip).map((b) => b.id);
  assert.ok(ids.includes('claudebot') && ids.includes('claude-user'), ids.join(','));
  assert.deepEqual(findBotsByIP('192.0.2.1'), []);
});

test('filterBots', () => {
  const training = filterBots({ purpose: 'training' });
  assert.ok(training.length > 5);
  assert.ok(training.every((b) => b.purpose === 'training'));
  assert.ok(filterBots({ operator: 'openai' }).every((b) => b.operator.name === 'OpenAI'));
});

test('IP parsing handles IPv4, IPv6 and mapped addresses', () => {
  assert.equal(parseIP('1.2.3.4')?.version, 4);
  assert.equal(parseIP('::ffff:1.2.3.4')?.version, 4);
  assert.equal(parseIP('2001:db8::1')?.version, 6);
  assert.equal(parseIP('[2001:db8::1]')?.version, 6);
  assert.equal(parseIP('::')?.value, 0n);
  for (const bad of ['1.2.3', '1.2.3.256', '1::2::3', 'abc', '', '1.2.3.4.5', '12345::']) {
    assert.equal(parseIP(bad), null, bad);
  }
  assert.equal(parseCIDR('10.0.0.0/33'), null);
  assert.equal(ipInCIDR('10.1.2.3', '10.0.0.0/8'), true);
  assert.equal(ipInCIDR('11.0.0.1', '10.0.0.0/8'), false);
  assert.equal(ipInCIDR('2001:db8::abcd', '2001:db8::/32'), true);
  assert.equal(ipInCIDR('2001:db9::1', '2001:db8::/32'), false);
  assert.equal(ipInCIDR('::ffff:10.0.0.1', '10.0.0.0/8'), true);
  assert.equal(ipInCIDR('1.2.3.4', '0.0.0.0/0'), true);
  assert.equal(ipInCIDR('1.2.3.4', '1.2.3.4'), true);
});

test('generators include the right bots', () => {
  const r = robotsTxt(bots);
  assert.match(r, /User-agent: GPTBot/);
  assert.doesNotMatch(r, /User-agent: OAI-SearchBot/, 'search bots are allowed by default');
  assert.match(robotsTxt(bots, ['all']), /User-agent: OAI-SearchBot/);
  assert.match(nginx(bots), /"~\*GPTBot" 1;/);
  assert.match(apache(bots), /RewriteCond %\{HTTP_USER_AGENT\} \(.*GPTBot.*\) \[NC\]/);
  assert.match(caddy(bots), /header_regexp User-Agent "\(\?i\)\(.*GPTBot/);
  assert.match(cloudflare(bots), /lower\(http\.user_agent\) contains "gptbot"/);
  assert.match(haproxy(bots), /acl ai_bot hdr_sub\(user-agent\) -i GPTBot/);
  assert.match(haproxy(bots), /http-request deny deny_status 403 if ai_bot/);
  assert.match(lighttpd(bots), /\$HTTP\["useragent"\] =~ "\(\?i\)\(.*GPTBot/);
  assert.match(iis(bots), /<add input="\{HTTP_USER_AGENT\}" pattern="\(.*GPTBot/);
  assert.match(varnish(bots), /req\.http\.User-Agent ~ "\(\?i\)\(.*GPTBot/);
});

test('cloudflare output respects the 4096-character expression limit', () => {
  const out = cloudflare(bots, ['all']);
  const expressions = out.split('\n').filter((l) => l.startsWith('('));
  assert.ok(expressions.length >= 1);
  for (const e of expressions) assert.ok(e.length <= 4096, `expression is ${e.length} chars`);
  const total = expressions.join(' ').match(/contains "/g).length;
  assert.equal(total, new Set(bots.filter((b) => b.userAgent).map((b) => b.userAgent.pattern)).size);
});

test('iis output is well-formed XML-safe text', () => {
  const out = iis(bots, ['all']);
  assert.ok(out.startsWith('<?xml'));
  assert.doesNotMatch(out.replace(/&(amp|lt|gt|quot);/g, ''), /&/);
});

test('generated regexes compile and match every pattern', () => {
  // Extract the "(a|b|c)" group from the line holding the alternation, honoring escaped parens.
  const extract = (out) => {
    const line = out.split('\n').find((l) => l.includes('|'));
    const i = line.indexOf('(?i)');
    const start = line.indexOf('(', i === -1 ? line.indexOf(' (') : i + 4);
    let depth = 0;
    for (let j = start; j < line.length; j++) {
      if (line[j] === '\\') { j++; continue; }
      if (line[j] === '(') depth++;
      if (line[j] === ')' && --depth === 0) return line.slice(start, j + 1);
    }
    return null;
  };
  for (const gen of [apache, caddy, lighttpd, varnish]) {
    const group = extract(gen(bots, ['all']));
    assert.ok(group, `${gen.name}: alternation not found`);
    const re = new RegExp(group, 'i');
    for (const b of bots.filter((x) => x.userAgent)) assert.match(`x ${b.userAgent.pattern} y`, re, `${gen.name}: ${b.name}`);
  }
});
