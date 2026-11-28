#!/usr/bin/env node
/**
 * Build-time network-intelligence compiler: fetch public CIDR feeds, merge them into a
 * single sorted table of non-overlapping IPv4 intervals, and emit src/lib/netIntelTable.ts
 * as a pure, zero-I/O module (base64 + varint payloads decoded once at import).
 *
 *   node scripts/build-net-intel.mjs
 *
 * Sources (each fetched independently; on failure that source is SKIPPED and the build
 * continues — a per-source summary with HTTP status and interval counts is printed):
 *   - X4BNet/lists_vpn output/vpn/ipv4.txt        -> NET_FLAG_VPN        (1)
 *   - X4BNet/lists_vpn output/datacenter/ipv4.txt -> NET_FLAG_DATACENTER (2)
 *   - stamparm/ipsum levels/3.txt (>= 3 reports)  -> NET_FLAG_BAD_IP     (16)
 *   - Tor bulk exit list                          -> NET_FLAG_TOR        (8)
 *   NET_FLAG_PROXY (4) is defined but no current feed sets it (reserved for a future
 *   dedicated proxy feed); the bit is still reserved in the table layout.
 *
 * Exclusions (applied ONLY to the BAD_IP/PROXY bits, never to VPN/DC/TOR):
 *   - public DNS resolvers 8.8.8.8, 8.8.4.4, 1.1.1.1, 9.9.9.9, 208.67.222.222 — these are
 *     heavily abuse-reported but are shared infrastructure, not client egress;
 *   - CGNAT 100.64.0.0/10 — carrier-grade NAT is shared mobile/cellular egress and must
 *     never inherit blocklist/proxy labels wholesale.
 *
 * Tor exits are kept as exact /32 intervals. Merging rule: overlapping intervals OR their
 * flags (an IP listed by two feeds carries both bits); adjacent intervals merge only when
 * their flags are identical, so a flag boundary is never smeared across adjacent ranges.
 */

import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_FILE = path.join(ROOT, 'src', 'lib', 'netIntelTable.ts');

/* --- Flag bits (must stay in lockstep with networkTruth.ts, pinned by tests) ------------ */
const FLAG_VPN = 1;
const FLAG_DC = 2;
const FLAG_PROXY = 4;
const FLAG_TOR = 8;
const FLAG_BAD_IP = 16;
const FLAG_ALL_MASK = 31;
const EXCLUDED_FLAG_MASK = FLAG_BAD_IP | FLAG_PROXY; // flags the DNS/CGNAT exclusions apply to

const SOURCES = [
  {
    id: 'x4bnet-vpn',
    url: 'https://raw.githubusercontent.com/X4BNet/lists_vpn/main/output/vpn/ipv4.txt',
    flag: FLAG_VPN,
  },
  {
    id: 'x4bnet-datacenter',
    url: 'https://raw.githubusercontent.com/X4BNet/lists_vpn/main/output/datacenter/ipv4.txt',
    flag: FLAG_DC,
  },
  {
    id: 'ipsum-level3',
    url: 'https://raw.githubusercontent.com/stamparm/ipsum/master/levels/3.txt',
    flag: FLAG_BAD_IP,
  },
  {
    id: 'tor-exit',
    url: 'https://check.torproject.org/torbulkexitlist',
    flag: FLAG_TOR,
  },
];

/** Public DNS resolvers excluded from BAD_IP/PROXY flags (exact /32s). */
const EXCLUDED_DNS_RESOLVERS = ['8.8.8.8', '8.8.4.4', '1.1.1.1', '9.9.9.9', '208.67.222.222'];
/** CGNAT 100.64.0.0/10 excluded from BAD_IP/PROXY flags. */
const EXCLUDED_CGNAT = { cidr: '100.64.0.0/10' };

/* ------------------------------------------------------------------ */
/* Parsing helpers                                                     */
/* ------------------------------------------------------------------ */

function ipv4ToUint32(ip) {
  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip);
  if (!match) return null;
  let value = 0;
  for (let i = 1; i <= 4; i += 1) {
    const part = match[i];
    if (part.length > 1 && part[0] === '0') return null; // no octal-looking leading zeros
    const octet = Number(part);
    if (octet < 0 || octet > 255) return null;
    value = value * 256 + octet;
  }
  return value >>> 0;
}

