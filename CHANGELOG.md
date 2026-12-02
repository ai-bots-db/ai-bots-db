# Changelog

All notable changes to this project are documented here. Data-only IP range syncs are not listed.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.0] - 2026-12-02

### Added

- Initial database of 44 AI bots from 22 operators, each with purpose, user-agent pattern, robots.txt token and sources.
- Official IP ranges for 15 bots, synced daily from operator-published lists.
- Language-agnostic outputs in `dist/`: JSON, CSV, user-agent list, IP ranges, and robots.txt, nginx, Apache, Caddy and Cloudflare configs.
- npm package `ai-bots-db` with `check`, `isAIBot`, `matchUserAgent`, `verifyIP`, `findBotsByIP`, `filterBots` and a CLI.
- Python package `ai-bots-db` with the same API.
- JSON Schema, validation, CI, daily IP sync and a searchable website.

[Unreleased]: https://github.com/ai-bots-db/ai-bots-db/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/ai-bots-db/ai-bots-db/releases/tag/v0.1.0
