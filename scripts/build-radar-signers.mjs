#!/usr/bin/env node
/**
 * Build-time Cloudflare Radar Web Bot Auth signer compiler.
 *
 *   node scripts/build-radar-signers.mjs [--force]
 *   npm run sync:radar          # this script followed by `npm run build`
 *
 * Reads the Cloudflare Radar bot catalogue (GET /client/v4/radar/bots?limit=100&offset=N),
 * fetches each bot's detail record (GET /client/v4/radar/bots/{slug}) with bounded concurrency,
 * keeps only bots with a valid public HTTPS `signatureAgentUrl`, canonicalizes that URL into a
 * trust scope, fetches the agent's JWKS directory at build time, and emits
 * src/lib/radarWbaSigners.ts as a PURE, zero-I/O module exporting:
 *   - RADAR_WBA_SIGNERS (sorted by agentId)
 *   - RADAR_AGENT_META  (id, slug, name, operator, kind, category, canonicalCategory,
 *                        userAgentPatterns)
 *
 * SAFETY / SKIP CONTRACT
 * - CLOUDFLARE_API_TOKEN is required. If it is missing, or the token lacks Radar access,
 *   the script prints an actionable warning, exits 0 and NEVER writes the output file. The
 *   reviewed placeholder in src/lib/radarWbaSigners.ts therefore stays intact.
 * - Atomic guard: the output is never overwritten when the new signer count is zero, or when
 *   it drops by more than 50% against the existing file, unless --force is passed.
 * - A temporarily unreachable JWKS directory yields `keys: []` for that signer; it never
 *   aborts the build. Only the API catalogue itself is fatal (and even then no file is written).
 *
 * Conventions mirror scripts/build-net-intel.mjs (ROOT resolution, per-source logging, one
 * generated pure module, failure-is-skipped behavior for individual remote resources).
 */

import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { isIP } from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT_FILE = path.join(ROOT, 'src', 'lib', 'radarWbaSigners.ts');

/* --- API / fetch constants --------------------------------------------------------------- */
const API_BASE = 'https://api.cloudflare.com/client/v4';
const BOTS_ENDPOINT = `${API_BASE}/radar/bots`;
const PAGE_SIZE = 100;
const MAX_PAGES = 100; // hard ceiling: 10k bots, protects against a broken paginator
const DETAIL_CONCURRENCY = 6; // bounded concurrency for /radar/bots/{slug}
const DIRECTORY_CONCURRENCY = 6; // same bound for the build-time JWKS fetches
const API_TIMEOUT_MS = 30_000;
const DIRECTORY_TIMEOUT_MS = 5_000;
const DIRECTORY_MAX_BYTES = 128 * 1024;
const MAX_REDIRECTS = 5;
const MAX_RETRIES = 6;
const USER_AGENT = 'intel-system-radar-signer-builder (+build script)';
const DIRECTORY_ACCEPT = 'application/jwk-set+json, application/json;q=0.9, */*;q=0.1';
const WELL_KNOWN_PATH = '/.well-known/http-message-signatures-directory';

/**
 * Radar category -> canonical AgentCategory taxonomy (src/lib/agentRegistry.ts).
 * Unknown / deprecated Radar categories fall back by `kind` (see mapCanonicalCategory):
 * a signed AGENT is conservatively 'ai_agent', a signed BOT is 'autonomous_agent'.
 * 'spoofed' and 'policy_token' are deliberately never produced from Radar data.
 */
const CATEGORY_MAP = Object.freeze({
  SEARCH_ENGINE_CRAWLER: 'search_crawler',
  AGGREGATOR: 'search_crawler',
  PAGE_PREVIEW: 'link_preview',
  FEED_FETCHER: 'link_preview',
  ARCHIVER: 'archiver',
  AI_CRAWLER: 'ai_crawler',
  ACADEMIC_RESEARCH: 'ai_crawler',
  AI_SEARCH: 'ai_search',
  AI_ASSISTANT: 'ai_assistant',
  AI_AGENT: 'ai_agent',
  AI_BROWSER: 'ai_browser',
  BROWSER_AUTOMATION: 'browser_automation',
  AUTONOMOUS_AGENT: 'autonomous_agent',
});

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Retry-After (seconds or HTTP-date) wins; otherwise exponential backoff, capped. */
function retryDelayMs(retryAfter, attempt) {
  const exponential = Math.min(1000 * 2 ** attempt, 30_000);
  if (typeof retryAfter === 'string' && retryAfter.trim()) {
    const seconds = Number(retryAfter.trim());
    if (Number.isFinite(seconds) && seconds >= 0) {
      return Math.min(Math.max(Math.round(seconds * 1000), exponential), 60_000);
    }
    const date = Date.parse(retryAfter);
    if (Number.isFinite(date)) return Math.min(Math.max(date - Date.now(), 0), 60_000);
  }
  return exponential;
}

