/**
 * Web Bot Auth (RFC 9421 HTTP Message Signatures) verifier facade.
 *
 * ALL cryptographic work is delegated to the vendored, pure helper `src/lib/webBotAuth.ts`:
 * byte-identical RFC 9421 signature base (NO trailing LF), structured-field parsing, RFC 8037
 * keyid thumbprints, ED25519 verification, Signature-Agent legacy / dictionary / direct JWK Set
 * URI support, multi-label signature iteration, and the NEUTRAL / VALID / INVALID tri-state.
 * Nothing in this file re-implements a signature base or a key lookup — that is where the old
 * verifier diverged from the spec (trailing LF, unproven directories, two anchors only).
 *
 * Protocol-01 adjustments owned by this facade:
 *   - operator TRUST ANCHORS (an unverified Signature-Agent is never fetched, so this is also
 *     the SSRF boundary); the RADAR snapshot is merged AFTER the pinned WBA_TRUSTED_SIGNERS
 *     anchors and deduped;
 *   - `trustScope: domain_well_known` (host + origin/well-known) vs `exact_uri` (normalized full
 *     JWK Set URI). An explicit path is ALWAYS exact_uri and never gets a well-known suffix;
 *   - snapshot keys are looked up by (canonicalAgentUri, jwk.kid | RFC 7638 jkt) with JWK
 *     nbf/exp honoured. There is ZERO runtime fetch against a snapshot; a missing key yields
 *     `key_not_in_snapshot` and fails open to IP/edge checks;
 *   - mapping the helper's tri-state outcome onto the legacy `WbaStatus` vocabulary;
 *   - additive proof fields for the server / `composeBotVerdict` to consume;
 *   - a BOUNDED in-memory result cache keyed by a signature nonce. Expiry is lazy on insert —
 *     no Durable Object alarms, no timers, no platform state at import time.
 *
 * Fail-open contract is unchanged: `verifyWebBotAuth` never throws and never rejects a visitor.
 */

import {
  buildSignatureBase as buildHelperSignatureBase,
  directoryUrlFor,
  jwkThumbprint,
  parseSignatureHeaders,
  parseSignatureHeadersMulti,
  verifyWebBotAuthRequest,
  type DirectoryCache,
  type FetchLike,
  type HeaderValue,
  type Jwk,
  type ParsedWebBotAuth,
  type SubtleLike,
  type WebBotAuthOutcome,
} from './webBotAuth';
import { RADAR_WBA_SIGNERS } from './radarWbaSigners';

/* -------------------------------------------------------------------------- */
/* Public types (legacy surface kept, additive fields marked)                  */
/* -------------------------------------------------------------------------- */

/** One key in a trusted, offline JWKS snapshot (RADAR or operator supplied). */
export interface WbaSnapshotKey {
  kty?: string;
  crv?: string;
  /** Ed25519 public key (base64url). RSA-only snapshot entries are skipped at verify time. */
  x?: string;
  kid?: string;
  /** RFC 7638 thumbprint; used as a keyid alias when `kid` is absent (RADAR schema). */
  jkt?: string;
  alg?: string;
  use?: string;
  /** Seconds since epoch; the key is not valid before this time. */
  nbf?: number;
  /** Seconds since epoch; the key is not valid after this time. */
  exp?: number;
}

export interface WbaParsed {
  present: boolean;
  label: string;
  keyId: string;
  tag: string;
  created: number | null;
  expires: number | null;
  covered: string[];
  /** Additive: raw covered identifiers (with `;key="..."`) aligned with `covered`. */
  coveredIdentifiers?: string[];
  rawSignatureInput: string;
  signatureBytes: Uint8Array | null;
  agentHost: string | null;
  agentOrigin: string | null;
  /** Additive: exact Signature-Agent component value used in the signature base. */
  agentComponentValue?: string | null;
  /** Additive: full selected Signature-Agent / JWK Set URI. */
  agentUri?: string | null;
  /** Additive: normalized URI used for exact trust + key scoping. */
  canonicalAgentUri?: string | null;
  agentForm?: 'legacy' | 'dictionary' | null;
  /** Additive: every Signature-Input label in the request. */
  labels?: string[];
  signatureCount?: number;
}

export type WbaStatus =
  | 'verified'
  | 'invalid'
  | 'expired'
  | 'unknown_signer'
  | 'unsupported'
  | 'unavailable'
  | 'absent'
  | 'key_not_in_snapshot';

