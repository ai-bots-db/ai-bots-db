<div align="center">

# AI Bots DB

**The open database of AI bots: who they are, where they come from, and what they want.**

Every AI crawler, fetcher and agent in one community-maintained JSON file, with user-agents, official IP ranges, purpose, and the company behind each.

[![CI](https://github.com/ai-bots-db/ai-bots-db/actions/workflows/ci.yml/badge.svg)](https://github.com/ai-bots-db/ai-bots-db/actions/workflows/ci.yml)
[![IP ranges sync](https://github.com/ai-bots-db/ai-bots-db/actions/workflows/update-ip-ranges.yml/badge.svg)](https://github.com/ai-bots-db/ai-bots-db/actions/workflows/update-ip-ranges.yml)
[![npm](https://img.shields.io/npm/v/ai-bots-db.svg)](https://www.npmjs.com/package/ai-bots-db)
[![Data: CC0](https://img.shields.io/badge/data-CC0--1.0-blue.svg)](LICENSE-DATA)
[![Code: MIT](https://img.shields.io/badge/code-MIT-green.svg)](LICENSE)

[Browse the bots](https://ai-bots-db.github.io/ai-bots-db/) · [Download the data](#get-the-data) · [Block AI bots](#block-ai-bots-in-60-seconds) · [Contribute](CONTRIBUTING.md)

</div>

---

## Why AI Bots DB?

AI companies run dozens of bots. Some train models, some power AI search, some fetch pages live for a user, and some resell your content. Site owners need to tell them apart, and user-agents are easy to fake.

AI Bots DB gives you:

- **<!-- COUNT -->44<!-- /COUNT --> AI bots**, each with its operator, purpose, user-agent pattern and robots.txt token.
- **Clear purpose labels**, so you can block training while still appearing in AI search.
- **Official IP ranges**, synced daily from each operator, so you can catch spoofed bots.
- **Sources for every entry**, preferably the operator's own documentation.
- **Ready-made configs** for robots.txt, nginx, Apache, Caddy and Cloudflare.
- **Any language.** Plain JSON and CSV over a CDN, plus packages for JavaScript and Python.

## Get the data

The data is the product. Use it from any language or tool, no package required.

| File | What it contains |
|---|---|
| [`dist/bots.json`](dist/bots.json) | Every bot with full metadata ([schema](schema/bot.schema.json)) |
| [`dist/bots.csv`](dist/bots.csv) | The same data as a spreadsheet |
| [`dist/ip-ranges.json`](dist/ip-ranges.json) | Official IP ranges keyed by bot id |
| [`dist/ip-ranges.csv`](dist/ip-ranges.csv) | One `cidr,bot_id,operator` row per range, for firewalls |
| [`dist/user-agents.txt`](dist/user-agents.txt) | One user-agent pattern per line |
| [`dist/robots/`](dist/robots) | robots.txt rules |
| [`dist/nginx/`](dist/nginx) · [`apache/`](dist/apache) · [`caddy/`](dist/caddy) · [`cloudflare/`](dist/cloudflare) | Server configs |

**CDN (always the latest release):**

```
https://cdn.jsdelivr.net/npm/ai-bots-db/data/bots.json
https://cdn.jsdelivr.net/npm/ai-bots-db/data/ip-ranges.json
```

**Raw from GitHub (latest commit):**

```
https://raw.githubusercontent.com/ai-bots-db/ai-bots-db/main/dist/bots.json
```

```sh
curl -s https://raw.githubusercontent.com/ai-bots-db/ai-bots-db/main/dist/bots.json \
  | jq -r '.bots[] | select(.purpose == "training") | .name'
```

Each entry looks like this:

```json
{
  "id": "gptbot",
  "name": "GPTBot",
  "operator": { "name": "OpenAI", "url": "https://openai.com" },
  "purpose": "training",
  "description": "Crawls public web content that may be used to train OpenAI generative AI foundation models.",
  "userAgent": { "pattern": "GPTBot", "examples": ["Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.4; +https://openai.com/gptbot"] },
  "robotsTxt": { "token": "GPTBot", "respects": "yes" },
  "verification": { "ipRangesUrl": "https://openai.com/gptbot.json", "reverseDns": [], "webBotAuth": false },
  "docsUrl": "https://platform.openai.com/docs/bots",
  "sources": ["https://platform.openai.com/docs/bots"],
  "status": "active",
  "notes": null,
  "addedAt": "2026-12-02",
  "lastVerifiedAt": "2026-12-02"
}
```

### Purposes

| Purpose | Meaning | Typical choice |
|---|---|---|
| `training` | Collects content to train AI models | Block if you don't want to be training data |
| `data-provider` | Crawls and resells data, including for AI training | Block with training |
| `search` | Indexes content for AI search and answers, with links back | Allow if you want AI search traffic |
| `user-fetch` | Fetches a page live because a user asked | Usually allow |
| `agent` | Browses and takes actions for a user | Depends on your site |
| `unknown` | Undocumented | Your call |

## Block AI bots in 60 seconds

**robots.txt** (polite bots): copy [`dist/robots/block-training.txt`](dist/robots/block-training.txt) into your `robots.txt`, or generate it:

```sh
npx ai-bots-db robots > robots-ai.txt               # training + data-provider bots
npx ai-bots-db robots --block all > robots-ai.txt   # every AI bot
```

**Server level** (also stops bots that ignore robots.txt):

```sh
npx ai-bots-db nginx        # nginx map block
npx ai-bots-db apache       # .htaccess rules
npx ai-bots-db caddy        # Caddyfile matcher
npx ai-bots-db cloudflare   # WAF custom rule expression
```

Or use the prebuilt files in [`dist/`](dist).

## JavaScript / TypeScript

```sh
npm install ai-bots-db
```

```js
import { check, isAIBot, matchUserAgent, verifyIP } from 'ai-bots-db';

isAIBot(req.headers['user-agent']);           // true

const result = check({ userAgent: req.headers['user-agent'], ip: req.ip });
// {
//   bot: { id: 'gptbot', name: 'GPTBot', purpose: 'training', ... },
//   isAIBot: true,
//   verified: false,   // IP is not in OpenAI's published ranges
//   spoofed: true      // so this "GPTBot" is an impostor
// }

if (result.bot?.purpose === 'training' || result.spoofed) {
  return new Response('Forbidden', { status: 403 });
}
```

It has zero dependencies and works in Node.js 18+, Deno, Bun, browsers and edge runtimes (Cloudflare Workers, Vercel Edge, Next.js middleware). See the [package README](packages/js/README.md) for the full API.

## Python

```sh
pip install ai-bots-db   # coming soon; until then install from packages/python
```

```python
from ai_bots_db import check

result = check(user_agent=request.headers.get("User-Agent"), ip=request.remote_addr)
if result.bot and result.bot["purpose"] == "training":
    abort(403)
```

## Other languages

Load [`dist/bots.json`](dist/bots.json) and do a case-insensitive substring match of each `userAgent.pattern` against the User-Agent header, longest pattern first. Verify by checking the client IP against [`dist/ip-ranges.json`](dist/ip-ranges.json). Examples for Go, PHP and more are in [docs/USAGE.md](docs/USAGE.md).

## The bots

<!-- BOTS:START -->
<!-- Generated by scripts/build.mjs. Do not edit by hand. -->
| Bot | Operator | Purpose | robots.txt | IP list |
|---|---|---|:-:|:-:|
| [AI2Bot](https://allenai.org/crawler) | Allen Institute for AI (Ai2) | training | ✅ | – |
| [Amazonbot](https://developer.amazon.com/amazonbot) | Amazon | training | ✅ | – |
| anthropic-ai *(deprecated)* | Anthropic | training | ❔ | – |
| [Applebot-Extended](https://support.apple.com/en-us/119829) | Apple | training | ✅ | – |
| [Applebot](https://support.apple.com/en-us/119829) | Apple | search | ✅ | ✅ |
| Bytespider | ByteDance | training | ❌ | – |
| [CCBot](https://commoncrawl.org/ccbot) | Common Crawl Foundation | data-provider | ✅ | ✅ |
| [ChatGPT Agent](https://platform.openai.com/docs/bots) | OpenAI | agent | – | – |
| [ChatGPT-User](https://platform.openai.com/docs/bots) | OpenAI | user-fetch | ❔ | ✅ |
| [Claude-SearchBot](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) | Anthropic | search | ✅ | ✅ |
| [Claude-User](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) | Anthropic | user-fetch | ✅ | ✅ |
| Claude-Web *(deprecated)* | Anthropic | user-fetch | ❔ | – |
| [ClaudeBot](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) | Anthropic | training | ✅ | ✅ |
| cohere-ai | Cohere | user-fetch | ❔ | – |
| cohere-training-data-crawler | Cohere | training | ❔ | – |
| DeepSeekBot | DeepSeek | training | ❔ | – |
| Diffbot | Diffbot | data-provider | ❔ | – |
| DoubaoBot | ByteDance | search | ❔ | – |
| [DuckAssistBot](https://duckduckgo.com/duckduckgo-help-pages/results/duckassistbot/) | DuckDuckGo | search | ✅ | ✅ |
| FirecrawlAgent | Firecrawl | data-provider | ✅ | – |
| [Google-Agent](https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers) | Google | agent | ❔ | ✅ |
| [Google-CloudVertexBot](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) | Google | search | ✅ | ✅ |
| [Google-Extended](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) | Google | training | ✅ | – |
| [GPTBot](https://platform.openai.com/docs/bots) | OpenAI | training | ✅ | ✅ |
| ImagesiftBot | ImageSift | data-provider | ✅ | – |
| [Kimi-SearchBot](https://www.kimi.ai/policies/kimi-crawlers) | Moonshot AI | search | ✅ | – |
| Kimi-User | Moonshot AI | user-fetch | ❔ | – |
| [KimiBot](https://www.kimi.ai/policies/kimi-crawlers) | Moonshot AI | training | ✅ | – |
| [Meta-ExternalAgent](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/) | Meta | training | ✅ | – |
| [Meta-ExternalFetcher](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/) | Meta | user-fetch | ❌ | – |
| [Meta-WebIndexer](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/) | Meta | search | ✅ | – |
| [MistralAI-Index](https://docs.mistral.ai/robots) | Mistral AI | search | ✅ | ✅ |
| [MistralAI-Training](https://docs.mistral.ai/robots) | Mistral AI | training | ✅ | – |
| [MistralAI-User](https://docs.mistral.ai/robots) | Mistral AI | user-fetch | ✅ | ✅ |
| [OAI-SearchBot](https://platform.openai.com/docs/bots) | OpenAI | search | ✅ | ✅ |
| omgili | Webz.io | data-provider | ✅ | – |
| PanguBot | Huawei | training | ❔ | – |
| [Perplexity-User](https://docs.perplexity.ai/guides/bots) | Perplexity | user-fetch | ❌ | ✅ |
| [PerplexityBot](https://docs.perplexity.ai/guides/bots) | Perplexity | search | ✅ | ✅ |
| PetalBot | Huawei | search | ✅ | – |
| TikTokSpider | ByteDance | training | ❔ | – |
| Timpibot | Timpi | data-provider | ❔ | – |
| Webzio-Extended | Webz.io | training | ❔ | – |
| [YouBot](https://about.you.com/youbot/) | You.com | search | ✅ | – |
<!-- BOTS:END -->

robots.txt column: ✅ respects it · ❌ does not · ❔ unknown · – not applicable. Full details are in [`dist/bots.json`](dist/bots.json) and on the [website](https://ai-bots-db.github.io/ai-bots-db/).

## How the data stays accurate

1. **Every entry needs a source.** Official operator documentation is preferred; well-known community references are accepted and marked.
2. **CI validates every change** against the [JSON Schema](schema/bot.schema.json), and checks for duplicates, formatting and user-agent examples.
3. **IP ranges sync daily** from the operators' official lists by a [GitHub Action](.github/workflows/update-ip-ranges.yml).
4. **Generated files are checked.** `dist/` is rebuilt from `bots/` and CI fails if it's out of date.

## Contributing

Found a new AI bot, or a change in an existing one? Contributions are very welcome:

- **Quickest:** [open a "New bot" issue](https://github.com/ai-bots-db/ai-bots-db/issues/new?template=new-bot.yml) with a source link.
- **Pull request:** add one file to [`bots/`](bots), then run `npm run validate && npm run build`.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the full guide.

## License

- **Data** (`bots/`, `data/`, `dist/`): [CC0 1.0](LICENSE-DATA). Use it for anything, no attribution required (though it's appreciated).
- **Code**: [MIT](LICENSE).

AI Bots DB is a community project and is not affiliated with any of the companies listed. Trademarks belong to their owners.