/** Generic worker pool: never more than `limit` tasks in flight, stable result order. */
async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index], index);
    }
  });
  await Promise.all(runners);
  return results;
}

/* ------------------------------------------------------------------ */
/* URL / SSRF safety                                                   */
/* ------------------------------------------------------------------ */

function isPrivateIpv4(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true; // this/loopback/private
  if (a === 169 && b === 254) return true; // link-local
  if (a === 172 && b >= 16 && b <= 31) return true; // private
  if (a === 192 && b === 168) return true; // private
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
  if (a === 192 && b === 0) return true; // IETF protocol assignments / documentation
  if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
  if (a >= 224) return true; // multicast + reserved
  return false;
}

function isPrivateIpv6(host) {
  if (host === '::' || host === '::1') return true; // unspecified / loopback
  const mapped4 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(host);
  if (mapped4) return isPrivateIpv4(mapped4[1]);
  const mapped6 = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(host);
  if (mapped6) {
    const hi = parseInt(mapped6[1], 16);
    const lo = parseInt(mapped6[2], 16);
    return isPrivateIpv4(`${hi >> 8}.${hi & 0xff}.${lo >> 8}.${lo & 0xff}`);
  }
  const first = parseInt(host.split(':')[0] || '0', 16);
  if (!Number.isFinite(first)) return true;
  if ((first & 0xfe00) === 0xfc00) return true; // ULA fc00::/7
  if ((first & 0xffc0) === 0xfe80) return true; // link-local fe80::/10
  return false;
}

/** Reject localhost, special-use names and every private/reserved IP literal. */
function isPrivateHost(rawHost) {
  let host = String(rawHost || '').toLowerCase();
  if (host.startsWith('[') && host.endsWith(']')) host = host.slice(1, -1);
  host = host.replace(/\.$/, '');
  if (!host) return true;
  if (host === 'localhost' || host.endsWith('.localhost')) return true;
  if (host.endsWith('.local') || host.endsWith('.internal')) return true;
  const version = isIP(host);
  if (version === 4) return isPrivateIpv4(host);
  if (version === 6) return isPrivateIpv6(host);
  return false;
}

/** Parse a public HTTPS URL: no credentials, no fragment, no private/special host. */
function parseSafeUrl(raw) {
  try {
    const url = new URL(String(raw));
    if (url.protocol !== 'https:') return null;
    if (url.username || url.password) return null;
    if (url.hash) return null;
    if (!url.hostname || isPrivateHost(url.hostname)) return null;
    return url;
  } catch {
    return null;
  }
}

/**
 * Canonicalize a signatureAgentUrl.
 * - origin '/' or the exact well-known path => domain_well_known (directory under that origin).
 * - any explicit path                       => exact_uri; NEVER append well-known to a path URL.
 */
function canonicalizeAgent(rawUrl) {
  const url = parseSafeUrl(rawUrl);
  if (!url) return null;
  const origin = url.origin.toLowerCase();
  const pathname = url.pathname.replace(/\/+$/, '');
  if (pathname === '' || pathname === WELL_KNOWN_PATH) {
    return {
      trustScope: 'domain_well_known',
      canonicalAgentUri: origin,
      directoryUrl: `${origin}${WELL_KNOWN_PATH}`,
      directoryHosts: [url.hostname.toLowerCase()],
    };
  }
  return {
    trustScope: 'exact_uri',
    canonicalAgentUri: `${origin}${pathname}`,
    directoryUrl: url.toString(), // exact URL, including query; fragments were rejected above
    directoryHosts: [],
  };
}

/* ------------------------------------------------------------------ */
/* Cloudflare Radar API                                                */
/* ------------------------------------------------------------------ */

