// Validates bots/*.json against the schema rules plus cross-file checks.
// Usage: node scripts/validate.mjs [--fix]   (--fix rewrites files with canonical formatting)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { BOTS_DIR, ROOT, formatJSON, loadBotFiles } from './lib.mjs';

const fix = process.argv.includes('--fix');
const schema = JSON.parse(readFileSync(join(ROOT, 'schema', 'bot.schema.json'), 'utf8'));
const errors = [];

const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v);

/** Minimal JSON Schema validator covering the keywords used in bot.schema.json. */
function validate(value, s, path, out) {
  if (s.type) {
    const types = [].concat(s.type);
    const t = typeOf(value);
    if (!types.includes(t) && !(t === 'integer' && types.includes('number'))) {
      out.push(`${path}: expected ${types.join(' or ')}, got ${t}`);
      return;
    }
  }
  if (s.enum && !s.enum.includes(value)) out.push(`${path}: must be one of ${s.enum.join(', ')} (got ${JSON.stringify(value)})`);
  if (typeof value === 'string') {
    if (s.minLength !== undefined && value.length < s.minLength) out.push(`${path}: shorter than ${s.minLength} characters`);
    if (s.maxLength !== undefined && value.length > s.maxLength) out.push(`${path}: longer than ${s.maxLength} characters`);
    if (s.pattern && !new RegExp(s.pattern).test(value)) out.push(`${path}: does not match ${s.pattern}`);
  }
  if (Array.isArray(value)) {
    if (s.minItems !== undefined && value.length < s.minItems) out.push(`${path}: needs at least ${s.minItems} item(s)`);
    if (s.items) value.forEach((v, i) => validate(v, s.items, `${path}[${i}]`, out));
  }
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const key of s.required ?? []) if (!(key in value)) out.push(`${path}: missing "${key}"`);
    if (s.additionalProperties === false) {
      for (const key of Object.keys(value)) if (!s.properties?.[key]) out.push(`${path}: unknown property "${key}"`);
    }
    for (const [key, sub] of Object.entries(s.properties ?? {})) {
      if (key in value) validate(value[key], sub, `${path}.${key}`, out);
    }
  }
}

const files = loadBotFiles();
const seen = { id: new Map(), name: new Map(), token: new Map(), pattern: new Map() };
const claim = (kind, key, file) => {
  const k = key.toLowerCase();
  if (seen[kind].has(k)) errors.push(`bots/${file}: duplicate ${kind} "${key}" (also in bots/${seen[kind].get(k)})`);
  else seen[kind].set(k, file);
};
const validDate = (d) => !Number.isNaN(Date.parse(`${d}T00:00:00Z`)) && new Date(`${d}T00:00:00Z`).toISOString().startsWith(d);

for (const { file, raw, bot } of files) {
  const where = `bots/${file}`;
  const out = [];
  validate(bot, schema, where, out);
  errors.push(...out);
  if (out.length) continue;

  if (`${bot.id}.json` !== file) errors.push(`${where}: id "${bot.id}" must match the file name`);
  claim('id', bot.id, file);
  claim('name', bot.name, file);
  if (bot.robotsTxt) claim('token', bot.robotsTxt.token, file);
  if (bot.userAgent) {
    claim('pattern', bot.userAgent.pattern, file);
    for (const ex of bot.userAgent.examples) {
      if (!ex.toLowerCase().includes(bot.userAgent.pattern.toLowerCase())) {
        errors.push(`${where}: example user-agent does not contain pattern "${bot.userAgent.pattern}": ${ex}`);
      }
    }
  }
  if (!bot.userAgent && !bot.robotsTxt && !bot.verification.webBotAuth) {
    errors.push(`${where}: a bot needs at least a userAgent, a robotsTxt token or webBotAuth`);
  }
  for (const k of ['addedAt', 'lastVerifiedAt']) if (!validDate(bot[k])) errors.push(`${where}: ${k} is not a real date`);
  if (bot.lastVerifiedAt < bot.addedAt) errors.push(`${where}: lastVerifiedAt is before addedAt`);

  const canonical = formatJSON(bot);
  if (raw.replace(/\r\n/g, '\n') !== canonical) {
    if (fix) writeFileSync(join(BOTS_DIR, file), canonical);
    else errors.push(`${where}: not canonically formatted (run "npm run format")`);
  }
}

if (errors.length) {
  console.error(`✖ ${errors.length} problem(s) found:\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`✔ ${files.length} bots valid`);