export interface WbaVerification {
  status: WbaStatus;
  verified: boolean;
  operator: string | null;
  agentId: string | null;
  signerHost: string | null;
  keyId: string | null;
  keySource: 'pinned' | 'directory' | null;
  evidence: string[];
  checkedAtMs: number;
  /* --- additive, non-escalating proof fields for server consumers --- */
  /** Proof reason: `signed-agent` / `verified-agent` / `no_signature` / `<tri-state reason>`. */
  reason?: string | null;
  /** WBA identity grade. A verified ED25519 signature is always `signed`. */
  identity?: 'signed' | 'verified' | 'unknown' | 'spoofed' | null;
  /** How the identity was proven: `rfc9421` / `page_attestation` / `none`. */
  verification_method?: 'rfc9421' | 'signed_agent' | 'page_attestation' | 'none' | null;
  /** Agent category carried by the trust anchor (`ai_agent` / `ai_assistant` / …). */
  category?: string | null;
  /** The helper's tri-state outcome, published verbatim. */
  outcome?: 'NEUTRAL' | 'VALID' | 'INVALID' | null;
  /** Directory / JWK Set URL that supplied the key (additive telemetry). */
  directoryUrl?: string | null;
  /** Additive: normalized agent URI that selected the trust anchor. */
  canonicalAgentUri?: string | null;
  /** Additive: scope of the matched trust anchor. */
  trustScope?: 'domain_well_known' | 'exact_uri' | null;
  /** Additive: full Signature-Agent URI for the matched signature. */
  agentUri?: string | null;
  /** Additive: Signature-Input label that carried the matched signature. */
  matchedLabel?: string | null;
  /** Additive: number of Signature-Input labels presented. */
  signatureCount?: number;
}

export interface WbaTrustedSigner {
  agentId: string;
  operator: string;
  directoryHosts: readonly string[];
  /** Additive: first-party subdomain suffixes (e.g. `.bot.goog`). Never a public suffix. */
  directoryHostSuffixes?: readonly string[];
  /** Additive: category published as a proof field. */
  category?: string;
  pinnedKeyX?: readonly string[];
  pinnedKeyIds?: readonly string[];
  requirePinnedKey?: boolean;
  directoryUrl?: string;
  /** `domain_well_known` (legacy host-based) or `exact_uri` (normalized JWK Set URI). */
  trustScope?: 'domain_well_known' | 'exact_uri';
  /** Required for `exact_uri`; the normalized JWK Set URI this signer is allowed to sign from. */
  canonicalAgentUri?: string;
  /** Offline / pinned JWKS snapshot. When present, NO runtime fetch is performed. */
  keys?: readonly WbaSnapshotKey[];
  /** Alternate JWKS snapshot container. */
  jwks?: { keys?: readonly WbaSnapshotKey[] } | readonly WbaSnapshotKey[];
}

export interface WbaVerifyOptions {
  headers: Record<string, string | string[] | undefined>;
  authority?: string;
  nowMs?: number;
  trust?: readonly WbaTrustedSigner[];
  /** Legacy fetch hook. Return the JWK Set body; include full headers to satisfy the
   * directory Content-Digest + possession-proof checks in `webBotAuth.ts`. Never used for a
   * snapshot-backed signer. */
  fetchDirectory?: (url: string) => Promise<{
    body: string;
    cacheControl?: string;
    headers?: Record<string, string>;
  } | null>;
  /** Legacy directory cache (accepted for API compatibility). */
  cache?: Map<string, { keys: Array<{ crv: string; kty: string; x: string }>; fetchedAtMs: number; expiresAtMs: number }>;
  /** Native helper cache, when a caller wants cross-request key reuse. */
  directoryCache?: DirectoryCache;
  subtle?: SubtleCrypto;
  /** Optional future capability. Defaults off and is NEVER used to fetch in this change. */
  allowTrustedKeyRefresh?: boolean;
}

/**
 * Optional trusted-key refresh flag. Readable by callers but defaults off; this change never
 * fetches a trusted key, so the value is intentionally inert.
 */
export const WBA_ALLOW_TRUSTED_KEY_REFRESH = false;

/* -------------------------------------------------------------------------- */
/* Trust anchors                                                              */
/* -------------------------------------------------------------------------- */

const WELL_KNOWN_SUFFIX = '/.well-known/http-message-signatures-directory';

/**
 * Pinned, operator-maintained first-party Web Bot Auth signers. These eight entries keep their
 * original semantics; the RADAR snapshot is merged after them (see `WBA_TRUSTED_SIGNERS`).
 * Host matching is exact (plus explicitly listed first-party suffixes) — never a cloud ASN.
 */