async function fetchJson(url, token) {
  for (let attempt = 0; attempt < MAX_RETRIES; attempt += 1) {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
        'user-agent': USER_AGENT,
      },
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
      redirect: 'follow',
    });
    if (response.status === 429 && attempt < MAX_RETRIES - 1) {
      const delay = retryDelayMs(response.headers.get('retry-after'), attempt);
      console.log(`  429 on ${url} — backing off ${delay}ms (attempt ${attempt + 2}/${MAX_RETRIES})`);
      await sleep(delay);
      continue;
    }
    let json = null;
    try {
      json = await response.json();
    } catch {
      json = null;
    }
    return { response, json };
  }
  throw new Error(`unreachable retry loop for ${url}`);
}

/** Paginate the catalogue. Returns { accessDenied } when the token cannot read Radar. */
async function fetchBotList(token) {
  const bySlug = new Map();
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const offset = page * PAGE_SIZE;
    const url = `${BOTS_ENDPOINT}?limit=${PAGE_SIZE}&offset=${offset}`;
    const { response, json } = await fetchJson(url, token);
    // A Radar permission problem is a SKIP, not a build failure: never rewrite the module.
    if (response.status === 401 || response.status === 403 || (json && json.success === false)) {
      return { accessDenied: true, status: response.status, errors: json && json.errors };
    }
    if (!response.ok) throw new Error(`Radar bot list HTTP ${response.status} at offset ${offset}`);
    const bots = json && json.result && json.result.bots;
    if (!Array.isArray(bots)) throw new Error('Radar bot list response missing result.bots');
    for (const bot of bots) {
      if (!bot || typeof bot.slug !== 'string' || !bot.slug) continue;
      if (!bySlug.has(bot.slug)) bySlug.set(bot.slug, bot);
    }
    const total = json && json.result_info && json.result_info.total;
    if (bots.length < PAGE_SIZE || (Number.isFinite(total) && bySlug.size >= total)) break;
  }
  return { accessDenied: false, bots: [...bySlug.values()] };
}

async function fetchBotDetail(slug, token) {
  const url = `${BOTS_ENDPOINT}/${encodeURIComponent(slug)}`;
  const { response, json } = await fetchJson(url, token);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  if (!json || json.success === false) throw new Error('API success=false');
  const bot = json && json.result && (json.result.bot || json.result);
  if (!bot || typeof bot !== 'object') throw new Error('missing result.bot');
  return bot;
}

/* ------------------------------------------------------------------ */
/* Category / metadata mapping                                         */
/* ------------------------------------------------------------------ */

function mapCanonicalCategory(bot) {
  const tryMap = (value) => {
    if (typeof value !== 'string') return null;
    const key = value.trim().toUpperCase().replace(/[\s-]+/g, '_');
    return Object.prototype.hasOwnProperty.call(CATEGORY_MAP, key) ? CATEGORY_MAP[key] : null;
  };
  if (Array.isArray(bot.categories)) {
    for (const value of bot.categories) {
      const mapped = tryMap(value);
      if (mapped) return mapped;
    }
  }
  const single = tryMap(bot.category);
  if (single) return single;
  // Deprecated / unknown Radar categories: keep a conservative, valid AgentCategory.
  return typeof bot.kind === 'string' && bot.kind.toUpperCase() === 'BOT'
    ? 'autonomous_agent'
    : 'ai_agent';
}

function rawCategory(bot) {
  if (typeof bot.category === 'string' && bot.category) return bot.category;
  if (Array.isArray(bot.categories)) {
    const first = bot.categories.find((value) => typeof value === 'string' && value);
    if (first) return first;
  }
  return 'OTHER';
}

function normalizeAgentId(slug) {
  const id = String(slug || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return id || 'radar_agent';
}

function asStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((item) => typeof item === 'string' && item).map((item) => item);
}

/* ------------------------------------------------------------------ */
/* Build-time JWKS directory fetch + RFC 7638 thumbprints              */
/* ------------------------------------------------------------------ */

