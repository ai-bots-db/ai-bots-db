# Contributing to AI Bots DB

Thanks for helping! 🕵️ The database is only as good as its contributors. Most contributions are a single small JSON file, and **you don't need to know how to code**.

**New here?** Start with the [help-wanted list](docs/help-wanted.md): the bots waiting for someone to find their official documentation. Each one takes about 10 minutes.

## Ways to help

- **Report a new bot** by [opening a "New bot" issue](https://github.com/ai-bots-db/ai-bots-db/issues/new?template=new-bot.yml). A source link is all we need.
- **Fix or update a bot** when a user-agent, IP list or purpose changes.
- **Share log samples** of bots you see in the wild, especially undocumented ones.
- **Improve the packages, configs or docs.**

## Adding a bot

1. Fork the repo and create a branch.
2. Copy an existing file in [`bots/`](bots), for example `bots/gptbot.json`, to `bots/<id>.json`.
   - `id` is the lowercase, kebab-case bot name and must equal the file name.
3. Fill in the fields (see the reference below and [the schema](schema/bot.schema.json)).
4. Run:

   ```sh
   npm run format     # canonical formatting
   npm run validate   # schema and consistency checks
   npm run fetch-ips  # only if you added an ipRangesUrl (needs internet)
   npm run build      # regenerate dist/ and packages/*/data
   npm test
   ```

5. Commit **both** your bot file and the generated changes, then open a pull request.

No dependencies need installing; Node.js 20+ is enough. To run the other package tests: `npm run test:python`, `php packages/php/tests/run.php`, and `go test ./...` in `packages/go`.

## Field reference

| Field | Notes |
|---|---|
| `id` | Lowercase kebab-case, equals the file name. Never change it once published. |
| `name` | Official name, e.g. `GPTBot`. |
| `operator` | `{ name, url }` of the company or organization. |
| `purpose` | One of `training`, `search`, `user-fetch`, `agent`, `data-provider`, `unknown`. Use what the operator documents; if it isn't documented, use `unknown`. |
| `description` | One neutral sentence, 10–300 characters. |
| `userAgent` | `{ pattern, examples }`. `pattern` is a **case-insensitive substring**, not a regex. Pick the shortest string that uniquely identifies the bot. Every example must contain the pattern. `null` if the bot has no distinct user-agent. |
| `robotsTxt` | `{ token, respects }`. `respects` is `yes`, `no` or `unknown`. Only use `no` with a source. `null` if not applicable. |
| `verification.ipRangesUrl` | Official machine-readable IP list (`https://` JSON). Never add third-party lists here. |
| `verification.reverseDns` | Hostname suffixes for forward-confirmed reverse DNS, e.g. `applebot.apple.com`. |
| `verification.webBotAuth` | `true` if the bot signs requests with HTTP Message Signatures. |
| `docsUrl` | Official documentation page, or `null`. |
| `sources` | At least one `https://` link supporting the entry. |
| `status` | `active` or `deprecated`. Don't delete deprecated bots; old robots.txt rules still reference them. |
| `notes` | Optional caveats, or `null`. |
| `contributors` | GitHub usernames of the people who added or verified the entry. **Add yourself** when you add or verify a bot. |
| `addedAt` / `lastVerifiedAt` | `YYYY-MM-DD`. Update `lastVerifiedAt` whenever you re-check an entry. |

## Recognition

- Add your GitHub username to the `contributors` field of every bot you add or verify. You appear on the **Bot hunters leaderboard** in the README, generated automatically from the data.
- Every merged pull request also shows you in the README contributors wall.
- Reporting a bot through the issue form counts too: maintainers add your username when they add the bot.

## Data quality rules

1. **Sources over opinions.** Every claim must be traceable. Prefer the operator's own documentation.
2. **Neutral wording.** Describe what a bot does, not whether it is good or bad.
3. **No guessing.** If you are not sure, use `unknown` and explain in `notes`.
4. **Only AI-related bots.** Traditional search engines and SEO tools belong in other lists unless they have a documented AI purpose.

## Project layout

```
bots/            source of truth, one JSON file per bot (edit these)
schema/          JSON Schema for bot files
data/ip-ranges/  official IP ranges, synced daily by CI (don't edit by hand)
dist/            generated outputs for every language and tool (don't edit by hand)
packages/js/     npm package "ai-bots-db"
packages/python/ PyPI package "ai-bots-db"
packages/go/     Go module github.com/ai-bots-db/ai-bots-db/packages/go
packages/php/    PHP package "ai-bots-db/ai-bots-db" (composer.json is at the repo root)
scripts/         validate, fetch-ip-ranges and build scripts
site/            static website (directory of all bots)
```

## Releasing (maintainers)

1. Update `CHANGELOG.md`.
2. Bump the version in `packages/js/package.json`, `packages/python/pyproject.toml` and `packages/python/src/ai_bots_db/__init__.py`.
3. Run `npm run build`, commit, then tag: `git tag v1.1.0 && git push --tags`.
4. The release workflow publishes to npm and PyPI (trusted publishing), creates the Go tag `packages/go/vX.Y.Z`, and attaches the data files to a GitHub release. Packagist picks up the tag automatically.

## Code of conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md). Be kind.
