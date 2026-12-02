# Changelog

All notable changes to this project are documented here. Data-only IP range syncs are not listed.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.1.0] - 2026-12-02

### Added

- `dist/robots.txt`: a ready-to-copy robots.txt that blocks every AI bot.

### Changed

- README: the "Get the data" section is now "Download", with the new robots.txt listed first.

## [1.0.0] - 2026-12-02

### Added

- Database of 175 AI bots from 95 operators, each with purpose, user-agent pattern, robots.txt token and sources.
- Official IP ranges for 19 bots, synced daily from operator-published lists.
- Language-agnostic outputs in `dist/`: JSON, CSV, user-agent list, IP ranges, and robots.txt, nginx, Apache, Caddy, Cloudflare, HAProxy, lighttpd, IIS and Varnish configs.
- npm package `ai-bots-db` with `check`, `isAIBot`, `matchUserAgent`, `verifyIP`, `findBotsByIP`, `filterBots` and a CLI.
- Python, Go and PHP packages with the same API.
- JSON Schema, validation, CI, daily IP sync and a searchable website.
- Contributor credit in the data (`contributors` field), a Bot hunters leaderboard and a generated help-wanted list.

[Unreleased]: https://github.com/ai-bots-db/ai-bots-db/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/ai-bots-db/ai-bots-db/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/ai-bots-db/ai-bots-db/releases/tag/v1.0.0