/** Read a body with a hard byte cap (128 KB) and manual, SSRF-checked redirects. */
async function fetchDirectoryBody(directoryUrl) {
  let current = directoryUrl;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const url = parseSafeUrl(current);
    if (!url) return { ok: false, reason: 'unsafe_directory_url' };
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: DIRECTORY_ACCEPT, 'user-agent': USER_AGENT },
      signal: AbortSignal.timeout(DIRECTORY_TIMEOUT_MS),
      redirect: 'manual',
    });
    if (response.status >= 300 && response.status < 400 && response.headers.get('location')) {
      current = new URL(response.headers.get('location'), url).toString();
      continue; // every hop is re-validated by parseSafeUrl on the next iteration
    }
    if (!response.ok) return { ok: false, reason: `http_${response.status}` };
    const declaredLength = Number(response.headers.get('content-length'));
    if (Number.isFinite(declaredLength) && declaredLength > DIRECTORY_MAX_BYTES) {
      return { ok: false, reason: 'too_large' };
    }
    const reader = response.body && typeof response.body.getReader === 'function'
      ? response.body.getReader()
      : null;
    if (!reader) return { ok: false, reason: 'no_body' };
    const chunks = [];
    let total = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > DIRECTORY_MAX_BYTES) {
          await reader.cancel();
          return { ok: false, reason: 'too_large' };
        }
        chunks.push(Buffer.from(value));
      }
    } finally {
      reader.releaseLock();
    }
    return { ok: true, body: Buffer.concat(chunks).toString('utf8') };
  }
  return { ok: false, reason: 'too_many_redirects' };
}

/** Canonical RFC 7638 JWK thumbprint: base64url(SHA-256(canonical member JSON)), no padding. */
function rfc7638Thumbprint(key) {
  const canonical = key.kty === 'OKP'
    ? JSON.stringify({ crv: key.crv, kty: 'OKP', x: key.x }) // lexicographic: crv, kty, x
    : JSON.stringify({ e: key.e, kty: 'RSA', n: key.n }); // lexicographic: e, kty, n
  return createHash('sha256').update(canonical, 'utf8').digest('base64url');
}

function isBase64Url(value) {
  return typeof value === 'string' && /^[A-Za-z0-9_-]+$/.test(value);
}

/** Parse a JWKS document. Only OKP/Ed25519 (EdDSA) and RSA (PS512) keys are retained. */
function parseJwks(body) {
  const json = JSON.parse(body);
  if (!json || !Array.isArray(json.keys)) return [];
  const out = [];
  const seenJkt = new Set();
  for (const candidate of json.keys) {
    if (!candidate || typeof candidate !== 'object') continue;
    let key = null;
    if (candidate.kty === 'OKP') {
      const { crv, x, alg } = candidate;
      if (crv !== 'Ed25519') continue;
      if (alg !== undefined && alg !== 'EdDSA') continue;
      if (!isBase64Url(x) || x.length !== 43) continue; // 32 raw bytes => 43 base64url chars
      key = { kty: 'OKP', crv: 'Ed25519', x, alg: 'EdDSA' };
    } else if (candidate.kty === 'RSA') {
      const { n, e, alg } = candidate;
      if (alg !== undefined && alg !== 'PS512') continue;
      if (!isBase64Url(n) || !isBase64Url(e)) continue;
      key = { kty: 'RSA', n, e, alg: 'PS512' };
    }
    if (!key) continue;
    if (typeof candidate.kid === 'string' && candidate.kid) key.kid = candidate.kid;
    if (Number.isFinite(candidate.nbf)) key.nbf = candidate.nbf;
    if (Number.isFinite(candidate.exp)) key.exp = candidate.exp;
    key.jkt = rfc7638Thumbprint(key);
    if (seenJkt.has(key.jkt)) continue;
    seenJkt.add(key.jkt);
    out.push(key);
  }
  return out;
}

/** A temporarily unreachable directory records keys: [] and never throws. */
async function fetchDirectoryKeys(directoryUrl) {
  try {
    const fetched = await fetchDirectoryBody(directoryUrl);
    if (!fetched.ok) {
      console.log(`    directory ${directoryUrl}: ${fetched.reason} — recording keys: []`);
      return [];
    }
    const keys = parseJwks(fetched.body);
    console.log(`    directory ${directoryUrl}: ${keys.length} key(s)`);
    return keys;
  } catch (error) {
    console.log(`    directory ${directoryUrl}: unavailable (${describeError(error)}) — recording keys: []`);
    return [];
  }
}

function describeError(error) {
  if (error && typeof error === 'object' && typeof error.message === 'string') return error.message;
  return String(error);
}

/* ------------------------------------------------------------------ */
/* Atomic guard + generated module                                     */
/* ------------------------------------------------------------------ */