export const WBA_PINNED_TRUSTED_SIGNERS: readonly WbaTrustedSigner[] = [
  {
    agentId: 'manus_bot',
    operator: 'Manus',
    directoryHosts: ['api.manus.im', 'manus.im', 'manus.ai'],
    trustScope: 'domain_well_known',
    category: 'ai_agent',
    requirePinnedKey: false,
    directoryUrl: 'https://api.manus.im/.well-known/http-message-signatures-directory',
  },
  {
    agentId: 'grok_agent',
    operator: 'xAI',
    directoryHosts: ['cursorusercontent.com'],
    trustScope: 'domain_well_known',
    category: 'ai_agent',
    requirePinnedKey: true,
    pinnedKeyX: ['STDZXOMW-Cg7paRpv_BtjujEHIQVNbzidfjY9M9w6hc'],
    pinnedKeyIds: ['Vuxu4khgzIe0b30Nd6hq2envAuVBFMTDqorSNIUb_Oo'],
    directoryUrl: 'https://cursorusercontent.com/.well-known/http-message-signatures-directory',
  },
  /* --- P0-5 report anchors --- */
  {
    agentId: 'google_agent',
    operator: 'Google',
    // Google publishes a bare-origin Signature-Agent (`https://agent.bot.goog`).
    directoryHosts: ['agent.bot.goog'],
    directoryHostSuffixes: ['.bot.goog'],
    trustScope: 'domain_well_known',
    category: 'ai_agent',
  },
  {
    agentId: 'openai_agent',
    operator: 'OpenAI',
    directoryHosts: ['openai.com', 'chatgpt.com'],
    trustScope: 'domain_well_known',
    category: 'ai_agent',
  },
  {
    agentId: 'anthropic_agent',
    operator: 'Anthropic',
    directoryHosts: ['anthropic.com', 'claude.ai'],
    trustScope: 'domain_well_known',
    category: 'ai_agent',
  },
  {
    agentId: 'cloudflare_agent',
    operator: 'Cloudflare',
    directoryHosts: ['cloudflare.com'],
    trustScope: 'domain_well_known',
    category: 'ai_agent',
  },
  {
    agentId: 'perplexity_agent',
    operator: 'Perplexity',
    directoryHosts: ['perplexity.ai', 'perplexity.com', 'www.perplexity.com'],
    trustScope: 'domain_well_known',
    category: 'ai_agent',
  },
  {
    agentId: 'mistral_agent',
    operator: 'Mistral',
    directoryHosts: ['mistral.ai'],
    trustScope: 'domain_well_known',
    category: 'ai_agent',
  },
];

function isPinnedSigner(signer: WbaTrustedSigner): boolean {
  return (
    signer.requirePinnedKey === true ||
    (signer.pinnedKeyIds?.length ?? 0) > 0 ||
    (signer.pinnedKeyX?.length ?? 0) > 0
  );
}

/**
 * Normalize a JWK Set URI for exact matching and key scoping. No fragment or credentials,
 * lowercase host, default port removed, trailing slash normalized (a bare origin keeps `/`).
 */
function canonicalizeAgentUri(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw.trim());
    if (url.protocol.toLowerCase() !== 'https:') return null;
    if (url.username || url.password || url.hash) return null;
    url.hostname = url.hostname.toLowerCase();
    if (url.port === '443') url.port = '';
    let path = url.pathname.replace(/\/+$/, '');
    if (!path) path = '/';
    url.pathname = path;
    return url.toString();
  } catch {
    return null;
  }
}

function agentPathKind(canonicalUri: string): 'origin' | 'well_known' | 'explicit' {
  let path: string;
  try {
    path = new URL(canonicalUri).pathname.replace(/\/+$/, '') || '/';
  } catch {
    return 'explicit';
  }
  if (path === '/') return 'origin';
  if (path === WELL_KNOWN_SUFFIX) return 'well_known';
  return 'explicit';
}

function signerScope(signer: WbaTrustedSigner): 'domain_well_known' | 'exact_uri' {
  return signer.trustScope ?? (signer.canonicalAgentUri ? 'exact_uri' : 'domain_well_known');
}

function signersConflict(a: WbaTrustedSigner, b: WbaTrustedSigner): boolean {
  const au = canonicalizeAgentUri(a.canonicalAgentUri);
  const bu = canonicalizeAgentUri(b.canonicalAgentUri);
  if (au !== null && bu !== null && au === bu) return true;
  const hosts = new Set(a.directoryHosts.map((host) => host.toLowerCase()));
  return b.directoryHosts.some((host) => hosts.has(host.toLowerCase()));
}

/**
 * Merge extra anchors AFTER the pinned ones, dedupe by canonical URI + hosts. Pinned wins.
 *
 * Indexed so module startup stays O(n): a linear findIndex with URL parsing per comparison
 * was O(n²) and exceeded the Workers startup CPU budget once the Radar table had hundreds of
 * entries. The indexes below preserve the original semantics exactly — the lowest merged
 * index that conflicts wins, and a pinned candidate replaces an unpinned one (with a rebuild,
 * since the replacement owns different keys).
 */