function cidrToInterval(cidr) {
  const slash = cidr.indexOf('/');
  const base = slash === -1 ? cidr : cidr.slice(0, slash);
  const prefix = slash === -1 ? 32 : Number(cidr.slice(slash + 1));
  const start = ipv4ToUint32(base);
  if (start === null) return null;
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) return null;
  // hostMask = number of addresses in the block; /0 -> 2^32 (outside u32, handled via float).
  const hostMask = prefix === 0 ? 4294967296 : 2 ** (32 - prefix);
  const blockBase = prefix === 0 ? 0 : (start & (0xffffffff - (hostMask - 1))) >>> 0;
  const end = (blockBase + hostMask - 1) >>> 0;
  return { s: blockBase, e: end };
}

/** Parse one feed body into raw {s,e} intervals. Returns { intervals, rejected }. */
function parseFeedBody(text) {
  const intervals = [];
  let rejected = 0;
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.split('#')[0].split(',')[0].split(/\s+/)[0].trim();
    if (!line) continue;
    const interval = cidrToInterval(line);
    if (interval === null || interval.s > interval.e) {
      rejected += 1;
      continue;
    }
    intervals.push(interval);
  }
  return { intervals, rejected };
}

/** Subtract exclusion ranges from one source's intervals (used for BAD_IP/PROXY flags). */
function subtractExclusions(intervals, exclusions) {
  const out = [];
  for (const interval of intervals) {
    let pieces = [interval];
    for (const x of exclusions) {
      const next = [];
      for (const piece of pieces) {
        if (x.e < piece.s || x.s > piece.e) {
          next.push(piece);
          continue;
        }
        if (x.s > piece.s) next.push({ s: piece.s, e: x.s - 1 });
        if (x.e < piece.e) next.push({ s: x.e + 1, e: piece.e });
      }
      pieces = next;
    }
    for (const piece of pieces) out.push(piece);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Fetch                                                               */
/* ------------------------------------------------------------------ */

async function fetchSource(source) {
  try {
    const response = await fetch(source.url, {
      signal: AbortSignal.timeout(30000),
      headers: { 'user-agent': 'intel-system-net-intel-builder (+build script)' },
      redirect: 'follow',
    });
    if (!response.ok) {
      return { source, ok: false, httpStatus: response.status, intervals: [], rejected: 0 };
    }
    const text = await response.text();
    const parsed = parseFeedBody(text);
    return {
      source,
      ok: true,
      httpStatus: response.status,
      intervals: parsed.intervals,
      rejected: parsed.rejected,
    };
  } catch (error) {
    return {
      source,
      ok: false,
      httpStatus: error && typeof error === 'object' && 'status' in error ? error.status : 0,
      intervals: [],
      rejected: 0,
    };
  }
}

/* ------------------------------------------------------------------ */
/* Merge                                                               */
/* ------------------------------------------------------------------ */

/**
 * Merge raw per-source intervals into one sorted, non-overlapping table.
 * Overlaps OR their flags; adjacent intervals merge only when flags are identical.
 */
function mergeIntervals(raw) {
  const sorted = raw
    .filter((entry) => (entry.flags & FLAG_ALL_MASK) !== 0)
    .sort((a, b) => a.s - b.s || a.e - b.e);
  const merged = [];
  for (const entry of sorted) {
    const last = merged.length > 0 ? merged[merged.length - 1] : null;
    if (last !== null && entry.s <= last.e) {
      last.e = Math.max(last.e, entry.e);
      last.flags = (last.flags | entry.flags) & FLAG_ALL_MASK;
    } else if (
      last !== null &&
      entry.s === last.e + 1 &&
      last.flags === entry.flags
    ) {
      last.e = entry.e; // adjacent with identical flags: safe to join
    } else {
      merged.push({ s: entry.s, e: entry.e, flags: entry.flags & FLAG_ALL_MASK });
    }
  }
  return merged;
}

/* ------------------------------------------------------------------ */
/* Encoding (varint + base64)                                          */
/* ------------------------------------------------------------------ */

function varintPush(value, out) {
  let v = value >>> 0;
  while (v > 0x7f) {
    out.push((v & 0x7f) | 0x80);
    v >>>= 7;
  }
  out.push(v);
}

/** Delta+varint encode: per interval push varint(gap from previous end) and varint(width). */
function encodeIntervals(merged) {
  const stream = [];
  let prevEndPlusOne = 0;
  for (const entry of merged) {
    const gap = (entry.s - prevEndPlusOne) >>> 0;
    varintPush(gap, stream);
    varintPush((entry.e - entry.s) >>> 0, stream);
    prevEndPlusOne = entry.e + 1;
  }
  const flags = new Uint8Array(merged.length);
  for (let i = 0; i < merged.length; i += 1) flags[i] = merged[i].flags;
  return {
    streamB64: Buffer.from(new Uint8Array(stream)).toString('base64'),
    flagsB64: Buffer.from(flags).toString('base64'),
  };
}

function base64LineWrap(b64, width = 100) {
  const lines = [];
  for (let i = 0; i < b64.length; i += width) lines.push(`  '${b64.slice(i, i + width)}'`);
  return lines.join(',\n');
}

/* ------------------------------------------------------------------ */
/* Generated module template                                           */
/* ------------------------------------------------------------------ */

function renderModule(meta, streamB64, flagsB64) {
  return `/* eslint-disable */
/**
 * GENERATED FILE — do not edit by hand. Regenerate with: node scripts/build-net-intel.mjs
 *
 * Build-time CIDR network-intelligence table: a sorted list of non-overlapping IPv4
 * intervals with per-interval flag bits (constants come from ./networkTruth).
 *
 * Flag bits: VPN=${meta.legend.VPN} DATACENTER=${meta.legend.DATACENTER} PROXY=${meta.legend.PROXY} (reserved) TOR=${meta.legend.TOR} BAD_IP=${meta.legend.BAD_IP}
 *
 * The table is compiled at build time from public feeds (see scripts/build-net-intel.mjs for
 * the exact sources, HTTP statuses and counts). This module is PURE: the base64 + varint
 * payloads below are decoded once at import with zero I/O, so importing it is safe in the
 * Worker, on the server and in the browser.
 *
 * Semantics: netLookup(ip) === 0 means "unlisted / no data", NEVER "verified clean".
 * Public DNS resolvers (8.8.8.8, 8.8.4.4, 1.1.1.1, 9.9.9.9, 208.67.222.222) and CGNAT
 * (100.64.0.0/10) never carry the BAD_IP/PROXY bits.
 */

import {
  NET_FLAG_VPN,
  NET_FLAG_DATACENTER,
  NET_FLAG_PROXY,
  NET_FLAG_TOR,
  NET_FLAG_BAD_IP,
} from './networkTruth';

export { NET_FLAG_VPN, NET_FLAG_DATACENTER, NET_FLAG_PROXY, NET_FLAG_TOR, NET_FLAG_BAD_IP };

const B64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const B64_LOOKUP: number[] = (() => {
  const table = new Array<number>(128).fill(-1);
  for (let i = 0; i < B64_ALPHABET.length; i += 1) table[B64_ALPHABET.charCodeAt(i)] = i;
  table['-'.charCodeAt(0)] = 62; // tolerate URL-safe variants
  table['_'.charCodeAt(0)] = 63;
  return table;
})();

/** Dependency-free base64 decoder (Node, Workers and browsers). Pure. */
function b64ToBytes(text: string): Uint8Array {
  const clean = text.replace(/=+$/, '');
  const byteLength = Math.floor((clean.length * 6) / 8);
  const out = new Uint8Array(Math.max(0, byteLength));
  let outIndex = 0;
  let buffer = 0;
  let bits = 0;
  for (let i = 0; i < clean.length; i += 1) {
    const code = B64_LOOKUP[clean.charCodeAt(i)];
    if (code === undefined || code < 0) continue;
    buffer = (buffer << 6) | code;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[outIndex] = (buffer >>> bits) & 0xff;
      outIndex += 1;
    }
  }
  return out;
}

const INTERVAL_STREAM: Uint8Array = b64ToBytes([
${base64LineWrap(streamB64)}
].join(''));
const FLAG_BYTES: Uint8Array = b64ToBytes([
${base64LineWrap(flagsB64)}
].join(''));

function decodeIntervals(stream: Uint8Array, flagBytes: Uint8Array): {
  starts: Uint32Array;
  ends: Uint32Array;
  flags: Uint8Array;
} {
  const count = flagBytes.length;
  const starts = new Uint32Array(count);
  const ends = new Uint32Array(count);
  let pos = 0;
  let prevEndPlusOne = 0;
  for (let i = 0; i < count; i += 1) {
    let gap = 0;
    let shift = 0;
    for (;;) {
      const byte = stream[pos];
      pos += 1;
      gap = (gap | ((byte & 0x7f) << shift)) >>> 0;
      shift += 7;
      if ((byte & 0x80) === 0) break;
    }
    let width = 0;
    shift = 0;
    for (;;) {
      const byte = stream[pos];
      pos += 1;
      width = (width | ((byte & 0x7f) << shift)) >>> 0;
      shift += 7;
      if ((byte & 0x80) === 0) break;
    }
    const start = (prevEndPlusOne + gap) >>> 0;
    const end = (start + width) >>> 0;
    starts[i] = start;
    ends[i] = end;
    prevEndPlusOne = end + 1;
  }
  return { starts, ends, flags: flagBytes };
}

const DECODED = decodeIntervals(INTERVAL_STREAM, FLAG_BYTES);

/** Interval start addresses (sorted ascending). */
export const NET_STARTS: Uint32Array = DECODED.starts;
/** Interval end addresses (inclusive, sorted ascending, never overlapping NET_STARTS). */
export const NET_ENDS: Uint32Array = DECODED.ends;
/** Per-interval flag bits (VPN | DATACENTER | PROXY | TOR | BAD_IP). */
export const NET_FLAGS: Uint8Array = DECODED.flags;

/** Parse a dotted-quad IPv4 string to a uint32. Rejects octal-style leading zeros. Pure. */
export function ipv4ToUint32(ip: string): number | null {
  if (typeof ip !== 'string') return null;
  const trimmed = ip.trim();
  const match = /^(\\d{1,3})\\.(\\d{1,3})\\.(\\d{1,3})\\.(\\d{1,3})$/.exec(trimmed);
  if (match === null) return null;
  let value = 0;
  for (let i = 1; i <= 4; i += 1) {
    const part = match[i];
    if (part.length > 1 && part[0] === '0') return null;
    const octet = Number(part);
    if (!Number.isInteger(octet) || octet < 0 || octet > 255) return null;
    value = value * 256 + octet;
  }
  return value >>> 0;
}

/**
 * Binary search over an explicitly supplied interval table (the injection seam used by
 * tests and by {@link netLookup}). Returns the interval's flag bits, or 0 when the IP is
 * unlisted, malformed or out of table coverage. Pure and total.
 */
export function netLookupIn(
  ip: string,
  starts: Uint32Array,
  ends: Uint32Array,
  flags: Uint8Array,
): number {
  const value = ipv4ToUint32(ip);
  if (value === null) return 0;
  let lo = 0;
  let hi = starts.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const start = starts[mid];
    if (value < start) {
      hi = mid - 1;
      continue;
    }
    if (value > ends[mid]) {
      lo = mid + 1;
      continue;
    }
    return flags[mid];
  }
  return 0;
}

/** Lookup against the built-in generated table. 0 = unlisted / no data, never "clean". */
export function netLookup(ip: string): number {
  try {
    return netLookupIn(ip, NET_STARTS, NET_ENDS, NET_FLAGS);
  } catch {
    return 0;
  }
}

/** Provenance of one compiled feed. */
export interface NetIntelSourceMeta {
  id: string;
  url: string;
  /** HTTP status at build time; 0 means a network-level failure (source skipped). */
  httpStatus: number;
  /** Raw parsed CIDR/IP entries from this source before merging. */
  parsedIntervals: number;
  /** True when the feed failed and was skipped (build continues without it). */
  skipped: boolean;
}

export interface NetIntelMeta {
  generatedAtUtc: string;
  /** Number of merged non-overlapping intervals (= NET_STARTS.length). */
  intervalCount: number;
  sources: NetIntelSourceMeta[];
  exclusions: {
    publicDnsResolvers: string[];
    cgnatCidr: string;
    note: string;
  };
  legend: string;
}

export const NET_INTEL_META: NetIntelMeta = ${JSON.stringify(meta, null, 2)};
`;
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

async function main() {
  console.log('build-net-intel: fetching sources...');
  const results = [];
  for (const source of SOURCES) {
    const result = await fetchSource(source);
    results.push(result);
    console.log(
      `  ${result.source.id}: HTTP ${result.httpStatus} — ${result.ok ? `${result.intervals.length} intervals (${result.rejected} rejected)` : 'SKIPPED'}`,
    );
  }

  const exclusions = [
    ...EXCLUDED_DNS_RESOLVERS.map((ip) => {
      const v = ipv4ToUint32(ip);
      if (v === null) throw new Error(`bad exclusion IP ${ip}`);
      return { s: v, e: v };
    }),
    (() => {
      const interval = cidrToInterval(EXCLUDED_CGNAT.cidr);
      if (interval === null) throw new Error('bad CGNAT exclusion');
      return interval;
    })(),
  ];

  const raw = [];
  let excludedIntervalCount = 0;
  for (const result of results) {
    if (!result.ok || result.intervals.length === 0) continue;
    if ((result.source.flag & EXCLUDED_FLAG_MASK) !== 0) {
      const kept = subtractExclusions(result.intervals, exclusions);
      excludedIntervalCount += result.intervals.length - kept.length;
      for (const interval of kept) raw.push({ s: interval.s, e: interval.e, flags: result.source.flag });
    } else {
      for (const interval of result.intervals) raw.push({ s: interval.s, e: interval.e, flags: result.source.flag });
    }
  }
  if (excludedIntervalCount > 0) {
    console.log(`  exclusions: removed ${excludedIntervalCount} BAD_IP/PROXY intervals (DNS resolvers + CGNAT)`);
  }

  const merged = mergeIntervals(raw);
  // Post-merge validation: sorted, non-overlapping, flag bits within the known mask.
  for (let i = 0; i < merged.length; i += 1) {
    const entry = merged[i];
    if (entry.s > entry.e) throw new Error(`inverted interval at index ${i}`);
    if (i > 0) {
      const prev = merged[i - 1];
      if (entry.s <= prev.e) throw new Error(`overlap at index ${i} (${entry.s} <= ${prev.e})`);
    }
    if ((entry.flags & ~FLAG_ALL_MASK) !== 0) throw new Error(`flag out of mask at index ${i}`);
  }

  const encoded = encodeIntervals(merged);
  const loadedSources = results.filter((r) => r.ok);
  const meta = {
    generatedAtUtc: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
    intervalCount: merged.length,
    sources: results.map((r) => ({
      id: r.source.id,
      url: r.source.url,
      httpStatus: r.httpStatus,
      parsedIntervals: r.intervals.length,
      skipped: !r.ok,
    })),
    exclusions: {
      publicDnsResolvers: EXCLUDED_DNS_RESOLVERS,
      cgnatCidr: EXCLUDED_CGNAT.cidr,
      note:
        'Excluded from BAD_IP/PROXY flags only (VPN/DC/TOR evidence unaffected): shared DNS resolvers and CGNAT are shared infrastructure, not client proxy egress.',
    },
    legend: {
      VPN: '1',
      DATACENTER: '2',
      PROXY: '4',
      TOR: '8',
      BAD_IP: '16',
    },
    note:
      'ipsum level 3 = IPs reported >= 3 times (BAD_IP). Tor exits are exact /32s. PROXY bit reserved (no current feed).',
    // (extra keys are fine; keep meta JSON stable and human-readable)
  };
  if (loadedSources.length === 0) {
    console.log('  WARNING: all sources failed; emitting an EMPTY table (netLookup always 0).');
  }

  const moduleSource = renderModule(meta, encoded.streamB64, encoded.flagsB64);
  await writeFile(OUTPUT_FILE, moduleSource, 'utf8');
  const kb = Buffer.byteLength(moduleSource, 'utf8') / 1024;
  console.log(
    `\nbuild-net-intel: ${merged.length} merged intervals from ${loadedSources.length}/${SOURCES.length} sources -> ${path.relative(ROOT, OUTPUT_FILE)} (${kb.toFixed(1)} KB)`,
  );
  const flagTotals = { vpn: 0, dc: 0, tor: 0, badIp: 0, proxy: 0 };
  for (const entry of merged) {
    if (entry.flags & FLAG_VPN) flagTotals.vpn += 1;
    if (entry.flags & FLAG_DC) flagTotals.dc += 1;
    if (entry.flags & FLAG_TOR) flagTotals.tor += 1;
    if (entry.flags & FLAG_BAD_IP) flagTotals.badIp += 1;
    if (entry.flags & FLAG_PROXY) flagTotals.proxy += 1;
  }
  console.log(
    `  intervals carrying: VPN=${flagTotals.vpn} DC=${flagTotals.dc} TOR=${flagTotals.tor} BAD_IP=${flagTotals.badIp} PROXY=${flagTotals.proxy}`,
  );
}

main().catch((error) => {
  console.error('build-net-intel failed:', error);
  process.exitCode = 1;
});
