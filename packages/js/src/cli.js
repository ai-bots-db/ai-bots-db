#!/usr/bin/env node
import { bots, check, filterBots } from './index.js';
import { GENERATORS } from './generate.js';

const GENERATORS_LIST = Object.keys(GENERATORS);
const generate = (format, purposes) => GENERATORS[format](bots, purposes);

const HELP = `AI Bots DB: every AI bot on the web, in one open list

Usage:
  ai-bots-db check <user-agent> [ip]       Identify a user-agent and verify its IP
  ai-bots-db list [--purpose <p>]          List bots (purposes: training, search, user-fetch, agent, data-provider, unknown)
  ai-bots-db <format> [--block <purposes>] Print a ready-to-use config
                                           formats: ${GENERATORS_LIST.join(', ')}
                                           --block defaults to "training,data-provider"; use "all" for every AI bot
  ai-bots-db --help

Examples:
  npx ai-bots-db robots > robots-ai.txt
  npx ai-bots-db nginx --block all
  npx ai-bots-db check "Mozilla/5.0 ... GPTBot/1.4 ..." 20.171.207.1
`;

function flag(args, name) {
  const i = args.indexOf(name);
  return i === -1 ? undefined : args[i + 1];
}

const [cmd, ...args] = process.argv.slice(2);

if (!cmd || cmd === '--help' || cmd === '-h' || cmd === 'help') {
  process.stdout.write(HELP);
} else if (cmd === 'check') {
  const [ua, ip] = args;
  if (!ua) {
    process.stderr.write('check needs a user-agent string\n');
    process.exit(2);
  }
  const r = check({ userAgent: ua, ip });
  if (!r.bot) {
    console.log('Not a known AI bot.');
    process.exit(1);
  }
  console.log(`${r.bot.name} by ${r.bot.operator.name} (purpose: ${r.bot.purpose})`);
  if (ip) {
    console.log(
      r.verified === true ? `IP ${ip}: verified (in official ranges)`
        : r.verified === false ? `IP ${ip}: NOT in official ranges, likely spoofed`
          : `IP ${ip}: cannot verify (no published IP ranges)`,
    );
  }
} else if (cmd === 'list') {
  const purpose = flag(args, '--purpose');
  const list = purpose ? filterBots({ purpose: purpose.split(',') }) : bots;
  for (const b of list) console.log(`${b.name.padEnd(30)} ${b.operator.name.padEnd(28)} ${b.purpose}`);
} else if (GENERATORS_LIST.includes(cmd)) {
  const block = (flag(args, '--block') ?? 'training,data-provider').split(',').map((s) => s.trim());
  process.stdout.write(generate(cmd, block));
} else {
  process.stderr.write(`Unknown command: ${cmd}\n\n${HELP}`);
  process.exit(2);
}
