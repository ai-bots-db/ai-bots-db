<img src="https://raw.githubusercontent.com/ai-bots-db/ai-bots-db/main/assets/logo.svg" alt="AI Bots DB logo" width="64" height="64">

# AI Bots DB

Every AI bot on the web, in one open list. Detect and verify AI crawlers (GPTBot, ClaudeBot, PerplexityBot…) by user-agent and official IP ranges.

The JavaScript package for [AI Bots DB](https://aibotsdb.com) ([GitHub](https://github.com/ai-bots-db/ai-bots-db)), the open database of AI crawlers, fetchers and agents. Zero dependencies. Works in Node.js 18+, Deno, Bun, browsers and edge runtimes.

```sh
npm install ai-bots-db
```

## Usage

```js
import { check, isAIBot, matchUserAgent, verifyIP, findBotsByIP, filterBots, bots } from 'ai-bots-db';

isAIBot('Mozilla/5.0 ... GPTBot/1.4 ...');                 // true

matchUserAgent('Mozilla/5.0 ... ClaudeBot/1.0 ...');
// { id: 'claudebot', name: 'ClaudeBot', operator: { name: 'Anthropic', ... }, purpose: 'training', ... }

verifyIP('20.171.207.1', 'gptbot');   // true | false | null (null = operator publishes no IP list)

check({ userAgent, ip });
// { bot, isAIBot, verified, spoofed }

findBotsByIP('216.73.216.10');        // bots whose official ranges contain the IP
filterBots({ purpose: 'training' });  // every training crawler
```

### Block training bots but allow AI search

**Express**

```js
import { check } from 'ai-bots-db';

app.use((req, res, next) => {
  const { bot, spoofed } = check({ userAgent: req.get('user-agent'), ip: req.ip });
  if (spoofed || bot?.purpose === 'training' || bot?.purpose === 'data-provider') {
    return res.status(403).send('AI training bots are not allowed.');
  }
  next();
});
```

**Next.js middleware**

```js
// middleware.js
import { NextResponse } from 'next/server';
import { matchUserAgent } from 'ai-bots-db';

export function middleware(request) {
  const bot = matchUserAgent(request.headers.get('user-agent'));
  if (bot?.purpose === 'training') return new NextResponse('Forbidden', { status: 403 });
  return NextResponse.next();
}
```

**Cloudflare Workers**

```js
import { check } from 'ai-bots-db';

export default {
  async fetch(request) {
    const { bot, spoofed } = check({
      userAgent: request.headers.get('user-agent'),
      ip: request.headers.get('cf-connecting-ip'),
    });
    if (spoofed || bot?.purpose === 'training') return new Response('Forbidden', { status: 403 });
    return fetch(request);
  },
};
```

## API

| Function | Returns |
|---|---|
| `bots` | Array of every bot entry |
| `ipRanges` | `{ [botId]: { source, updatedAt, prefixes } }` |
| `getBot(idOrName)` | Bot or `null` |
| `matchUserAgent(ua)` | Bot or `null` (longest matching pattern wins) |
| `isAIBot(ua)` | `boolean` |
| `verifyIP(ip, bot)` | `true` / `false` / `null` when no ranges are published |
| `findBotsByIP(ip)` | Bots whose official ranges contain the IP |
| `check({ userAgent, ip })` | `{ bot, isAIBot, verified, spoofed }` |
| `filterBots({ purpose, operator, status })` | Filtered bots |
| `robotsTxt(bots, purposes)`, `nginx`, `apache`, `caddy`, `cloudflare`, `haproxy`, `lighttpd`, `iis`, `varnish` | Config text |
| `parseIP`, `parseCIDR`, `ipInCIDR`, `createIPMatcher` | IP helpers |

Purposes: `training`, `search`, `user-fetch`, `agent`, `data-provider`, `unknown`. Generators accept `'all'` too.

Raw data is also exported: `import bots from 'ai-bots-db/bots.json' with { type: 'json' }`.

## CLI

```sh
npx ai-bots-db robots                  # robots.txt blocking training + data-provider bots
npx ai-bots-db nginx --block all       # nginx map for every AI bot
npx ai-bots-db apache | caddy | cloudflare | haproxy | lighttpd | iis | varnish
npx ai-bots-db check "<user-agent>" [ip]
npx ai-bots-db list --purpose search
```

## Data updates

The data ships inside the package and is refreshed with each release. For the very latest data, fetch
`https://raw.githubusercontent.com/ai-bots-db/ai-bots-db/main/dist/bots.json` (IP ranges are synced daily).

User-agents can be faked. Use `check()` / `verifyIP()` when trust matters.

## License

Code: MIT. Data: CC0 1.0. See the [main repository](https://github.com/ai-bots-db/ai-bots-db).
