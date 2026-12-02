import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const BOTS_DIR = join(ROOT, 'bots');
export const IP_DIR = join(ROOT, 'data', 'ip-ranges');

export const formatJSON = (value) => JSON.stringify(value, null, 2) + '\n';

/** Load every bots/*.json file, sorted by id. Returns [{ file, raw, bot }]. */
export function loadBotFiles() {
  return readdirSync(BOTS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((file) => {
      const raw = readFileSync(join(BOTS_DIR, file), 'utf8');
      let bot;
      try {
        bot = JSON.parse(raw);
      } catch (e) {
        throw new Error(`bots/${file}: invalid JSON (${e.message})`);
      }
      return { file, raw, bot };
    });
}

/** Bot entries without the editor-only $schema key. */
export function loadBots() {
  return loadBotFiles().map(({ bot }) => {
    const { $schema, ...rest } = bot;
    return rest;
  });
}

/** Load data/ip-ranges/*.json keyed by bot id. */
export function loadIPRanges() {
  if (!existsSync(IP_DIR)) return {};
  const out = {};
  for (const f of readdirSync(IP_DIR).filter((f) => f.endsWith('.json')).sort()) {
    out[f.slice(0, -5)] = JSON.parse(readFileSync(join(IP_DIR, f), 'utf8'));
  }
  return out;
}

/** Write a file only when its content changed. Returns true if it changed. */
export function writeIfChanged(path, content, { check = false, changed = [] } = {}) {
  const current = existsSync(path) ? readFileSync(path, 'utf8') : null;
  if (current === content) return false;
  changed.push(path);
  if (!check) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
  return true;
}