function mergeTrustedSigners(
  base: readonly WbaTrustedSigner[],
  extra: readonly WbaTrustedSigner[],
): readonly WbaTrustedSigner[] {
  const merged: WbaTrustedSigner[] = [];
  const uriIndex = new Map<string, number>();
  const hostIndex = new Map<string, number>();

  const keysFor = (signer: WbaTrustedSigner): { uri: string | null; hosts: string[] } => ({
    uri: canonicalizeAgentUri(signer.canonicalAgentUri),
    hosts: [...new Set((signer.directoryHosts ?? []).map((host) => host.toLowerCase()))],
  });

  const reindex = (): void => {
    uriIndex.clear();
    hostIndex.clear();
    for (let i = 0; i < merged.length; i += 1) {
      const { uri, hosts } = keysFor(merged[i]);
      if (uri !== null && !uriIndex.has(uri)) uriIndex.set(uri, i);
      for (const host of hosts) if (!hostIndex.has(host)) hostIndex.set(host, i);
    }
  };

  for (const candidate of [...base, ...extra]) {
    if (!candidate) continue;
    const { uri, hosts } = keysFor(candidate);
    let index = -1;
    const consider = (found: number | undefined): void => {
      if (found !== undefined && (index < 0 || found < index)) index = found;
    };
    if (uri !== null) consider(uriIndex.get(uri));
    for (const host of hosts) consider(hostIndex.get(host));

    if (index < 0) {
      index = merged.push(candidate) - 1;
      if (uri !== null && !uriIndex.has(uri)) uriIndex.set(uri, index);
      for (const host of hosts) if (!hostIndex.has(host)) hostIndex.set(host, index);
    } else if (isPinnedSigner(candidate) && !isPinnedSigner(merged[index])) {
      merged[index] = candidate;
      reindex();
    }
    // Otherwise the earlier (pinned, or first-declared) entry wins.
  }
  return merged;
}

/** All trusted anchors: the pinned eight first, then the RADAR snapshot (deduped). */
export const WBA_TRUSTED_SIGNERS: readonly WbaTrustedSigner[] = mergeTrustedSigners(
  WBA_PINNED_TRUSTED_SIGNERS,
  RADAR_WBA_SIGNERS as readonly WbaTrustedSigner[],
);

/** Explicit alias for consumers that want to make the merged set unambiguous. */
export const WBA_EFFECTIVE_TRUSTED_SIGNERS = WBA_TRUSTED_SIGNERS;

/* -------------------------------------------------------------------------- */
/* Internal helpers                                                           */
/* -------------------------------------------------------------------------- */

type WbaHeaders = Record<string, string | string[] | undefined>;

function headerValues(headers: WbaHeaders, name: string): string[] {
  const wanted = name.toLowerCase();
  const values: string[] = [];
  for (const key of Object.keys(headers || {})) {
    if (key.toLowerCase() !== wanted) continue;
    const raw = headers[key];
    if (Array.isArray(raw)) {
      for (const item of raw) if (typeof item === 'string') values.push(item);
    } else if (typeof raw === 'string') {
      values.push(raw);
    }
  }
  return values;
}

/** Preserve duplicate header arrays so `webBotAuth.ts` can reject them as ambiguous. */
function asHeaderValue(values: string[]): HeaderValue {
  if (values.length === 0) return null;
  if (values.length === 1) return values[0];
  return values;
}

function hostFromAgentUrl(agentUrl: string | null): string | null {
  if (!agentUrl) return null;
  try {
    return new URL(agentUrl).hostname.toLowerCase();
  } catch {
    return null;
  }
}

/** Match an agent URI to a trust anchor under that anchor's declared scope. */
function matchesTrustAnchor(signer: WbaTrustedSigner, canonicalUri: string): boolean {
  if (signerScope(signer) === 'exact_uri') {
    const expected = canonicalizeAgentUri(signer.canonicalAgentUri ?? signer.directoryUrl);
    return expected !== null && expected === canonicalUri;
  }
  // domain_well_known: host allowlist plus a bare origin or the legacy well-known path.
  const kind = agentPathKind(canonicalUri);
  if (kind === 'explicit') return false;
  let host: string;
  try {
    host = new URL(canonicalUri).hostname.toLowerCase();
  } catch {
    return false;
  }
  if (signer.directoryHosts.some((candidate) => candidate.toLowerCase() === host)) return true;
  return (signer.directoryHostSuffixes ?? []).some(
    (suffix) => suffix.length > 1 && host.endsWith(suffix.toLowerCase()),
  );
}

function findSigner(
  trust: readonly WbaTrustedSigner[],
  canonicalUri: string,
): WbaTrustedSigner | null {
  const candidates = trust.filter((signer) => matchesTrustAnchor(signer, canonicalUri));
  if (candidates.length === 0) return null;
  const pinned = candidates.filter(isPinnedSigner);
  if (pinned.length > 0) return pinned[0]; // pinned entries always win
  const exact = candidates.filter((signer) => signerScope(signer) === 'exact_uri');
  return exact[0] ?? candidates[0];
}

function toHelperJwk(key: WbaSnapshotKey): Jwk {
  const jwk: Jwk = { kty: 'OKP', crv: 'Ed25519', x: key.x as string };
  if (key.kid) jwk.kid = key.kid;
  if (Number.isFinite(key.nbf)) jwk.nbf = key.nbf as number;
  if (Number.isFinite(key.exp)) jwk.exp = key.exp as number;
  return jwk;
}

