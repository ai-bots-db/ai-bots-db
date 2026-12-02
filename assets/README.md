# AI Bots DB brand assets

The logo is a list whose top row is a bot: **every AI bot, in one open list.**

| File | Use |
|---|---|
| [`logo.svg`](logo.svg) | Logo for light backgrounds |
| [`logo-dark.svg`](logo-dark.svg) | Logo for dark backgrounds |
| [`logo-wordmark.svg`](logo-wordmark.svg) | Logo with the name, light backgrounds |
| [`logo-wordmark-dark.svg`](logo-wordmark-dark.svg) | Logo with the name, dark backgrounds |
| [`favicon.svg`](favicon.svg) | Browser tab icon; switches color with the system theme |
| [`avatar.png`](avatar.png) / [`avatar.svg`](avatar.svg) | 512×512 GitHub organization and social avatar |
| [`social-preview.png`](social-preview.png) / [`social-preview.svg`](social-preview.svg) | 1280×640 link preview (GitHub, X, LinkedIn, Slack) |

## Colors

| Name | Light | Dark |
|---|---|---|
| Violet (primary) | `#6d28d9` | `#a78bfa` |
| Ink (text) | `#15131c` | `#f4f3f8` |
| Gradient (avatar, social) | `#7c3aed` → `#5b21b6` | |

The second and third rows of the logo use the primary color at 55% and 28% opacity (60% and 32% on dark).
The eyes are cut out, so the logo works on any background.

## Font

Wordmark: [Figtree](https://fonts.google.com/specimen/Figtree) ExtraBold (800), with "DB" in the primary color.

## Regenerating the PNGs

```sh
chrome --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=1280,640 --screenshot=social-preview.png social-preview.svg
chrome --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=512,512 --screenshot=avatar.png avatar.svg
```

## Usage

The logo is part of the project and may be used to refer to AI Bots DB, for example in articles, integrations and the "Protected by AI Bots DB" badge.
Please don't change its shape or colors, or use it in a way that suggests endorsement.
