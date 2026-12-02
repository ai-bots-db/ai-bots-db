export type Purpose = 'training' | 'search' | 'user-fetch' | 'agent' | 'data-provider' | 'unknown';

export interface Bot {
  id: string;
  name: string;
  operator: { name: string; url: string | null };
  purpose: Purpose;
  description: string;
  /** null when the bot has no distinct user-agent (robots.txt-only tokens, browser agents). */
  userAgent: { pattern: string; examples: string[] } | null;
  /** null when the bot has no robots.txt token. */
  robotsTxt: { token: string; respects: 'yes' | 'no' | 'unknown' } | null;
  verification: { ipRangesUrl: string | null; reverseDns: string[]; webBotAuth: boolean };
  docsUrl: string | null;
  sources: string[];
  status: 'active' | 'deprecated';
  notes: string | null;
  /** GitHub usernames of the people who added or verified this entry. */
  contributors: string[];
  addedAt: string;
  lastVerifiedAt: string;
}

export interface IPRangeSet {
  source: string;
  updatedAt: string;
  prefixes: string[];
}

export interface CheckResult {
  bot: Bot | null;
  isAIBot: boolean;
  /** true: IP in official ranges. false: ranges published but IP not in them. null: cannot verify. */
  verified: boolean | null;
  /** true when the user-agent claims a bot but the IP is outside its official ranges. */
  spoofed: boolean;
}

export declare const bots: readonly Bot[];
export declare const ipRanges: Readonly<Record<string, IPRangeSet>>;
export declare const PURPOSES: readonly Purpose[];
export declare const DEFAULT_BLOCK: readonly Purpose[];

export declare function getBot(idOrName: string): Bot | null;
export declare function matchUserAgent(userAgent: string | null | undefined): Bot | null;
export declare function isAIBot(userAgent: string | null | undefined): boolean;
export declare function verifyIP(ip: string, bot: string | Bot): boolean | null;
/** Bots whose published IP ranges contain the address (several when an operator shares one list). */
export declare function findBotsByIP(ip: string): Bot[];
export declare function check(request?: { userAgent?: string | null; ip?: string | null }): CheckResult;
export declare function filterBots(filter?: {
  purpose?: Purpose | Purpose[];
  operator?: string;
  status?: 'active' | 'deprecated';
}): Bot[];

type BlockList = ReadonlyArray<Purpose | 'all'>;
export declare function selectBots(bots: readonly Bot[], purposes?: BlockList): Bot[];
export declare function robotsTxt(bots: readonly Bot[], purposes?: BlockList): string;
export declare function nginx(bots: readonly Bot[], purposes?: BlockList): string;
export declare function apache(bots: readonly Bot[], purposes?: BlockList): string;
export declare function caddy(bots: readonly Bot[], purposes?: BlockList): string;
export declare function cloudflare(bots: readonly Bot[], purposes?: BlockList): string;
export declare function haproxy(bots: readonly Bot[], purposes?: BlockList): string;
export declare function lighttpd(bots: readonly Bot[], purposes?: BlockList): string;
export declare function iis(bots: readonly Bot[], purposes?: BlockList): string;
export declare function varnish(bots: readonly Bot[], purposes?: BlockList): string;
export declare const GENERATORS: Readonly<
  Record<'robots' | 'nginx' | 'apache' | 'caddy' | 'cloudflare' | 'haproxy' | 'lighttpd' | 'iis' | 'varnish',
    (bots: readonly Bot[], purposes?: BlockList) => string>
>;

export declare function parseIP(ip: string): { version: 4 | 6; value: bigint } | null;
export declare function parseCIDR(cidr: string): { version: 4 | 6; network: bigint; mask: bigint } | null;
export declare function ipInCIDR(ip: string, cidr: string): boolean;
export declare function createIPMatcher(cidrs: string[]): (ip: string) => boolean;