/** Accept both `keys: [...]` and `jwks: { keys: [...] }` (and a bare `jwks: [...]`) snapshots. */
function snapshotKeyList(value: WbaTrustedSigner['jwks']): readonly WbaSnapshotKey[] | undefined {
  if (value === undefined) return undefined;
  if (Array.isArray(value)) return value as readonly WbaSnapshotKey[];
  return (value as { keys?: readonly WbaSnapshotKey[] }).keys;
}

/** Normalize a signer's snapshot into helper JWKs; `present` means "never fetch for this signer". */
function snapshotKeysFor(signer: WbaTrustedSigner): { present: boolean; keys: Jwk[] } {
  const raw = signer.keys ?? snapshotKeyList(signer.jwks);
  if (raw === undefined) return { present: false, keys: [] };
  const keys: Jwk[] = [];
  for (const item of raw) {
    if (!item || typeof item.x !== 'string') continue;
    if (item.kty && item.kty !== 'OKP') continue;
    if (item.crv && item.crv !== 'Ed25519') continue;
    const jwk = toHelperJwk(item);
    // RADAR publishes the RFC 7638 thumbprint as `jkt`; accept it as a keyid alias.
    if (!jwk.kid && item.jkt) jwk.kid = item.jkt;
    keys.push(jwk);
  }
  return { present: true, keys };
}

function resolveAuthority(opts: WbaVerifyOptions, headers: WbaHeaders): string {
  if (typeof opts.authority === 'string' && opts.authority.trim()) return opts.authority.trim();
  for (const name of ['host', ':authority', 'x-forwarded-host']) {
    const values = headerValues(headers, name);
    if (!values.length) continue;
    const authority = values[0].split(',')[0].trim();
    if (authority) return authority;
  }
  return '';
}

/** Adapt the legacy `fetchDirectory` hook to the helper's FetchLike. Never given to snapshots. */
function toFetchLike(hook: WbaVerifyOptions['fetchDirectory']): FetchLike | undefined {
  if (typeof hook !== 'function') return undefined;
  return async (url) => {
    const response = await hook(url);
    if (!response || typeof response.body !== 'string') return null;
    const headers: Record<string, string> = { ...(response.headers ?? {}) };
    if (response.cacheControl && !headers['cache-control']) headers['cache-control'] = response.cacheControl;
    return {
      ok: true,
      status: 200,
      headers,
      text: async () => response.body,
    };
  };
}

/* --- bounded, in-memory result cache keyed by a signature nonce (no DO alarms) --- */

const NONCE_CACHE_LIMIT = 2_048;
const NONCE_TTL_UNVERIFIED_MS = 60_000;
const NONCE_TTL_VERIFIED_MAX_MS = 3_600_000;

interface NonceEntry {
  result: WbaVerification;
  expiresAtMs: number;
}

/** Module-local and bounded: Workers isolate resets it, and lazy pruning bounds memory. */
const nonceCache = new Map<string, NonceEntry>();

