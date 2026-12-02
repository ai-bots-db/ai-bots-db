// Dependency-free IPv4/IPv6 parsing and CIDR matching.

function parseIPv4(s) {
  const parts = s.split('.');
  if (parts.length !== 4) return null;
  let n = 0n;
  for (const p of parts) {
    if (!/^\d{1,3}$/.test(p)) return null;
    const v = Number(p);
    if (v > 255) return null;
    n = (n << 8n) | BigInt(v);
  }
  return n;
}

function parseIPv6(input) {
  let s = input.split('%')[0]; // drop zone id
  if (s.includes('.')) {
    const i = s.lastIndexOf(':');
    const v4 = parseIPv4(s.slice(i + 1));
    if (v4 === null) return null;
    s = `${s.slice(0, i + 1)}${(v4 >> 16n).toString(16)}:${(v4 & 0xffffn).toString(16)}`;
  }
  const halves = s.split('::');
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  let groups;
  if (halves.length === 2) {
    const fill = 8 - head.length - tail.length;
    if (fill < 1) return null;
    groups = [...head, ...Array(fill).fill('0'), ...tail];
  } else {
    groups = head;
  }
  if (groups.length !== 8) return null;
  let n = 0n;
  for (const g of groups) {
    if (!/^[0-9a-f]{1,4}$/i.test(g)) return null;
    n = (n << 16n) | BigInt(parseInt(g, 16));
  }
  return n;
}

/**
 * Parse an IP address. IPv4-mapped IPv6 addresses (::ffff:1.2.3.4) are returned as IPv4.
 * @param {string} ip
 * @returns {{ version: 4 | 6, value: bigint } | null}
 */
export function parseIP(ip) {
  if (typeof ip !== 'string') return null;
  const s = ip.trim().replace(/^\[|\]$/g, '');
  if (s.includes(':')) {
    const v = parseIPv6(s);
    if (v === null) return null;
    if (v >> 32n === 0xffffn) return { version: 4, value: v & 0xffffffffn };
    return { version: 6, value: v };
  }
  const v = parseIPv4(s);
  return v === null ? null : { version: 4, value: v };
}

/**
 * Parse CIDR notation ("1.2.3.0/24", "2001:db8::/32"). A bare address is a single-host range.
 * @param {string} cidr
 * @returns {{ version: 4 | 6, network: bigint, mask: bigint } | null}
 */
export function parseCIDR(cidr) {
  const [addr, len] = String(cidr).split('/');
  const ip = parseIP(addr);
  if (!ip) return null;
  const bits = ip.version === 4 ? 32 : 128;
  const prefix = len === undefined ? bits : Number(len);
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > bits) return null;
  const full = (1n << BigInt(bits)) - 1n;
  const mask = prefix === 0 ? 0n : (full << BigInt(bits - prefix)) & full;
  return { version: ip.version, network: ip.value & mask, mask };
}

/**
 * Build a fast matcher for a list of CIDR ranges.
 * @param {string[]} cidrs
 * @returns {(ip: string) => boolean}
 */
export function createIPMatcher(cidrs) {
  const ranges = cidrs.map(parseCIDR).filter(Boolean);
  return (ip) => {
    const parsed = parseIP(ip);
    if (!parsed) return false;
    for (const r of ranges) {
      if (r.version === parsed.version && (parsed.value & r.mask) === r.network) return true;
    }
    return false;
  };
}

/**
 * @param {string} ip
 * @param {string} cidr
 */
export function ipInCIDR(ip, cidr) {
  return createIPMatcher([cidr])(ip);
}