/** Count signers in the currently committed module without executing it. */
async function existingSignerCount() {
  try {
    const text = await readFile(OUTPUT_FILE, 'utf8');
    return (text.match(/\bagentId:\s*'/g) || []).length;
  } catch {
    return 0;
  }
}

function renderModule(signers, meta, generatedAtUtc) {
  return `/* eslint-disable */
/**
 * GENERATED FILE — do not edit by hand. Regenerate with: npm run sync:radar
 *
 * Build-time Cloudflare Radar Web Bot Auth signer table (synced ${generatedAtUtc}).
 * Produced by scripts/build-radar-signers.mjs from the Radar bots catalogue; each signer's
 * JWKS directory was fetched at build time. This module is PURE: no I/O, no platform APIs,
 * safe to import from the Worker, the server and the browser.
 *
 * TRUST MODEL
 * - Only bots publishing a valid public HTTPS signatureAgentUrl are included.
 * - domain_well_known: the agent URL was an origin (or the exact well-known path); the
 *   directory is that origin's /.well-known/http-message-signatures-directory.
 * - exact_uri: the agent URL had an explicit path; that exact URL is the directory. A
 *   well-known path is never appended to a path URL.
 * - keys: [] means the directory was temporarily unreachable or had no acceptable keys at
 *   sync time, NOT that the agent is untrusted. Absence of data is never proof of identity.
 * - Categories are mapped into the canonical AgentCategory taxonomy from ./agentRegistry.
 */
import type { AgentCategory } from './agentRegistry';

export type RadarTrustScope = 'domain_well_known' | 'exact_uri';

/** Minimal build-time JWK: RFC 7638 thumbprint plus only the members needed for verification. */
export interface RadarSignerKey {
  kty: 'OKP' | 'RSA';
  crv?: 'Ed25519';
  x?: string;
  n?: string;
  e?: string;
  kid?: string;
  jkt: string;
  alg?: 'EdDSA' | 'PS512';
  nbf?: number;
  exp?: number;
}

export interface RadarWbaSigner {
  agentId: string;
  operator: string;
  trustScope: RadarTrustScope;
  canonicalAgentUri: string;
  directoryUrl: string;
  directoryHosts: readonly string[];
  category: AgentCategory;
  keys: readonly RadarSignerKey[];
}

export interface RadarAgentMeta {
  id: string;
  slug: string;
  name: string;
  operator: string;
  kind: string;
  category: string;
  canonicalCategory: AgentCategory;
  userAgentPatterns: readonly string[];
}

/**
 * Radar-derived Web Bot Auth signers, sorted by agentId.
 *
 * Emitted as one JSON.parse'd string rather than thousands of object-literal tokens: V8
 * evaluates this at module startup, and a multi-thousand-entry literal exceeds the Workers
 * startup CPU budget (error 10021) once the catalogue grows into the hundreds.
 */
export const RADAR_WBA_SIGNERS: readonly RadarWbaSigner[] = JSON.parse(
  ${JSON.stringify(JSON.stringify(signers))}
) as RadarWbaSigner[];

/** Source metadata for the same agents, sorted by id. Same startup-CPU rationale. */
export const RADAR_AGENT_META: readonly RadarAgentMeta[] = JSON.parse(
  ${JSON.stringify(JSON.stringify(meta))}
) as RadarAgentMeta[];
`;
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

async function main() {
  const force = process.argv.includes('--force');
  const token = (process.env.CLOUDFLARE_API_TOKEN || '').trim();

  if (!token) {
    console.log('build-radar-signers: SKIP — CLOUDFLARE_API_TOKEN is not set.');
    console.log('  Create a Cloudflare API token with Radar read access (Bots read / "User Details Read")');
    console.log('  at https://dash.cloudflare.com/profile/api-tokens, export CLOUDFLARE_API_TOKEN,');
    console.log('  then re-run: npm run sync:radar');
    console.log('  Left src/lib/radarWbaSigners.ts untouched (reviewed placeholder retained).');
    return;
  }

  console.log('build-radar-signers: fetching Cloudflare Radar bot catalogue...');
  const list = await fetchBotList(token);
  if (list.accessDenied) {
    console.log(`build-radar-signers: SKIP — token lacks Cloudflare Radar access (HTTP ${list.status}).`);
    console.log('  Grant the token Radar: Bots read permission (or "User Details Read"), or create a');
    console.log('  new token at https://dash.cloudflare.com/profile/api-tokens, export');
    console.log('  CLOUDFLARE_API_TOKEN, then re-run: npm run sync:radar');
    if (list.errors) console.log(`  API errors: ${JSON.stringify(list.errors)}`);
    console.log('  Left src/lib/radarWbaSigners.ts untouched (reviewed placeholder retained).');
    return;
  }
  console.log(`  catalogue: ${list.bots.length} bot(s)`);

  // Detail records carry signatureAgentUrl; fetch them with bounded concurrency (max 6).
  const details = await mapWithConcurrency(list.bots, DETAIL_CONCURRENCY, async (bot) => {
    try {
      return await fetchBotDetail(bot.slug, token);
    } catch (error) {
      console.log(`  ${bot.slug}: detail unavailable (${describeError(error)}) — skipped`);
      return null;
    }
  });

  const signers = [];
  const meta = [];
  const seenIds = new Set();
  for (const detail of details) {
    if (!detail || typeof detail.signatureAgentUrl !== 'string' || !detail.signatureAgentUrl) continue;
    const canonical = canonicalizeAgent(detail.signatureAgentUrl);
    if (!canonical) {
      console.log(`  ${detail.slug}: rejected signatureAgentUrl ${detail.signatureAgentUrl}`);
      continue;
    }
    const agentId = normalizeAgentId(detail.slug);
    if (seenIds.has(agentId)) {
      console.log(`  ${detail.slug}: duplicate agentId ${agentId} — skipped`);
      continue;
    }
    seenIds.add(agentId);
    const canonicalCategory = mapCanonicalCategory(detail);
    signers.push({
      agentId,
      operator: typeof detail.operator === 'string' && detail.operator ? detail.operator : 'Unknown',
      ...canonical,
      category: canonicalCategory,
      keys: [],
    });
    meta.push({
      id: agentId,
      slug: String(detail.slug),
      name: typeof detail.name === 'string' && detail.name ? detail.name : String(detail.slug),
      operator: typeof detail.operator === 'string' && detail.operator ? detail.operator : 'Unknown',
      kind: typeof detail.kind === 'string' && detail.kind ? detail.kind : 'AGENT',
      category: rawCategory(detail),
      canonicalCategory,
      userAgentPatterns: asStringArray(detail.userAgentPatterns),
    });
  }

  signers.sort((a, b) => a.agentId.localeCompare(b.agentId));
  meta.sort((a, b) => a.id.localeCompare(b.id));
  console.log(`  signed agents with valid signatureAgentUrl: ${signers.length}`);

  // Build-time JWKS fetch. Unreachable directories become keys: [] without crashing.
  const keySets = await mapWithConcurrency(signers, DIRECTORY_CONCURRENCY, async (signer) =>
    fetchDirectoryKeys(signer.directoryUrl),
  );
  for (let i = 0; i < signers.length; i += 1) signers[i].keys = keySets[i];

  const previousCount = await existingSignerCount();
  if (signers.length === 0 && !force) {
    console.log('build-radar-signers: ABORT — 0 signers produced; refusing to overwrite');
    console.log(`  ${path.relative(ROOT, OUTPUT_FILE)} (use --force to write an empty table).`);
    return;
  }
  if (previousCount > 0 && signers.length < previousCount * 0.5 && !force) {
    console.log(
      `build-radar-signers: ABORT — signer count dropped ${previousCount} -> ${signers.length} (>50%);`,
    );
    console.log('  refusing to overwrite. Review the feed and re-run with --force if intentional.');
    return;
  }

  const generatedAtUtc = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  const moduleSource = renderModule(signers, meta, generatedAtUtc);
  await writeFile(OUTPUT_FILE, moduleSource, 'utf8');
  const kb = Buffer.byteLength(moduleSource, 'utf8') / 1024;
  console.log(
    `\nbuild-radar-signers: ${signers.length} signer(s), ${meta.length} meta record(s) -> ${path.relative(ROOT, OUTPUT_FILE)} (${kb.toFixed(1)} KB)`,
  );
  const keyCount = signers.reduce((sum, signer) => sum + signer.keys.length, 0);
  console.log(`  keys compiled: ${keyCount}; well-known scopes: ${signers.filter((s) => s.trustScope === 'domain_well_known').length}; exact-URI scopes: ${signers.filter((s) => s.trustScope === 'exact_uri').length}`);
}

main().catch((error) => {
  console.error('build-radar-signers failed:', error);
  process.exitCode = 1;
});