function fnv1a(text: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function signatureNonce(headers: WbaHeaders, authority: string): string {
  const parts = ['signature', 'signature-input', 'signature-agent']
    .map((name) => headerValues(headers, name).join('\u0000'))
    .join('\u0001');
  const combined = `${authority}\u0001${parts}`;
  return `${fnv1a(combined).toString(36)}.${fnv1a(combined.split('').reverse().join('')).toString(36)}`;
}

function cachedResult(nonce: string, nowMs: number): WbaVerification | null {
  const entry = nonceCache.get(nonce);
  if (!entry) return null;
  if (entry.expiresAtMs <= nowMs) {
    nonceCache.delete(nonce);
    return null;
  }
  return { ...entry.result, evidence: [...entry.result.evidence] };
}

function rememberResult(nonce: string, result: WbaVerification, ttlMs: number, nowMs: number): void {
  // Lazy expiry — no timers and no Durable Object alarms.
  for (const [key, entry] of nonceCache) {
    if (entry.expiresAtMs <= nowMs) nonceCache.delete(key);
  }
  while (nonceCache.size >= NONCE_CACHE_LIMIT) {
    const oldest = nonceCache.keys().next();
    if (oldest.done) break;
    nonceCache.delete(oldest.value);
  }
  nonceCache.set(nonce, {
    result: { ...result, evidence: [...result.evidence] },
    expiresAtMs: nowMs + Math.max(1, Math.min(ttlMs, NONCE_TTL_VERIFIED_MAX_MS)),
  });
}

/* -------------------------------------------------------------------------- */
/* Public parsing / base helpers (delegating to the vendored helper)           */
/* -------------------------------------------------------------------------- */

/**
 * Parse the three Web Bot Auth headers. Structured-field parsing is owned by `webBotAuth.ts`,
 * so this stays a pure projection onto the legacy `WbaParsed` surface. Never throws.
 */
export function parseWbaHeaders(headers: WbaHeaders): WbaParsed {
  const parsed: WbaParsed = {
    present: false,
    label: '',
    keyId: '',
    tag: '',
    created: null,
    expires: null,
    covered: [],
    coveredIdentifiers: [],
    rawSignatureInput: '',
    signatureBytes: null,
    agentHost: null,
    agentOrigin: null,
    agentComponentValue: null,
    agentUri: null,
    canonicalAgentUri: null,
    agentForm: null,
    labels: [],
    signatureCount: 0,
  };
  try {
    const bag = headers || {};
    const helper = parseSignatureHeaders(
      asHeaderValue(headerValues(bag, 'signature')),
      asHeaderValue(headerValues(bag, 'signature-input')),
      asHeaderValue(headerValues(bag, 'signature-agent')),
    );
    const set = parseSignatureHeadersMulti(
      asHeaderValue(headerValues(bag, 'signature')),
      asHeaderValue(headerValues(bag, 'signature-input')),
      asHeaderValue(headerValues(bag, 'signature-agent')),
    );
    parsed.labels = set.members.map((member) => member.label ?? '').filter((label) => label.length > 0);
    parsed.signatureCount = set.members.length;
    if (!helper.present) return parsed;
    parsed.present = true;
    parsed.label = helper.label ?? '';
    parsed.keyId = helper.params.keyid ?? '';
    parsed.tag = helper.params.tag ?? '';
    parsed.created = typeof helper.params.created === 'number' ? helper.params.created : null;
    parsed.expires = typeof helper.params.expires === 'number' ? helper.params.expires : null;
    parsed.covered = [...helper.covered];
    parsed.coveredIdentifiers = [...(helper.coveredRaw ?? [])];
    parsed.rawSignatureInput = helper.rawInputValue ?? '';
    parsed.signatureBytes = helper.signatureBytes;
    parsed.agentHost = hostFromAgentUrl(helper.agentUrl);
    parsed.agentOrigin = helper.agentUrl ? new URL(helper.agentUrl).origin : null;
    parsed.agentUri = helper.agentUrl;
    parsed.canonicalAgentUri = canonicalizeAgentUri(helper.agentUrl);
    parsed.agentComponentValue = helper.agentComponentValue;
    parsed.agentForm = helper.agentForm;
  } catch {
    /* projection is best-effort; malformed input stays empty */
  }
  return parsed;
}

/** RFC 8037 canonical JWK thumbprint, delegated to the vendored helper. */
export async function computeJwkThumbprint(jwk: { crv: string; kty: string; x: string }): Promise<string> {
  return jwkThumbprint(jwk.x);
}

/**
 * Build the RFC 9421 signature base for the covered components we can synthesize. The helper
 * emits the byte-exact RS4 layout with NO trailing LF, preserving `signature-agent;key="label"`
 * identifiers verbatim. NOTE: verification uses the helper directly, never this projection.
 */
export function buildSignatureBase(parsed: WbaParsed, authority: string): string | null {
  if (!parsed || !parsed.rawSignatureInput || parsed.covered.length === 0) return null;
  const helperInput = {
    rawInputValue: parsed.rawSignatureInput,
    covered: parsed.covered,
    coveredRaw: parsed.coveredIdentifiers,
  } as ParsedWebBotAuth;
  const components: Record<string, string> = { '@authority': authority };
  if (parsed.covered.includes('signature-agent')) {
    components['signature-agent'] = parsed.agentComponentValue ?? '';
  }
  return buildHelperSignatureBase(helperInput, components);
}

/* -------------------------------------------------------------------------- */
/* Verification                                                               */
/* -------------------------------------------------------------------------- */

function mapStatus(outcome: WebBotAuthOutcome): { status: WbaStatus; reason: string; neutral: boolean } {
  // `reason` exists on NEUTRAL / INVALID only; VALID carries no reason field.
  const reason = 'reason' in outcome ? outcome.reason : '';
  if (outcome.kind === 'NEUTRAL' && reason === 'key_not_in_snapshot') {
    return { status: 'key_not_in_snapshot', reason, neutral: true };
  }
  if (outcome.kind === 'VALID') {
    return { status: 'verified', reason: 'signed-agent', neutral: false };
  }
  if (outcome.kind === 'NEUTRAL') {
    if (reason === 'no_signature') return { status: 'absent', reason, neutral: true };
    return { status: 'unavailable', reason, neutral: true };
  }
  if (
    /(^|_)(expired|created_in_future|window_too_long|outside_validity_window|invalid_created|invalid_expires)$/.test(reason)
  ) {
    return { status: 'expired', reason, neutral: false };
  }
  if (/unsupported_alg|invalid_tag/.test(reason)) {
    return { status: 'unsupported', reason, neutral: false };
  }
  return { status: 'invalid', reason, neutral: false };
}

/** Verify a Web Bot Auth signature. Fail-open: always resolves, never rejects. */
export async function verifyWebBotAuth(opts: WbaVerifyOptions): Promise<WbaVerification> {
  const options = opts ?? ({} as WbaVerifyOptions);
  const nowMs = Number.isFinite(options.nowMs) ? (options.nowMs as number) : Date.now();
  const headers = options.headers ?? {};
  const authority = resolveAuthority(options, headers);
  const evidence: string[] = [];
  let nonce = '';

  const finish = (status: WbaStatus, extra?: Partial<WbaVerification>): WbaVerification => ({
    status,
    verified: status === 'verified',
    operator: null,
    agentId: null,
    signerHost: null,
    keyId: null,
    keySource: null,
    checkedAtMs: nowMs,
    identity: status === 'verified' ? 'signed' : 'unknown',
    verification_method: status === 'verified' ? 'rfc9421' : 'none',
    reason: null,
    category: null,
    outcome: null,
    directoryUrl: null,
    canonicalAgentUri: null,
    trustScope: null,
    agentUri: null,
    matchedLabel: null,
    signatureCount: 0,
    ...extra,
    evidence: [...evidence, ...(extra?.evidence ?? [])],
  });

  try {
    const rawSignature = asHeaderValue(headerValues(headers, 'signature'));
    const rawInput = asHeaderValue(headerValues(headers, 'signature-input'));
    const rawAgent = asHeaderValue(headerValues(headers, 'signature-agent'));

    nonce = signatureNonce(headers, authority);
    const cached = cachedResult(nonce, nowMs);
    if (cached) return cached;

    const set = parseSignatureHeadersMulti(rawSignature, rawInput, rawAgent);
    if (!set.present) {
      const result = finish('absent', {
        reason: 'no_signature',
        outcome: 'NEUTRAL',
        evidence: ['wba.absent'],
      });
      rememberResult(nonce, result, NONCE_TTL_UNVERIFIED_MS, nowMs);
      return result;
    }
    if (set.error) {
      const result = finish('invalid', {
        reason: set.error,
        outcome: 'INVALID',
        evidence: [`wba.parse:${set.error}`],
      });
      rememberResult(nonce, result, NONCE_TTL_UNVERIFIED_MS, nowMs);
      return result;
    }

    const trust = options.trust ?? WBA_TRUSTED_SIGNERS;
    const subtle = options.subtle ?? (globalThis.crypto && globalThis.crypto.subtle);
    const hasCrypto = Boolean(subtle && typeof (subtle as unknown as SubtleLike).verify === 'function');

    // Collect inconclusive outcomes across all labels; a single verified label wins.
    let unknownResult: WbaVerification | null = null;
    let snapshotMissResult: WbaVerification | null = null;
    let failedResult: WbaVerification | null = null;

    for (const member of set.members) {
      const keyId = member.params.keyid ?? null;
      const matchedLabel = member.label ?? null;
      if (member.error || !member.agentUrl || !member.signatureBytes) {
        const reason = member.error ?? 'invalid_signature';
        failedResult = finish('invalid', {
          reason,
          outcome: 'INVALID',
          keyId,
          matchedLabel,
          signatureCount: set.members.length,
          evidence: [`wba.parse:${reason}`],
        });
        continue;
      }

      const canonical = canonicalizeAgentUri(member.agentUrl);
      const agentHost = hostFromAgentUrl(member.agentUrl);
      if (!canonical) {
        failedResult = finish('invalid', {
          reason: 'invalid_signature_agent_url',
          outcome: 'INVALID',
          signerHost: agentHost,
          keyId,
          matchedLabel,
          signatureCount: set.members.length,
          agentUri: member.agentUrl,
          evidence: ['wba.agent:invalid_url'],
        });
        continue;
      }

      /* Trust boundary: only an allowlisted, first-party JWK Set URI is ever fetched. */
      const signer = findSigner(trust, canonical);
      if (!signer) {
        unknownResult = finish('unknown_signer', {
          reason: 'unknown_signer',
          outcome: 'INVALID',
          signerHost: agentHost,
          keyId,
          matchedLabel,
          signatureCount: set.members.length,
          agentUri: member.agentUrl,
          canonicalAgentUri: canonical,
          evidence: ['wba.signer:unknown'],
        });
        continue;
      }

      if (!hasCrypto) {
        failedResult = finish('unavailable', {
          reason: 'crypto_unavailable',
          outcome: 'NEUTRAL',
          signerHost: agentHost,
          keyId,
          matchedLabel,
          signatureCount: set.members.length,
          canonicalAgentUri: canonical,
          agentUri: member.agentUrl,
          evidence: ['wba.crypto:unavailable'],
        });
        continue;
      }
      if (!authority) {
        failedResult = finish('invalid', {
          reason: 'invalid_authority',
          outcome: 'INVALID',
          signerHost: agentHost,
          keyId,
          matchedLabel,
          signatureCount: set.members.length,
          canonicalAgentUri: canonical,
          agentUri: member.agentUrl,
          evidence: ['wba.authority:missing'],
        });
        continue;
      }

      const snapshot = snapshotKeysFor(signer);
      const scope = signerScope(signer);
      const baseIdentity: Partial<WbaVerification> = {
        operator: signer.operator,
        agentId: signer.agentId,
        signerHost: agentHost,
        keyId,
        category: signer.category ?? null,
        canonicalAgentUri: canonical,
        trustScope: scope,
        agentUri: member.agentUrl,
        matchedLabel,
        signatureCount: set.members.length,
      };

      const outcome = await verifyWebBotAuthRequest({
        rawSignature,
        rawInput,
        rawAgent,
        authority,
        nowMs,
        subtle: subtle as unknown as SubtleLike,
        memberLabel: member.label ?? undefined,
        keyScope: canonical,
        // A snapshot-backed signer is verified offline; NEVER pass a fetcher to it.
        snapshotKeys: snapshot.present ? snapshot.keys : undefined,
        fetch: toFetchLike(options.fetchDirectory),
        cache: options.directoryCache ?? new Map<unknown, unknown>() as DirectoryCache,
      });

      const mapped = mapStatus(outcome);
      const baseEvidence = [
        ...(member.params.tag ? [`wba.tag:${member.params.tag}`] : []),
        `wba.coverage:${member.covered.join('+')}`,
        `wba.keyid:${member.params.keyid ?? 'none'}`,
        `wba.scope:${scope}`,
        ...(snapshot.present ? ['wba.snapshot:used'] : []),
      ];

      if (mapped.status === 'key_not_in_snapshot') {
        snapshotMissResult = finish('key_not_in_snapshot', {
          ...baseIdentity,
          reason: 'key_not_in_snapshot',
          outcome: 'NEUTRAL',
          directoryUrl: canonical,
          evidence: [...baseEvidence, 'wba.snapshot:key_missing'],
        });
        continue;
      }

      if (mapped.status === 'verified' && outcome.kind === 'VALID') {
        // Pinned anchors stay pinned. The helper matches `keyid` by RFC 8037 thumbprint or
        // jwk.kid, both scoped to this canonical agent URI.
        let keySource: WbaVerification['keySource'] = snapshot.present ? 'pinned' : 'directory';
        if (signer.requirePinnedKey) {
          const pinned = new Set<string>(signer.pinnedKeyIds ?? []);
          for (const x of signer.pinnedKeyX ?? []) {
            try {
              pinned.add(await jwkThumbprint(x, subtle as unknown as SubtleLike));
            } catch {
              /* a bad pinned value simply cannot match */
            }
          }
          if (!member.params.keyid || !pinned.has(member.params.keyid)) {
            const failed = finish('unknown_signer', {
              ...baseIdentity,
              reason: 'wba.pinned:fail',
              outcome: 'INVALID',
              evidence: [...baseEvidence, 'wba.pinned:fail'],
            });
            rememberResult(nonce, failed, NONCE_TTL_UNVERIFIED_MS, nowMs);
            return failed;
          }
          keySource = 'pinned';
        }

        const verified: WbaVerification = finish('verified', {
          ...baseIdentity,
          keySource,
          reason: 'signed-agent',
          identity: 'signed',
          verification_method: 'rfc9421',
          outcome: 'VALID',
          directoryUrl: snapshot.present ? canonical : (outcome.directoryUrl ?? directoryUrlFor(member.agentUrl)),
          evidence: [...baseEvidence, `wba.verified:${agentHost}`],
        });
        const expiresMs = typeof member.params.expires === 'number'
          ? member.params.expires * 1000
          : nowMs + NONCE_TTL_UNVERIFIED_MS;
        rememberResult(nonce, verified, Math.min(NONCE_TTL_VERIFIED_MAX_MS, expiresMs - nowMs), nowMs);
        return verified;
      }

      failedResult = finish(mapped.status, {
        ...baseIdentity,
        reason: mapped.reason,
        outcome: outcome.kind,
        evidence: [...baseEvidence, `wba.${outcome.kind.toLowerCase()}:${mapped.reason}`],
      });
    }

    // Fail-open ordering: a trusted snapshot miss is inconclusive, then an unlisted signer,
    // then the most concrete failure from an allowlisted signer.
    const result = snapshotMissResult ?? unknownResult ?? failedResult ?? finish('unavailable', {
      reason: 'unavailable',
      outcome: 'NEUTRAL',
      signatureCount: set.members.length,
      evidence: ['wba.unavailable'],
    });
    rememberResult(nonce, result, NONCE_TTL_UNVERIFIED_MS, nowMs);
    return result;
  } catch {
    const result = finish('invalid', {
      reason: 'wba.error',
      outcome: 'INVALID',
      evidence: ['wba.error'],
    });
    if (nonce) rememberResult(nonce, result, NONCE_TTL_UNVERIFIED_MS, nowMs);
    return result;
  }
}
