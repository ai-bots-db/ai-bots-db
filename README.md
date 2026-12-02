<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
  <img src="assets/logo.svg" alt="AI Bots DB logo" width="96" height="96">
</picture>

# AI Bots DB

### Open database of AI crawlers & bots

Free, open database of AI crawlers and bots like GPTBot, ClaudeBot and PerplexityBot.<br>
See who runs each one, how to block it, and catch fake bots.

[![CI](https://github.com/ai-bots-db/ai-bots-db/actions/workflows/ci.yml/badge.svg)](https://github.com/ai-bots-db/ai-bots-db/actions/workflows/ci.yml)
[![IP ranges sync](https://github.com/ai-bots-db/ai-bots-db/actions/workflows/update-ip-ranges.yml/badge.svg)](https://github.com/ai-bots-db/ai-bots-db/actions/workflows/update-ip-ranges.yml)
[![npm](https://img.shields.io/npm/v/ai-bots-db.svg)](https://www.npmjs.com/package/ai-bots-db)
[![Data: CC0](https://img.shields.io/badge/data-CC0--1.0-blue.svg)](LICENSE-DATA)
[![Code: MIT](https://img.shields.io/badge/code-MIT-green.svg)](LICENSE)

**<!-- COUNT -->175<!-- /COUNT --> bots** · **<!-- OPERATORS -->95<!-- /OPERATORS --> companies** · **9 server configs** · **4 languages** · **updated daily**

🌐 [aibotsdb.com](https://aibotsdb.com) · [Browse the bots](#the-bots) · [Download](#-download) · [Block AI bots](#block-ai-bots-in-60-seconds) · [Contribute](#-join-the-bot-hunters) · [Sponsor](#-sponsors)

⭐ **Star this repo** to follow new AI bots &nbsp;·&nbsp; 🕵️ **[Spotted a new bot?](https://github.com/ai-bots-db/ai-bots-db/issues/new?template=new-bot.yml)** &nbsp;·&nbsp; 💖 **[Sponsor the project](#-sponsors)**

</div>

---

## What is AI Bots DB?

AI Bots DB is a free, open database of AI crawlers and bots, the automated visitors that AI companies send to websites. For every bot it records who runs it, what it does with your content, how to recognize it by its user-agent, which official IP addresses it uses, and how to block or allow it. The data is public domain, updated every day, and available as a [website](https://aibotsdb.com), downloadable files, a free API and packages for JavaScript, Python, Go and PHP.

## Why AI Bots DB?

AI companies run dozens of bots. Some train models, some power AI search, some fetch pages live for a user, and some resell your content. Site owners need to tell them apart, and user-agents are easy to fake.

AI Bots DB gives you:

- **<!-- COUNT -->175<!-- /COUNT --> AI bots**, each with its operator, purpose, user-agent pattern and robots.txt token.
- **Clear purpose labels**, so you can block training while still appearing in AI search.
- **Official IP ranges**, synced daily from each operator, so you can catch spoofed bots.
- **Sources for every entry**, preferably the operator's own documentation.
- **Ready-made configs** for robots.txt, nginx, Apache, Caddy, Cloudflare, HAProxy, lighttpd, IIS and Varnish.
- **Any language.** Plain JSON and CSV over a CDN, plus packages for JavaScript, Python, Go and PHP.

| Use it with | How |
|---|---|
| Any language or tool | [`dist/bots.json`](dist/bots.json), [`dist/bots.csv`](dist/bots.csv), [`dist/ip-ranges.json`](dist/ip-ranges.json) |
| JavaScript / TypeScript | `npm install ai-bots-db` |
| Python | `pip install ai-bots-db` |
| Go | `go get github.com/ai-bots-db/ai-bots-db/packages/go` |
| PHP | `composer require ai-bots-db/ai-bots-db` |
| Web servers and CDNs | [Prebuilt configs](#block-ai-bots-in-60-seconds) for 9 platforms |

## 📥 Download

Free files, ready to use in any language or tool. No package or sign-up needed.

| File | What it contains |
|---|---|
| [`dist/robots.txt`](dist/robots.txt) | Ready-to-copy robots.txt that blocks every AI bot |
| [`dist/bots.json`](dist/bots.json) | Every bot with full metadata ([schema](schema/bot.schema.json)) |
| [`dist/bots.csv`](dist/bots.csv) | The same data as a spreadsheet |
| [`dist/user-agents.txt`](dist/user-agents.txt) | One user-agent pattern per line |
| [`dist/ip-ranges.json`](dist/ip-ranges.json) | Official IP ranges keyed by bot id |
| [`dist/ip-ranges.csv`](dist/ip-ranges.csv) | One `cidr,bot_id,operator` row per range, for firewalls |
| [`dist/robots/`](dist/robots) | robots.txt variants: block training only, or block all |
| [`dist/nginx/`](dist/nginx) · [`apache/`](dist/apache) · [`caddy/`](dist/caddy) · [`cloudflare/`](dist/cloudflare) · [`haproxy/`](dist/haproxy) · [`lighttpd/`](dist/lighttpd) · [`iis/`](dist/iis) · [`varnish/`](dist/varnish) | Server and CDN configs |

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

**robots.txt** (polite bots): copy [`dist/robots.txt`](dist/robots.txt) to block every AI bot, or [`dist/robots/block-training.txt`](dist/robots/block-training.txt) to block only training and keep AI search. Or generate it:

```sh
npx ai-bots-db robots > robots-ai.txt               # training + data-provider bots
npx ai-bots-db robots --block all > robots-ai.txt   # every AI bot
```

**Server level** (also stops bots that ignore robots.txt). Each platform has two prebuilt files: `block-training` (training and data-provider bots) and `block-all` (every AI bot).

| Platform | Prebuilt file | Generate |
|---|---|---|
| nginx | [`dist/nginx/block-training.conf`](dist/nginx/block-training.conf) | `npx ai-bots-db nginx` |
| Apache / LiteSpeed (`.htaccess`) | [`dist/apache/block-training.conf`](dist/apache/block-training.conf) | `npx ai-bots-db apache` |
| Caddy | [`dist/caddy/block-training.caddy`](dist/caddy/block-training.caddy) | `npx ai-bots-db caddy` |
| Cloudflare WAF | [`dist/cloudflare/block-training.txt`](dist/cloudflare/block-training.txt) | `npx ai-bots-db cloudflare` |
| HAProxy | [`dist/haproxy/block-training.cfg`](dist/haproxy/block-training.cfg) | `npx ai-bots-db haproxy` |
| lighttpd | [`dist/lighttpd/block-training.conf`](dist/lighttpd/block-training.conf) | `npx ai-bots-db lighttpd` |
| IIS (Windows) | [`dist/iis/block-training.web.config`](dist/iis/block-training.web.config) | `npx ai-bots-db iis` |
| Varnish / Fastly VCL | [`dist/varnish/block-training.vcl`](dist/varnish/block-training.vcl) | `npx ai-bots-db varnish` |

Add `--block all` to block every AI bot, or pick purposes: `--block training,data-provider,agent`.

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
pip install ai-bots-db
```

```python
from ai_bots_db import check

result = check(user_agent=request.headers.get("User-Agent"), ip=request.remote_addr)
if result.bot and result.bot["purpose"] == "training":
    abort(403)
```

## Go

```sh
go get github.com/ai-bots-db/ai-bots-db/packages/go
```

```go
import aibotsdb "github.com/ai-bots-db/ai-bots-db/packages/go"

res := aibotsdb.Check(r.UserAgent(), clientIP)
if res.Spoofed || (res.Bot != nil && res.Bot.Purpose == aibotsdb.PurposeTraining) {
	http.Error(w, "Forbidden", http.StatusForbidden)
	return
}
```

See the [Go package README](packages/go/README.md).

## PHP

```sh
composer require ai-bots-db/ai-bots-db
```

```php
use AIBotsDB\AIBotsDB;

$r = AIBotsDB::check($_SERVER['HTTP_USER_AGENT'] ?? '', $_SERVER['REMOTE_ADDR'] ?? null);
if ($r['spoofed'] || ($r['bot']['purpose'] ?? null) === 'training') {
    http_response_code(403);
    exit;
}
```

See the [PHP package README](packages/php/README.md) for Laravel middleware.

## Other languages

Load [`dist/bots.json`](dist/bots.json) and do a case-insensitive substring match of each `userAgent.pattern` against the User-Agent header, longest pattern first. Verify by checking the client IP against [`dist/ip-ranges.json`](dist/ip-ranges.json). See [docs/USAGE.md](docs/USAGE.md) for the algorithm and shell examples.

## The bots

<!-- BOTS:START -->
<!-- Generated by scripts/build.mjs. Do not edit by hand. -->
| Bot | Operator | Purpose | robots.txt | IP list |
|---|---|---|:-:|:-:|
| AddSearchBot | Unknown | search | ❔ | – |
| AgentDataBot | Unknown | data-provider | ❔ | – |
| AgentTimes | The Agent Times | unknown | ❔ | – |
| AGI Agent | AGI, Inc | agent | ❔ | – |
| AI2Bot-DeepResearchEval | Allen Institute for AI (Ai2) | user-fetch | ❔ | – |
| Ai2Bot-Dolma | Allen Institute for AI (Ai2) | training | ✅ | – |
| [AI2Bot](https://allenai.org/crawler) | Allen Institute for AI (Ai2) | training | ✅ | – |
| aiHitBot | aiHit | training | ✅ | – |
| [AIWebIndex](https://lyrenth.com/crawler-policy) | Lyrenth | search | ✅ | – |
| amazon-kendra | Amazon | search | ✅ | – |
| amazon-QBusiness | Amazon | user-fetch | ❔ | – |
| [Amazonbot](https://developer.amazon.com/amazonbot) | Amazon | training | ✅ | – |
| AmazonBuyForMe | Amazon | agent | ❔ | – |
| Amzn-SearchBot | Amazon | search | ❔ | – |
| Amzn-User | Amazon | user-fetch | ❔ | – |
| Andibot | Andi | search | ❔ | – |
| Anomura | Direqt | search | ✅ | – |
| anthropic-ai *(deprecated)* | Anthropic | training | ❔ | – |
| ApifyBot | Apify | data-provider | ❔ | – |
| ApifyWebsiteContentCrawler | Apify | data-provider | ❔ | – |
| [Applebot-Extended](https://support.apple.com/en-us/119829) | Apple | training | ✅ | – |
| [Applebot](https://support.apple.com/en-us/119829) | Apple | search | ✅ | ✅ |
| Aranet-SearchBot | Unknown | unknown | ❔ | – |
| [atlassian-bot](https://support.atlassian.com/organization-administration/docs/connect-custom-website-to-rovo/#Editing-your-robots.txt) | Atlassian | search | ✅ | – |
| Awario | Awario | training | ❔ | – |
| AzureAI-SearchBot | Microsoft | search | ❔ | – |
| [bedrockbot](https://docs.aws.amazon.com/bedrock/latest/userguide/webcrawl-data-source-connector.html#configuration-webcrawl-connector) | Amazon | data-provider | ✅ | – |
| bigsur.ai | Big Sur AI | user-fetch | ❔ | – |
| BixelBot | Unknown | data-provider | ❔ | – |
| [Bravebot](https://safe.search.brave.com/help/brave-search-crawler) | Brave | data-provider | ✅ | – |
| Brightbot | Bright Data | data-provider | ❔ | – |
| BuddyBot | BuddyBotLearning | unknown | ❔ | – |
| Bytespider | ByteDance | training | ❌ | – |
| CartAI Agentic Commerce | CartAI | agent | ❔ | – |
| [CCBot](https://commoncrawl.org/ccbot) | Common Crawl Foundation | data-provider | ✅ | ✅ |
| Channel3Bot | Unknown | search | ❔ | – |
| ChatGLM-Spider | Unknown | training | ❔ | – |
| [ChatGPT Agent](https://platform.openai.com/docs/bots) | OpenAI | agent | – | – |
| [ChatGPT-User](https://platform.openai.com/docs/bots) | OpenAI | user-fetch | ❔ | ✅ |
| Claude-Agent | Anthropic | agent | ❔ | – |
| Claude-Code | Anthropic | agent | ❔ | – |
| [Claude-SearchBot](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) | Anthropic | search | ✅ | ✅ |
| [Claude-User](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) | Anthropic | user-fetch | ✅ | ✅ |
| Claude-Web *(deprecated)* | Anthropic | user-fetch | ❔ | – |
| [ClaudeBot](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) | Anthropic | training | ✅ | ✅ |
| CledaraBot | Cledara | agent | ❔ | – |
| Cloudflare-AutoRAG | Cloudflare | search | ✅ | – |
| CloudflareBrowserRenderingCrawler | Cloudflare | data-provider | ❔ | – |
| cohere-ai | Cohere | user-fetch | ❔ | – |
| cohere-training-data-crawler | Cohere | training | ❔ | – |
| Cotoyogi | ROIS | training | ✅ | – |
| CragCrawler | CragSoftware | data-provider | ❔ | – |
| Crawlspace | Crawlspace | data-provider | ✅ | – |
| Datenbank Crawler | Datenbank | training | ❔ | – |
| DeepSeekBot | DeepSeek | training | ❔ | – |
| Diffbot-User | Diffbot | user-fetch | ✅ | – |
| Diffbot | Diffbot | data-provider | ❔ | – |
| DoubaoBot | ByteDance | search | ❔ | – |
| [DuckAssistBot](https://duckduckgo.com/duckduckgo-help-pages/results/duckassistbot/) | DuckDuckGo | search | ✅ | ✅ |
| EchoboxBot | Echobox | data-provider | ❔ | – |
| ElevenlabsBot | ElevenLabs | user-fetch | ✅ | – |
| ElevenlabsCrawler | ElevenLabs | training | ✅ | – |
| ERNIEBot | Baidu | training | ❔ | – |
| ExaBot | Unknown | data-provider | ❔ | – |
| ExaSearchBot | Exa | search | ❔ | – |
| ExaUser | Exa | user-fetch | ❔ | – |
| Factset_spyderbot | Factset | training | ❔ | – |
| FirecrawlAgent | Firecrawl | data-provider | ✅ | – |
| FriendlyCrawler | Unknown | training | ✅ | – |
| GeistHaus-PageFetcher | GeistHaus | user-fetch | ❔ | – |
| Gemini-Deep-Research | Google | user-fetch | ❔ | – |
| [GeneralRetrievalBot](https://generalretrieval.com/bot) | AxionOrbital Space Inc. | search | ✅ | – |
| [Google-Agent](https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers) | Google | agent | ❔ | ✅ |
| [Google-CloudVertexBot](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) | Google | search | ✅ | ✅ |
| [Google-Extended](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) | Google | training | ✅ | – |
| Google-Firebase | Google | user-fetch | ❔ | – |
| Google-Gemini-CLI | Google | agent | ❔ | – |
| Google-GeminiNotebook | Google | user-fetch | ❔ | – |
| Google-NotebookLM | Google | user-fetch | ❔ | – |
| GoogleAgent-Mariner | Google | agent | ❔ | – |
| GoogleAgent-URLContext | Google | user-fetch | ❔ | – |
| [GoogleOther-Image](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) | Google | unknown | ✅ | ✅ |
| [GoogleOther-Video](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) | Google | unknown | ✅ | ✅ |
| [GoogleOther](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) | Google | unknown | ✅ | ✅ |
| [GPTBot](https://platform.openai.com/docs/bots) | OpenAI | training | ✅ | ✅ |
| GrokAppAndroid | xAI | search | ❔ | – |
| GrokBot | xAI | search | ❔ | – |
| Haiku-SearchBot | Unknown | user-fetch | ❔ | – |
| HarkBot | Unknown | agent | ❔ | – |
| HatchFeed | Meta | user-fetch | ❌ | – |
| HenkBot | Unknown | data-provider | ❔ | – |
| Hunyuan | Tencent | training | ❔ | – |
| iAskBot | iAsk | search | ❔ | – |
| iaskspider | iAsk | search | ❌ | – |
| ICC-Crawler | NICT | training | ✅ | – |
| ImagesiftBot | ImageSift | data-provider | ✅ | – |
| imageSpider | Unknown | training | ❔ | – |
| img2dataset | img2dataset | training | ❔ | – |
| ISSCyberRiskCrawler | ISS-Corporate | training | ❌ | – |
| kagi-fetcher | Kagi | user-fetch | ❔ | – |
| Kangaroo Bot | Unknown | training | ❔ | – |
| KeenableBot | Keenable | search | ❔ | – |
| Kimi-Agent | Moonshot AI | agent | ❔ | – |
| [Kimi-SearchBot](https://www.kimi.ai/policies/kimi-crawlers) | Moonshot AI | search | ✅ | – |
| Kimi-User | Moonshot AI | user-fetch | ❔ | – |
| [KimiBot](https://www.kimi.ai/policies/kimi-crawlers) | Moonshot AI | training | ✅ | – |
| [KlaviyoAIBot](https://help.klaviyo.com/hc/en-us/articles/40496146232219) | Klaviyo | user-fetch | ✅ | – |
| KunatoCrawler | Unknown | unknown | ❔ | – |
| laion-huggingface-processor | Unknown | training | ❔ | – |
| [LAIONDownloader](https://laion.ai/faq/) | LAION | training | ❌ | – |
| Liner-User | Liner | user-fetch | ❔ | – |
| LinerBot | Liner | user-fetch | ❔ | – |
| Linguee Bot | Linguee | training | ❌ | – |
| LinkupBot | Linkup | search | ❔ | – |
| Manus-User | Manus | agent | ❔ | – |
| [Meta-ExternalAgent](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/) | Meta | training | ✅ | – |
| [Meta-ExternalFetcher](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/) | Meta | user-fetch | ❌ | – |
| [Meta-WebIndexer](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/) | Meta | search | ✅ | – |
| MiniMaxAgent | MiniMax | agent | ❔ | – |
| [MistralAI-Index](https://docs.mistral.ai/robots) | Mistral AI | search | ✅ | ✅ |
| [MistralAI-Training](https://docs.mistral.ai/robots) | Mistral AI | training | ✅ | – |
| [MistralAI-User](https://docs.mistral.ai/robots) | Mistral AI | user-fetch | ✅ | ✅ |
| MoonshotBot | Moonshot AI | training | ❔ | – |
| Mozilla-Tabstack | Mozilla | data-provider | ✅ | – |
| MyCentralAIScraperBot | Unknown | training | ❔ | – |
| NagetBot | Naget Inc | training | ❔ | – |
| nbot | NBot | search | ❔ | – |
| netEstate Imprint Crawler | netEstate | training | ❔ | – |
| newsai | Unknown | training | ❔ | – |
| NotebookLM | Google | user-fetch | ❔ | – |
| NovaAct | Amazon | agent | ❔ | – |
| [OAI-AdsBot](https://platform.openai.com/docs/bots) | OpenAI | unknown | ❔ | ✅ |
| [OAI-SearchBot](https://platform.openai.com/docs/bots) | OpenAI | search | ✅ | ✅ |
| omgili | Webz.io | data-provider | ✅ | – |
| PanguBot | Huawei | training | ❔ | – |
| [Panscient](https://panscient.com/faq.htm) | Panscient | training | ✅ | – |
| Payhawk Invoice Fetching Agent | Payhawk | agent | ❔ | – |
| [Perplexity-User](https://docs.perplexity.ai/guides/bots) | Perplexity | user-fetch | ❌ | ✅ |
| [PerplexityBot](https://docs.perplexity.ai/guides/bots) | Perplexity | search | ✅ | ✅ |
| PetalBot | Huawei | search | ✅ | – |
| PhindBot | Phind | user-fetch | ❔ | – |
| Poggio-Citations | Poggio | user-fetch | ❔ | – |
| Poseidon Research Crawler | Poseidon Research | unknown | ❔ | – |
| qodercli | Qoder | agent | ❔ | – |
| QualifiedBot | Qualified | user-fetch | ❔ | – |
| Querit-SearchBot | Querit | data-provider | ❔ | – |
| QueritBot | Querit | data-provider | ❔ | – |
| QuillBot | QuillBot | unknown | ❔ | – |
| QwenBot | Alibaba | training | ❔ | – |
| Reflectionbot | Reflection | unknown | ❔ | – |
| [SBIntuitionsBot](https://www.sbintuitions.co.jp/en/bot/) | SB Intuitions | training | ✅ | – |
| ScryBot | Scry | agent | ❔ | – |
| [SemrushBot-OCOB](https://www.semrush.com/bot/) | Semrush | unknown | ✅ | – |
| [SemrushBot-SWA](https://www.semrush.com/bot/) | Semrush | user-fetch | ✅ | – |
| Shap-User | Parallel | user-fetch | ❔ | – |
| [ShapBot](https://docs.parallel.ai/features/crawler) | Parallel | data-provider | ✅ | – |
| Sidetrade indexer bot | Sidetrade | training | ❔ | – |
| TavilyBot | Tavily | data-provider | ❔ | – |
| TerraCotta | Ceramic AI | data-provider | ✅ | – |
| Thinkbot | Thinkbot | unknown | ❌ | – |
| TikTokSpider | ByteDance | training | ❔ | – |
| Timpibot | Timpi | data-provider | ❔ | – |
| TongyiBot | Alibaba | user-fetch | ❔ | – |
| TwinAgent | Twin | agent | ❔ | – |
| [VelenPublicWebCrawler](https://velen.io) | Velen | training | ✅ | – |
| WARDBot | WEBSPARK | training | ❔ | – |
| Webzio-Extended | Webz.io | training | ❔ | – |
| wpbot | QuantumCloud | user-fetch | ❔ | – |
| WRTNBot | Unknown | unknown | ❔ | – |
| xAI-Grok | xAI | training | ❔ | – |
| [YandexAdditionalBot](https://yandex.ru/support/webmaster/en/search-appearance/fast.html?lang=en) | Yandex | training | ✅ | – |
| YiBot | 01.ai | training | ❔ | – |
| YiyanBot | Baidu | user-fetch | ❔ | – |
| [YouBot](https://about.you.com/youbot/) | You.com | search | ✅ | – |
| ZanistaBot | Unknown | search | ❔ | – |
<!-- BOTS:END -->

robots.txt column: ✅ respects it · ❌ does not · ❔ unknown · – not applicable. Full details are in [`dist/bots.json`](dist/bots.json).

## How the data stays accurate

1. **Every entry needs a source.** Official operator documentation is preferred; well-known community references are accepted and marked.
2. **CI validates every change** against the [JSON Schema](schema/bot.schema.json), and checks for duplicates, formatting and user-agent examples.
3. **IP ranges sync daily** from the operators' official lists by a [GitHub Action](.github/workflows/update-ip-ranges.yml).
4. **Generated files are checked.** `dist/` is rebuilt from `bots/` and CI fails if it's out of date.

## 🕵️ Join the bot hunters

New AI bots appear every week, and no single person can track them all. **Every contribution helps millions of websites decide who reads their content.**

You don't need to code. If you run a website, you already have the most valuable data: your server logs.

| You have… | Do this | Time |
|---|---|---|
| A strange bot in your logs | [Report it](https://github.com/ai-bots-db/ai-bots-db/issues/new?template=new-bot.yml) (just paste the log line) | 1 min |
| 10 minutes and a search engine | Verify one of the <!-- UNCONFIRMED -->128<!-- /UNCONFIRMED --> [bots waiting for confirmation](docs/help-wanted.md) | 10 min |
| A favorite framework | Write an integration guide in [`docs/`](docs) | 30 min |
| Coding skills | Add a package for your language (Ruby, Rust, .NET, Java…) | a few hours |

Everyone who adds or verifies a bot is credited in the data itself (the `contributors` field) and on the leaderboard below. See [CONTRIBUTING.md](CONTRIBUTING.md) to get started.

### 🏆 Bot hunters leaderboard

<!-- HUNTERS:START -->
<!-- Generated by scripts/build.mjs. Do not edit by hand. -->
*No bot hunters yet. Add or verify a bot and your name appears here first!*
<!-- HUNTERS:END -->

### Contributors

Thanks to everyone who makes AI Bots DB better:

<a href="https://github.com/ai-bots-db/ai-bots-db/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=ai-bots-db/ai-bots-db" alt="Contributors" />
</a>

## 💖 Sponsors

AI Bots DB is free and always will be. Sponsorship pays for keeping it accurate: daily verification, IP range syncs, new packages, and a free public API.

| | Who | You get |
|---|---|---|
| ☕ **Individuals** | Any amount, monthly or one-time | Our thanks, a sponsor badge on your GitHub profile, and your name in this README |
| 🚀 **Companies** | Teams whose products rely on AI bot data | Your logo in this README and on [aibotsdb.com](https://aibotsdb.com), with a link to your website |
| 🏛️ **Founding sponsors** | The first companies to back the project | A large logo at the top of this README and the website, and a say in the roadmap |

Sponsorships are handled by **[GitHub Sponsors](https://github.com/sponsors/ai-bots-db)**: choose any amount, monthly or one-time.

**Especially valuable for:** hosting and CDN providers, bot-protection and security companies, SEO tools, publishers and media companies. If your product or customers benefit from knowing which AI bots are real, [become a sponsor](https://github.com/sponsors/ai-bots-db).

<!-- Sponsor logos go here -->
*Be the first sponsor and your logo goes right here.*

## 🛡️ Show your support

Using AI Bots DB on your site or in your product? Add the badge:

[![Protected by AI Bots DB](https://img.shields.io/badge/protected%20by-AI%20Bots%20DB-blueviolet)](https://aibotsdb.com)

```md
[![Protected by AI Bots DB](https://img.shields.io/badge/protected%20by-AI%20Bots%20DB-blueviolet)](https://aibotsdb.com)
```

Building a plugin, integration or product on top of the data? Tell us in [Discussions](https://github.com/ai-bots-db/ai-bots-db/discussions) and we'll list it here under **Built with AI Bots DB**.

## Acknowledgements

Many bot names and operators were first collected by the community behind [ai.robots.txt](https://github.com/ai-robots-txt/ai.robots.txt) and [Known Agents](https://knownagents.com). Entries based on community sources say so in their `notes` and link to them in `sources`. Thank you to everyone who documents AI bots in the open.

## License

- **Data** (`bots/`, `data/`, `dist/`): [CC0 1.0](LICENSE-DATA). Use it for anything, no attribution required (though it's appreciated).
- **Code**: [MIT](LICENSE).

AI Bots DB is a community project and is not affiliated with any of the companies listed. Trademarks belong to their owners.
