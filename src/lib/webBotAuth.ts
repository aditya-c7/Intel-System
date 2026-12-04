/**
 * Web Bot Auth (RFC 9421 HTTP Message Signatures) verification helper.
 *
 * LOCKED CONSTRAINTS
 * - WebCrypto only. No third-party SDK, no Node APIs, no platform globals touched at import time.
 * - Pure where possible; the single async entry point receives injected `fetch` and `subtle`.
 * - Outcomes are exactly NEUTRAL (no signature / inconclusive), VALID, or INVALID(reason).
 *   An unverified request is never called "valid" and never called "malicious".
 *
 * Signature base (RS4): ASCII lines `"component": value\n`, final
 * `"@signature-params": <raw Signature-Input member value with label stripped>`, no trailing LF.
 *
 * Protocol-01 notes:
 * - Every Signature-Agent value is a DIRECT JWK Set URI. There is no separate directory type.
 * - Multiple Signature-Input labels are iterated; each one is independently parsed, policy-checked
 *   and verified. `memberLabel` narrows the iteration from the facade (which owns trust anchors).
 * - A key is always scoped to a canonical agent URI (`keyScope`); a key learned from one agent URI
 *   can never verify a request attributed to another.
 */

/* -------------------------------------------------------------------------- */
/* Public types                                                                */
/* -------------------------------------------------------------------------- */

export type HeaderValue = string | readonly string[] | null | undefined;

export interface SignatureParams {
  created?: number;
  expires?: number;
  keyid?: string;
  tag?: string;
  alg?: string;
  nonce?: string;
}

export interface ParsedWebBotAuth {
  present: boolean;
  label: string | null;
  /** Raw Signature-Input dictionary member value, with `label=` stripped. */
  rawInputValue: string | null;
  /** Ordered, lowercased covered component identifiers (parameters stripped). */
  covered: string[];
  /** Raw identifiers aligned with `covered`, e.g. `"signature-agent";key="sig1"`. */
  coveredRaw?: string[];
  params: SignatureParams;
  signatureBytes: Uint8Array | null;
  /** Validated HTTPS Signature-Agent / JWK Set URI. */
  agentUrl: string | null;
  /** Exact serialized value to place in the `signature-agent` base line. */
  agentComponentValue: string | null;
  agentForm: 'legacy' | 'dictionary' | null;
  /** Structural parse error; null when parsing succeeded. */
  error: string | null;
}

/** Result of parsing all Signature-Input labels in one request. */
export interface ParsedSignatureSet {
  present: boolean;
  members: ParsedWebBotAuth[];
  error: string | null;
}

export interface PolicyResult {
  ok: boolean;
  reason?: string;
}

export type VerificationState =
  | { state: 'absent'; reason?: string }
  | { state: 'parse_error'; reason: string }
  | { state: 'policy_error'; reason: string }
  | { state: 'unverified'; reason: string }
  | { state: 'signature_mismatch'; reason?: string }
  | {
      state: 'verified';
      keyid: string;
      agentUrl: string;
      directoryUrl: string;
      keySource: 'directory' | 'cache' | 'snapshot';
      verifiedAtMs: number;
    };

export type WebBotAuthOutcome =
  | { kind: 'NEUTRAL'; reason: string }
  | { kind: 'VALID'; keyid: string; agentUrl: string; directoryUrl: string; keySource: 'directory' | 'cache' | 'snapshot'; verifiedAtMs: number }
  | { kind: 'INVALID'; reason: string };

/** Ed25519 JWK. `kid` is an optional alias; `nbf`/`exp` are seconds since the epoch. */
export interface Jwk {
  kty: 'OKP';
  crv: 'Ed25519';
  x: string;
  kid?: string;
  nbf?: number;
  exp?: number;
}

export type JwkSnapshot = Jwk;

export interface CacheEntry {
  kind: 'keys' | 'negative';
  jwk?: Jwk;
  fetchedAtMs: number;
  /** Positive TTL or negative-cache TTL. Negative entries are always <= 5 minutes. */
  expiresAtMs: number;
}

export type DirectoryCache = Map<string, CacheEntry>;

/** Minimal WebCrypto surface so both browser `crypto.subtle` and injected shims fit. */
export interface SubtleLike {
  digest(algorithm: string, data: BufferSource): Promise<ArrayBuffer>;
  importKey(
    format: string,
    keyData: unknown,
    algorithm: unknown,
    extractable: boolean,
    keyUsages: string[],
  ): Promise<unknown>;
  verify(algorithm: string, key: unknown, signature: BufferSource, data: BufferSource): Promise<boolean>;
}

export interface FetchLikeResponse {
  ok?: boolean;
  status?: number;
  headers?: { get(name: string): string | null } | Record<string, string>;
  text(): Promise<string>;
}

export type FetchLike = (
  url: string,
  init?: { redirect?: string; signal?: unknown; headers?: Record<string, string> },
) => Promise<FetchLikeResponse | null | undefined>;

export interface VerifyWebBotAuthOptions {
  rawSignature: HeaderValue;
  rawInput: HeaderValue;
  rawAgent?: HeaderValue;
  /** Value of the `@authority` component (e.g. `api.example.com`). */
  authority?: string;
  requestComponents?: Record<string, string | undefined>;
  nowMs?: number;
  fetch?: FetchLike;
  subtle?: SubtleLike;
  cache?: DirectoryCache;
  /** Defaults: 5000 ms, 65536 bytes, 100 keys. */
  timeoutMs?: number;
  maxDirectoryBytes?: number;
  maxDirectoryKeys?: number;
  /**
   * Trusted key snapshot for exactly ONE canonical agent URI. When present (even empty) NO fetch
   * is performed; a keyid absent from this set yields NEUTRAL `key_not_in_snapshot`.
   */
  snapshotKeys?: readonly Jwk[];
  snapshotKeyIdsOnly?: boolean;
  /** Cache namespace — the canonical agent URI. Prevents cross-agent key reuse. */
  keyScope?: string;
  /** When set, verify only this Signature-Input label. */
  memberLabel?: string;
}

/* -------------------------------------------------------------------------- */
/* Pure string/byte primitives                                                 */
/* -------------------------------------------------------------------------- */

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const WELL_KNOWN_SUFFIX = '/.well-known/http-message-signatures-directory';
const ALLOWED_PARAMS = new Set(['created', 'expires', 'keyid', 'tag', 'alg', 'nonce']);
const LABEL_RE = /^[A-Za-z_!#$%&'*+.^_`|~0-9-]+$/;

function isAscii(value: string): boolean {
  return !/[^\x00-\x7F]/.test(value);
}

function unquote(value: string): string | null {
  const v = value.trim();
  if (v.length < 2 || v[0] !== '"' || v[v.length - 1] !== '"') return null;
  let inner = v.slice(1, -1);
  if (/\\/.test(inner) && !/\\(["\\])/.test(inner.replace(/\\\\/g, ''))) return null;
  inner = inner.replace(/\\(["\\])/g, '$1');
  if (inner.includes('"') || /[\r\n]/.test(inner)) return null;
  return inner;
}

/** Split on a separator that is outside quoted strings and inner-list parentheses. */
function splitTopLevel(value: string, separator: string): string[] {
  const out: string[] = [];
  let start = 0;
  let depth = 0;
  let quoted = false;
  let escaped = false;
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') quoted = false;
      continue;
    }
    if (ch === '"') quoted = true;
    else if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === separator && depth === 0) {
      out.push(value.slice(start, i).trim());
      start = i + 1;
    }
  }
  out.push(value.slice(start).trim());
  return out.filter((part) => part.length > 0);
}

function base64ToBytes(input: string): Uint8Array | null {
  const text = input.replace(/[\s\r\n]/g, '');
  if (!text || text.length % 4 === 1 || !/^[A-Za-z0-9+/]+={0,2}$/.test(text)) return null;
  const clean = text.replace(/=+$/, '');
  const out: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (let i = 0; i < clean.length; i++) {
    const idx = B64.indexOf(clean[i]);
    if (idx < 0) return null;
    buffer = (buffer << 6) | idx;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out.push((buffer >> bits) & 0xff);
    }
  }
  // Reject non-zero trailing bits (non-canonical base64).
  if (bits > 0 && (buffer & ((1 << bits) - 1)) !== 0) return null;
  return new Uint8Array(out);
}

function bytesToBase64(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64[b0 >> 2];
    out += B64[((b0 & 3) << 4) | (b1 >> 4)];
    out += i + 1 < bytes.length ? B64[((b1 & 15) << 2) | (b2 >> 6)] : '=';
    out += i + 2 < bytes.length ? B64[b2 & 63] : '=';
  }
  return out;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function xBytes(x: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]{43}$/.test(x)) return null;
  return base64ToBytes(x.replace(/-/g, '+').replace(/_/g, '/'));
}

function headerText(value: HeaderValue): string | null {
  if (value == null) return null;
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) {
    if (value.length !== 1 || typeof value[0] !== 'string') return '__DUPLICATE__';
    return value[0];
  }
  return null;
}

function validHttpsUrl(raw: string): boolean {
  const candidate = raw.trim();
  if (!candidate || /\s/.test(candidate)) return false;
  if (!/^https:\/\//i.test(candidate)) return false;
  try {
    const url = new URL(candidate);
    if (url.protocol.toLowerCase() !== 'https:') return false;
    if (url.username !== '' || url.password !== '' || url.hash !== '') return false;
    if (!url.hostname) return false;
    return true;
  } catch {
    return false;
  }
}

/* -------------------------------------------------------------------------- */
/* Signature-Agent: legacy bare/quoted + draft dictionary + direct JWK Set URI  */
/* -------------------------------------------------------------------------- */

interface AgentSet {
  text: string | null;
  /** A single bare/quoted value (legacy form). */
  legacy: string | null;
  /** Dictionary member key -> raw member value token. */
  members: Map<string, string>;
  /** Dictionary member keys that carried structured-field parameters (always ignored). */
  ignored: Set<string>;
  error: string | null;
}

function parseAgentSet(rawAgent: HeaderValue): AgentSet {
  const empty: AgentSet = { text: null, legacy: null, members: new Map(), ignored: new Set(), error: null };
  if (rawAgent === undefined || rawAgent === null) return empty;
  const head = headerText(rawAgent);
  if (head === '__DUPLICATE__') return { ...empty, error: 'duplicate_signature_agent' };
  const text = (head ?? '').trim();
  if (!text) return { ...empty, text, error: 'missing_signature_agent' };

  // Explicit JWK Set URI / legacy quoted string: one value for every signature label.
  if (text.startsWith('"') && text.endsWith('"')) {
    const matches = text.match(/"(?:[^"\\]|\\.)*"/g) ?? [];
    if (matches.length !== 1 || matches[0] !== text) {
      return { ...empty, text, error: 'ambiguous_signature_agent' };
    }
    return { ...empty, text, legacy: text };
  }
  if (validHttpsUrl(text)) return { ...empty, text, legacy: text };

  // Structured dictionary. Members carrying parameters are ignored, never trusted.
  const members = new Map<string, string>();
  const ignored = new Set<string>();
  for (const member of splitTopLevel(text, ',')) {
    const eq = member.indexOf('=');
    if (eq <= 0) continue;
    const name = member.slice(0, eq).trim();
    if (!LABEL_RE.test(name)) continue;
    const rest = member.slice(eq + 1).trim();
    if (splitTopLevel(rest, ';').length !== 1) {
      ignored.add(name);
      continue;
    }
    members.set(name, rest);
  }
  if (members.size === 0 && ignored.size === 0) return { ...empty, text, error: 'invalid_signature_agent' };
  return { text, legacy: null, members, ignored, error: null };
}

type AgentResolution = Pick<ParsedWebBotAuth, 'agentUrl' | 'agentComponentValue' | 'agentForm' | 'error'>;

/** Resolve the member selected by a covered `;key="label"` param (or the signature label). */
function resolveAgent(set: AgentSet, key: string | null): AgentResolution {
  const none: AgentResolution = { agentUrl: null, agentComponentValue: null, agentForm: null, error: null };
  if (set.error) return { ...none, error: set.error };
  const text = set.text as string;

  let raw: string | null = null;
  let form: 'legacy' | 'dictionary' = 'legacy';
  let keyed = false;
  if (key && set.ignored.has(key)) return { ...none, error: 'invalid_signature_agent' };
  if (key && set.members.has(key)) {
    raw = set.members.get(key) as string;
    form = 'dictionary';
    keyed = true;
  } else if (set.legacy !== null) {
    raw = set.legacy;
    form = 'legacy';
  } else if (set.members.size === 1) {
    // Backward-compatible single-member fallback (older drafts used a fixed member name).
    raw = Array.from(set.members.values())[0];
    form = 'dictionary';
  } else {
    return { ...none, error: 'invalid_signature_agent' };
  }

  const candidate = unquote(raw) ?? (validHttpsUrl(raw) ? raw : null);
  if (candidate === null || !validHttpsUrl(candidate)) {
    return { ...none, error: 'invalid_signature_agent_url' };
  }
  // A keyed covered component selects one dictionary member; an unparameterized
  // `signature-agent` identifier uses the whole serialized field value (RFC 9421).
  return {
    agentUrl: candidate,
    agentComponentValue: keyed ? raw : text,
    agentForm: form,
    error: null,
  };
}

/* -------------------------------------------------------------------------- */
/* Pure helpers                                                                */
/* -------------------------------------------------------------------------- */

interface CoveredParse {
  names: string[];
  raws: string[];
  keyParam: string | null;
  error: string | null;
}

/**
 * Parse an inner-list covered-component sequence. Component parameters (e.g.
 * `signature-agent;key="sig1"`) are preserved verbatim for the signature base while the
 * normalized name is used for policy checks.
 */
function parseCovered(text: string): CoveredParse {
  const names: string[] = [];
  const raws: string[] = [];
  let keyParam: string | null = null;
  let i = 0;
  const fail = (): CoveredParse => ({ names, raws, keyParam, error: 'invalid_covered_component' });
  while (i < text.length) {
    while (i < text.length && /\s/.test(text[i])) i++;
    if (i >= text.length) break;
    if (text[i] !== '"') return fail();
    const start = i;
    i++;
    let name = '';
    let closed = false;
    while (i < text.length) {
      const ch = text[i];
      if (ch === '\\') {
        if (i + 1 >= text.length) break;
        name += text[i + 1];
        i += 2;
        continue;
      }
      if (ch === '"') {
        i++;
        closed = true;
        break;
      }
      name += ch;
      i++;
    }
    if (!closed || !name || !isAscii(name)) return fail();
    let raw = text.slice(start, i);

    // Structured-field parameters attached to this covered identifier.
    while (i < text.length) {
      while (i < text.length && /\s/.test(text[i])) i++;
      if (i >= text.length || text[i] !== ';') break;
      const pstart = i;
      i++;
      while (i < text.length && /\s/.test(text[i])) i++;
      const ps = i;
      while (i < text.length && /[A-Za-z0-9_!#$%&'*+.^_`|~-]/.test(text[i])) i++;
      const pname = text.slice(ps, i);
      if (!pname) return fail();
      while (i < text.length && /\s/.test(text[i])) i++;
      if (i >= text.length || text[i] !== '=') return fail();
      i++;
      while (i < text.length && /\s/.test(text[i])) i++;
      let pval = '';
      if (i < text.length && text[i] === '"') {
        i++;
        let pclosed = false;
        while (i < text.length) {
          const ch = text[i];
          if (ch === '\\') {
            pval += text[i + 1] ?? '';
            i += 2;
            continue;
          }
          if (ch === '"') {
            i++;
            pclosed = true;
            break;
          }
          pval += ch;
          i++;
        }
        if (!pclosed || !isAscii(pval)) return fail();
      } else {
        const vs = i;
        while (i < text.length && /[A-Za-z0-9_!#$%&'*+.^_`|~:\/.-]/.test(text[i])) i++;
        pval = text.slice(vs, i);
        if (!pval || !isAscii(pval)) return fail();
      }
      raw += text.slice(pstart, i);
      if (pname.toLowerCase() === 'key' && name.toLowerCase() === 'signature-agent') keyParam = pval;
    }

    const lowered = name.toLowerCase();
    if (lowered === '@signature-params') return { names, raws, keyParam, error: 'reserved_covered_component' };
    if (names.includes(lowered)) return { names, raws, keyParam, error: 'duplicate_covered_component' };
    names.push(lowered);
    raws.push(raw);
  }
  if (names.length === 0) return fail();
  return { names, raws, keyParam, error: null };
}

/**
 * Parse every Signature-Input label into an independent member. Never throws. Structural errors
 * that apply to the whole request are reported in `ParsedSignatureSet.error`; per-label errors are
 * attached to the member so the verifier can skip just that signature.
 */
export function parseSignatureHeadersMulti(
  rawSignature: HeaderValue,
  rawInput: HeaderValue,
  rawAgent?: HeaderValue,
): ParsedSignatureSet {
  const set: ParsedSignatureSet = { present: false, members: [], error: null };
  const sigHead = headerText(rawSignature);
  const inHead = headerText(rawInput);
  set.present = Boolean((sigHead && sigHead.trim()) || (inHead && inHead.trim()));
  if (!set.present) return set;

  const agentSet = parseAgentSet(rawAgent);
  if (sigHead === null || inHead === null) {
    set.error = 'missing_signature_header';
    return set;
  }
  if (sigHead === '__DUPLICATE__' || inHead === '__DUPLICATE__') {
    set.error = 'duplicate_signature_header';
    return set;
  }
  if (agentSet.error && rawAgent !== undefined && rawAgent !== null) {
    set.error = agentSet.error;
    return set;
  }

  // --- Signature: dictionary label -> byte sequence `:base64:`.
  const sigByLabel = new Map<string, Uint8Array>();
  for (const part of splitTopLevel(sigHead.trim(), ',')) {
    const sep = part.indexOf('=');
    if (sep <= 0) {
      set.error = 'invalid_signature';
      return set;
    }
    const label = part.slice(0, sep).trim();
    if (!LABEL_RE.test(label)) {
      set.error = 'invalid_signature_label';
      return set;
    }
    if (sigByLabel.has(label)) {
      set.error = 'duplicate_signature_label';
      return set;
    }
    const value = part.slice(sep + 1).trim();
    if (value.length < 2 || value[0] !== ':' || value[value.length - 1] !== ':') {
      set.error = 'signature_not_byte_sequence';
      return set;
    }
    const bytes = base64ToBytes(value.slice(1, -1));
    if (!bytes) {
      set.error = 'invalid_signature_base64';
      return set;
    }
    sigByLabel.set(label, bytes);
  }
  if (sigByLabel.size === 0) {
    set.error = 'empty_signature';
    return set;
  }

  const inputMembers = splitTopLevel(inHead.trim(), ',');
  if (inputMembers.length === 0) {
    set.error = 'empty_signature_input';
    return set;
  }
  const seenLabels = new Set<string>();
  for (const member of inputMembers) {
    const parsed = parseInputMember(member, agentSet, sigByLabel);
    if (seenLabels.has(parsed.label ?? '')) {
      set.error = 'duplicate_signature_label';
      return set;
    }
    if (parsed.label) seenLabels.add(parsed.label);
    set.members.push(parsed);
  }
  return set;
}

function parseInputMember(
  member: string,
  agentSet: AgentSet,
  sigByLabel: Map<string, Uint8Array>,
): ParsedWebBotAuth {
  const parsed: ParsedWebBotAuth = {
    present: true,
    label: null,
    rawInputValue: null,
    covered: [],
    coveredRaw: [],
    params: {},
    signatureBytes: null,
    agentUrl: null,
    agentComponentValue: null,
    agentForm: null,
    error: null,
  };
  const eq = member.indexOf('=');
  if (eq <= 0) {
    parsed.error = 'invalid_signature_input';
    return parsed;
  }
  const label = member.slice(0, eq).trim();
  if (!LABEL_RE.test(label)) {
    parsed.error = 'invalid_signature_label';
    return parsed;
  }
  parsed.label = label;
  const value = member.slice(eq + 1).trim();
  if (!value.startsWith('(')) {
    parsed.error = 'invalid_signature_input';
    return parsed;
  }
  const close = value.indexOf(')');
  if (close < 0) {
    parsed.error = 'invalid_signature_input';
    return parsed;
  }
  parsed.rawInputValue = value; // verbatim, label stripped (RFC 9421 §2.3)

  const covered = parseCovered(value.slice(1, close));
  parsed.covered = covered.names;
  parsed.coveredRaw = covered.raws;
  if (covered.error) {
    parsed.error = covered.error;
    return parsed;
  }

  const tail = value.slice(close + 1).trim();
  if (tail && !tail.startsWith(';')) {
    parsed.error = 'invalid_signature_parameters';
    return parsed;
  }
  const seenParams = new Set<string>();
  for (const part of splitTopLevel(tail.replace(/^;/, ''), ';')) {
    const pi = part.indexOf('=');
    if (pi <= 0) {
      parsed.error = 'invalid_signature_parameters';
      return parsed;
    }
    const name = part.slice(0, pi).trim().toLowerCase() as keyof SignatureParams;
    const raw = part.slice(pi + 1).trim();
    if (!ALLOWED_PARAMS.has(name)) {
      parsed.error = `unknown_signature_param:${name}`;
      return parsed;
    }
    if (seenParams.has(name)) {
      parsed.error = `duplicate_signature_param:${name}`;
      return parsed;
    }
    seenParams.add(name);
    if (name === 'created' || name === 'expires') {
      if (!/^\d+$/.test(raw)) {
        parsed.error = `invalid_${name}`;
        return parsed;
      }
      const seconds = Number(raw);
      if (!Number.isSafeInteger(seconds)) {
        parsed.error = 'invalid_' + name;
        return parsed;
      }
      parsed.params[name] = seconds;
    } else {
      const decoded = unquote(raw);
      if (decoded === null || !isAscii(decoded)) {
        parsed.error = `invalid_${name}`;
        return parsed;
      }
      parsed.params[name] = decoded;
    }
  }

  // Signature-Agent is optional at parse time: the JWK Set's own possession signature has no
  // such header. Policy (`enforcePolicy`) requires it for `web-bot-auth` request signatures.
  if (agentSet.text !== null) {
    const agent = resolveAgent(agentSet, covered.keyParam ?? label);
    parsed.agentUrl = agent.agentUrl;
    parsed.agentComponentValue = agent.agentComponentValue;
    parsed.agentForm = agent.agentForm;
    if (agent.error) {
      parsed.error = agent.error;
      return parsed;
    }
  }

  const bytes = sigByLabel.get(label);
  if (!bytes) {
    parsed.error = 'signature_label_mismatch';
    return parsed;
  }
  parsed.signatureBytes = bytes;
  return parsed;
}

/**
 * Legacy single-member projection used by existing consumers. The authoritative multi-label
 * parser is `parseSignatureHeadersMulti`; this returns the first member (or the request-level
 * error) so callers written for one signature keep working unchanged.
 */
export function parseSignatureHeaders(
  rawSignature: HeaderValue,
  rawInput: HeaderValue,
  rawAgent?: HeaderValue,
): ParsedWebBotAuth {
  const parsed: ParsedWebBotAuth = {
    present: false,
    label: null,
    rawInputValue: null,
    covered: [],
    coveredRaw: [],
    params: {},
    signatureBytes: null,
    agentUrl: null,
    agentComponentValue: null,
    agentForm: null,
    error: null,
  };
  const set = parseSignatureHeadersMulti(rawSignature, rawInput, rawAgent);
  parsed.present = set.present;
  if (set.error) {
    parsed.error = set.error;
    return parsed;
  }
  if (set.members.length === 0) return parsed;
  const first = set.members[0];
  first.present = true;
  return first;
}

/**
 * Build the RS4 signature base. Each covered component contributes one ASCII line; the final
 * line carries the raw Signature-Input member value. There is deliberately NO trailing LF.
 * The component identifier is emitted verbatim (`coveredRaw`) so `signature-agent;key="label"`
 * survives byte-for-byte.
 */
export function buildSignatureBase(
  input: ParsedWebBotAuth,
  components: Record<string, string | undefined>,
): string | null {
  if (!input || !input.rawInputValue || input.covered.length === 0) return null;
  if (!components || typeof components !== 'object') return null;
  if (!isAscii(input.rawInputValue)) return null;
  const lines: string[] = [];
  for (let i = 0; i < input.covered.length; i++) {
    const name = input.covered[i];
    if (!/^[a-z0-9@_-]+$/.test(name) || !isAscii(name)) return null;
    const value = components[name];
    if (value === undefined || value === null || !isAscii(value) || /[\r\n]/.test(value)) return null;
    const identifier = input.coveredRaw?.[i] ?? `"${name}"`;
    if (!identifier || !isAscii(identifier) || /[\r\n]/.test(identifier)) return null;
    lines.push(`${identifier}: ${value}`);
  }
  lines.push(`"@signature-params": ${input.rawInputValue}`);
  const base = lines.join('\n');
  return isAscii(base) ? base : null;
}

/** RFC 8037 JWK thumbprint: base64url(SHA-256(`{"crv":"Ed25519","kty":"OKP","x":"..."}`)), no padding. */
export async function jwkThumbprint(x: string, subtle?: SubtleLike): Promise<string> {
  if (typeof x !== 'string' || x.length === 0) throw new Error('invalid_jwk_x');
  const canonical = '{"crv":"Ed25519","kty":"OKP","x":' + JSON.stringify(x) + '}';
  const crypto = subtle ?? getGlobalSubtle();
  if (!crypto) throw new Error('crypto_unavailable');
  const digest = await crypto.digest('SHA-256', new TextEncoder().encode(canonical));
  return bytesToBase64Url(new Uint8Array(digest));
}

/**
 * Pure policy gate. Enforces alg, tag, required params, the deployment time window and coverage.
 * Bounds: created <= now+60s, expires >= now-60s, expires-created <= 300s.
 */
export function enforcePolicy(parsed: ParsedWebBotAuth, nowMs: number): PolicyResult {
  if (!parsed || !parsed.present) return { ok: false, reason: 'no_signature' };
  if (parsed.error) return { ok: false, reason: parsed.error };
  const p = parsed.params;
  if (p.alg !== 'ed25519') return { ok: false, reason: 'unsupported_alg' };
  if (p.tag !== 'web-bot-auth') return { ok: false, reason: 'invalid_tag' };
  if (typeof p.created !== 'number' || typeof p.expires !== 'number' || typeof p.keyid !== 'string') {
    return { ok: false, reason: 'missing_required_param' };
  }
  if (!/^[A-Za-z0-9_-]{43}$/.test(p.keyid)) return { ok: false, reason: 'invalid_keyid_format' };
  if (!Number.isFinite(nowMs)) return { ok: false, reason: 'invalid_now' };
  if (p.expires < p.created) return { ok: false, reason: 'expires_before_created' };
  if (p.expires - p.created > 300) return { ok: false, reason: 'window_too_long' };
  const nowSec = Math.floor(nowMs / 1000);
  if (p.created > nowSec + 60) return { ok: false, reason: 'created_in_future' };
  if (p.expires < nowSec - 60) return { ok: false, reason: 'expired' };
  if (!(p.created <= nowSec && nowSec <= p.expires)) return { ok: false, reason: 'outside_validity_window' };
  if (!parsed.covered.includes('@authority') || !parsed.covered.includes('signature-agent')) {
    return { ok: false, reason: 'missing_covered_component' };
  }
  if (!parsed.agentUrl) return { ok: false, reason: 'invalid_signature_agent' };
  if (!parsed.signatureBytes || parsed.signatureBytes.length !== 64) {
    return { ok: false, reason: 'invalid_signature_length' };
  }
  return { ok: true };
}

/** Map internal verification state to the only three allowed outcomes. Pure and total. */
export function resolveOutcome(state: VerificationState): WebBotAuthOutcome {
  switch (state.state) {
    case 'absent':
      return { kind: 'NEUTRAL', reason: state.reason ?? 'no_signature' };
    case 'unverified':
      return { kind: 'NEUTRAL', reason: state.reason };
    case 'parse_error':
    case 'policy_error':
    case 'signature_mismatch':
      return { kind: 'INVALID', reason: state.reason ?? 'signature_mismatch' };
    case 'verified':
      return {
        kind: 'VALID',
        keyid: state.keyid,
        agentUrl: state.agentUrl,
        directoryUrl: state.directoryUrl,
        keySource: state.keySource,
        verifiedAtMs: state.verifiedAtMs,
      };
  }
}

/* -------------------------------------------------------------------------- */
/* Directory fetch helpers                                                     */
/* -------------------------------------------------------------------------- */

function getGlobalSubtle(): SubtleLike | null {
  const c = (globalThis as { crypto?: { subtle?: SubtleLike } }).crypto;
  return c && c.subtle ? c.subtle : null;
}

function responseHeader(headers: FetchLikeResponse['headers'], name: string): string | null {
  if (!headers) return null;
  const getter = (headers as { get?: (n: string) => string | null }).get;
  if (typeof getter === 'function') return getter.call(headers, name) ?? null;
  const record = headers as Record<string, string>;
  const key = Object.keys(record).find((k) => k.toLowerCase() === name.toLowerCase());
  return key ? record[key] : null;
}

function timeoutSignal(ms: number): { signal: unknown; cancel(): void } {
  if (typeof AbortController === 'undefined') return { signal: undefined, cancel() {} };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return { signal: controller.signal, cancel: () => clearTimeout(timer) };
}

function cacheKey(scope: string, url: string, keyid: string): string {
  return `${scope}\u0000${url}\u0000${keyid}`;
}

function ttlFromCacheControl(header: string | null, nowMs: number): number {
  const match = /(?:s-maxage|max-age)\s*=\s*"?(\d+)"?/i.exec(header ?? '');
  const seconds = match ? Number(match[1]) : 300;
  const ttl = Number.isFinite(seconds) ? Math.min(86_400_000, Math.max(30_000, seconds * 1000)) : 300_000;
  return nowMs + ttl;
}

function optionalFiniteNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function sanitizeJwk(raw: unknown): Jwk | null {
  if (!raw || typeof raw !== 'object') return null;
  const record = raw as Record<string, unknown>;
  if (record.kty !== 'OKP' || record.crv !== 'Ed25519' || typeof record.x !== 'string') return null;
  if (!xBytes(record.x)) return null;
  const jwk: Jwk = { kty: 'OKP', crv: 'Ed25519', x: record.x };
  if (typeof record.kid === 'string' && record.kid) jwk.kid = record.kid;
  const nbf = optionalFiniteNumber(record.nbf);
  if (nbf !== undefined) jwk.nbf = nbf;
  const exp = optionalFiniteNumber(record.exp);
  if (exp !== undefined) jwk.exp = exp;
  return jwk;
}

function keyTimeValid(jwk: Jwk, nowSec: number): boolean {
  if (typeof jwk.nbf === 'number' && jwk.nbf > nowSec) return false;
  if (typeof jwk.exp === 'number' && jwk.exp < nowSec) return false;
  return true;
}

async function verifyEd25519(
  subtle: SubtleLike,
  jwk: Jwk,
  signature: Uint8Array,
  base: string,
): Promise<boolean> {
  try {
    const key = await subtle.importKey(
      'jwk',
      { kty: jwk.kty, crv: jwk.crv, x: jwk.x },
      { name: 'Ed25519' },
      false,
      ['verify'],
    );
    const copy = new Uint8Array(signature.length);
    copy.set(signature);
    return await subtle.verify('Ed25519', key, copy, new TextEncoder().encode(base));
  } catch {
    return false;
  }
}

type KeyLookup =
  | { ok: true; jwk: Jwk; keySource: 'directory' | 'cache' }
  | { ok: false; reason: string };

/**
 * Fetch + authenticate a JWK Set. Cache key is (scope, URL, keyid), so a key learned for one
 * canonical agent URI can never verify a different agent. All published keys are cached so old
 * keyids survive a rotation overlap. A transient fetch failure never evicts a cached key;
 * negative results are cached for at most five minutes.
 */
async function fetchDirectoryKey(
  url: string,
  keyid: string,
  opts: Required<Pick<VerifyWebBotAuthOptions, 'nowMs' | 'timeoutMs' | 'maxDirectoryBytes' | 'maxDirectoryKeys' | 'subtle'>> &
    Pick<VerifyWebBotAuthOptions, 'fetch' | 'cache' | 'keyScope'>,
): Promise<KeyLookup> {
  const cache = opts.cache;
  const scope = opts.keyScope ?? '';
  const ck = cacheKey(scope, url, keyid);
  const cached = cache?.get(ck);
  if (cached?.kind === 'keys' && cached.expiresAtMs > opts.nowMs) {
    return { ok: true, jwk: cached.jwk as Jwk, keySource: 'cache' };
  }
  if (cached?.kind === 'negative' && cached.expiresAtMs > opts.nowMs) {
    return { ok: false, reason: 'directory_negative_cache' };
  }

  const { signal, cancel } = timeoutSignal(opts.timeoutMs);
  try {
    // No ambient fetch fallback: WBA verification is zero-runtime-fetch by contract.
    // A caller that wants directory refresh must inject an explicitly allowed fetcher.
    const fetcher = opts.fetch;
    if (typeof fetcher !== 'function') throw new Error('fetch_disabled');
    const response = await fetcher(url, { redirect: 'error', signal });
    if (!response || response.ok === false || (typeof response.status === 'number' && response.status >= 400)) {
      throw new Error('directory_fetch_failed');
    }
    const declaredLength = responseHeader(response.headers, 'content-length');
    if (declaredLength && Number(declaredLength) > opts.maxDirectoryBytes) throw new Error('directory_too_large');
    const body = await response.text();
    if (new TextEncoder().encode(body).byteLength > opts.maxDirectoryBytes) throw new Error('directory_too_large');

    const digestHeader = responseHeader(response.headers, 'content-digest');
    if (!digestHeader) throw new Error('missing_content_digest');
    const bodyDigest = bytesToBase64(new Uint8Array(await opts.subtle.digest('SHA-256', new TextEncoder().encode(body))));
    const digestMatch = /(?:^|,)\s*sha-256\s*=\s*:([^:]*):/i.exec(digestHeader);
    if (!digestMatch || digestMatch[1] !== bodyDigest) throw new Error('content_digest_mismatch');

    let json: unknown;
    try {
      json = JSON.parse(body);
    } catch {
      throw new Error('invalid_directory_json');
    }
    const keys = (json as { keys?: unknown })?.keys;
    if (!Array.isArray(keys)) throw new Error('invalid_directory_json');
    if (keys.length > opts.maxDirectoryKeys) throw new Error('too_many_directory_keys');

    const byKid = new Map<string, Jwk>();
    const nowSec = Math.floor(opts.nowMs / 1000);
    for (const raw of keys) {
      const jwk = sanitizeJwk(raw);
      if (!jwk || !keyTimeValid(jwk, nowSec)) continue;
      // keyid is normatively the RFC 7638 thumbprint; jwk.kid is accepted as a superset alias.
      byKid.set(await jwkThumbprint(jwk.x, opts.subtle), jwk);
      if (jwk.kid) byKid.set(jwk.kid, jwk);
    }
    if (byKid.size === 0) throw new Error('no_valid_directory_keys');

    // Possession proof: the JWK Set's own HTTP Message Signature (tag
    // http-message-signatures-directory) must verify under a key it publishes.
    const dirSig = responseHeader(response.headers, 'signature') ?? '';
    const dirInput = responseHeader(response.headers, 'signature-input') ?? '';
    const dirParsed = parseSignatureHeaders(dirSig, dirInput, undefined);
    if (dirParsed.error || !dirParsed.present) throw new Error('missing_directory_signature');
    if (dirParsed.params.tag !== 'http-message-signatures-directory') {
      throw new Error('invalid_directory_signature_tag');
    }
    let authority: string;
    try {
      authority = new URL(url).host;
    } catch {
      throw new Error('invalid_directory_url');
    }
    const dirBase = buildSignatureBase(dirParsed, { '@authority': authority, 'content-digest': digestHeader });
    if (!dirBase || !dirParsed.signatureBytes) throw new Error('directory_signature_base_unavailable');
    const claimed = dirParsed.params.keyid;
    const candidates = claimed && byKid.has(claimed) ? [byKid.get(claimed) as Jwk] : Array.from(byKid.values());
    let possessed = false;
    for (const candidate of candidates) {
      if (await verifyEd25519(opts.subtle, candidate, dirParsed.signatureBytes, dirBase)) {
        possessed = true;
        break;
      }
    }
    if (!possessed) throw new Error('directory_possession_proof_failed');

    const expiresAtMs = ttlFromCacheControl(responseHeader(response.headers, 'cache-control'), opts.nowMs);
    for (const [kid, jwk] of byKid) {
      cache?.set(cacheKey(scope, url, kid), { kind: 'keys', jwk, fetchedAtMs: opts.nowMs, expiresAtMs });
    }
    const wanted = byKid.get(keyid);
    if (!wanted) return { ok: false, reason: 'keyid_not_published' };
    return { ok: true, jwk: wanted, keySource: 'directory' };
  } catch (error) {
    // Normalize unexpected throwables to a stable reason; never leak raw error text into an outcome.
    const known = new Set([
      'fetch_unavailable', 'directory_fetch_failed', 'directory_too_large', 'missing_content_digest',
      'content_digest_mismatch', 'invalid_directory_json', 'too_many_directory_keys',
      'no_valid_directory_keys', 'missing_directory_signature', 'invalid_directory_signature_tag',
      'invalid_directory_url', 'directory_signature_base_unavailable', 'directory_possession_proof_failed',
    ]);
    const message = error instanceof Error ? error.message : '';
    const reason = known.has(message) ? message : 'directory_fetch_failed';
    // Stale-if-error: a transient failure must not evict a key we already validated.
    if (cached?.kind === 'keys' && cached.jwk) {
      return { ok: true, jwk: cached.jwk, keySource: 'cache' };
    }
    cache?.set(ck, {
      kind: 'negative',
      fetchedAtMs: opts.nowMs,
      expiresAtMs: opts.nowMs + 60_000, // negative cache: 1 min (<= 5 min)
    });
    return { ok: false, reason };
  } finally {
    cancel();
  }
}

/**
 * Resolve the direct JWK Set URI for an agent. Protocol-01: an explicit path (including
 * `/jwks.json` or the well-known path) is a direct JWK Set URI and is NEVER extended. Only a
 * bare origin falls back to the well-known directory (earlier drafts / backward compatibility).
 */
export function directoryUrlFor(agentUrl: string): string {
  const url = new URL(agentUrl);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  if (path === '/') url.pathname = WELL_KNOWN_SUFFIX;
  else url.pathname = path;
  url.hash = '';
  return url.toString();
}

type SnapshotLookup =
  | { ok: true; jwk: Jwk }
  | { ok: false; reason: string };

/** Snapshot-only lookup: no fetch, no network, key scoped to one canonical agent URI. */
async function lookupSnapshotKey(
  keys: readonly Jwk[],
  keyid: string,
  nowMs: number,
  subtle: SubtleLike,
  keyIdsOnly = false,
): Promise<SnapshotLookup> {
  const nowSec = Math.floor(nowMs / 1000);
  if (keyIdsOnly) {
    const exact = sanitizeJwk(keys.find(({ kid }) => kid === keyid));
    return exact && keyTimeValid(exact, nowSec)
      ? { ok: true, jwk: exact }
      : { ok: false, reason: exact ? 'snapshot_key_outside_validity' : 'key_not_in_snapshot' };
  }
  const candidates = new Map<string, Jwk>();
  for (const raw of keys) {
    const jwk = sanitizeJwk(raw);
    if (!jwk || !keyTimeValid(jwk, nowSec)) continue;
    const thumb = await jwkThumbprint(jwk.x, subtle);
    candidates.set(thumb, jwk);
    if (jwk.kid) candidates.set(jwk.kid, jwk);
  }
  const wanted = candidates.get(keyid);
  if (!wanted) return { ok: false, reason: 'key_not_in_snapshot' };
  return { ok: true, jwk: wanted };
}

/* -------------------------------------------------------------------------- */
/* Async verification entry point                                              */
/* -------------------------------------------------------------------------- */

/**
 * Verify a Web Bot Auth request. Never throws; always returns NEUTRAL, VALID, or INVALID.
 * Every Signature-Input label is considered independently; any label that verifies wins.
 */
export async function verifyWebBotAuthRequest(opts: VerifyWebBotAuthOptions): Promise<WebBotAuthOutcome> {
  const options = opts ?? ({} as VerifyWebBotAuthOptions);
  const nowMs = Number.isFinite(options.nowMs) ? (options.nowMs as number) : Date.now();
  try {
    const set = parseSignatureHeadersMulti(options.rawSignature, options.rawInput, options.rawAgent);
    if (!set.present) return resolveOutcome({ state: 'absent' });
    if (set.error) return resolveOutcome({ state: 'parse_error', reason: set.error });

    const members = options.memberLabel
      ? set.members.filter((member) => member.label === options.memberLabel)
      : set.members;
    if (members.length === 0) return resolveOutcome({ state: 'absent', reason: 'no_matching_signature_label' });

    const subtle = options.subtle ?? getGlobalSubtle();
    if (!subtle) return resolveOutcome({ state: 'unverified', reason: 'crypto_unavailable' });

    const authority = options.authority ?? '';
    if (!authority || !isAscii(authority)) return resolveOutcome({ state: 'policy_error', reason: 'invalid_authority' });

    let neutralReason: string | null = null;
    let invalidReason: string | null = null;
    let mismatch = false;

    for (const parsed of members) {
      if (parsed.error) {
        invalidReason = parsed.error;
        continue;
      }
      const policy = enforcePolicy(parsed, nowMs);
      if (!policy.ok) {
        invalidReason = policy.reason ?? 'policy_failed';
        continue;
      }
      if (parsed.coveredRaw?.some((raw) =>
        raw.includes(';') && !/^"signature-agent";key="[A-Za-z0-9_*-]+"$/.test(raw)
      )) {
        invalidReason = 'unsupported_covered_component_parameter';
        continue;
      }
      const base = buildSignatureBase(parsed, {
        '@method': options.requestComponents?.['@method'],
        '@path': options.requestComponents?.['@path'],
        '@query': options.requestComponents?.['@query'],
        '@scheme': options.requestComponents?.['@scheme'],
        '@authority': authority,
        'signature-agent': parsed.agentComponentValue as string,
      });
      if (!base) {
        invalidReason = 'signature_base_unavailable';
        continue;
      }

      const agentUrl = parsed.agentUrl as string;
      const keyid = parsed.params.keyid as string;
      let jwk: Jwk | null = null;
      let keySource: 'directory' | 'cache' | 'snapshot' = 'directory';

      if (options.snapshotKeys !== undefined) {
        const lookup = await lookupSnapshotKey(
          options.snapshotKeys, keyid, nowMs, subtle, options.snapshotKeyIdsOnly
        );
        if (!lookup.ok) {
          neutralReason = lookup.reason; // fail-open: key_not_in_snapshot
          continue;
        }
        jwk = lookup.jwk;
        keySource = 'snapshot';
      } else {
        const directoryUrl = directoryUrlFor(agentUrl);
        const lookup = await fetchDirectoryKey(directoryUrl, keyid, {
          nowMs,
          subtle,
          fetch: options.fetch,
          cache: options.cache,
          keyScope: options.keyScope ?? '',
          timeoutMs: Number.isFinite(options.timeoutMs) ? (options.timeoutMs as number) : 5000,
          maxDirectoryBytes: Number.isFinite(options.maxDirectoryBytes) ? (options.maxDirectoryBytes as number) : 65_536,
          maxDirectoryKeys: Number.isFinite(options.maxDirectoryKeys) ? (options.maxDirectoryKeys as number) : 100,
        });
        if (!lookup.ok) {
          neutralReason = lookup.reason;
          continue;
        }
        jwk = lookup.jwk;
        keySource = lookup.keySource;
      }

      const valid = await verifyEd25519(subtle, jwk, parsed.signatureBytes as Uint8Array, base);
      if (!valid) {
        mismatch = true;
        continue;
      }
      return resolveOutcome({
        state: 'verified',
        keyid,
        agentUrl,
        directoryUrl: options.snapshotKeys !== undefined ? agentUrl : directoryUrlFor(agentUrl),
        keySource,
        verifiedAtMs: nowMs,
      });
    }

    // Inconclusive verification is always NEUTRAL; an authenticated mismatch stays INVALID.
    if (neutralReason) return resolveOutcome({ state: 'unverified', reason: neutralReason });
    if (mismatch) return resolveOutcome({ state: 'signature_mismatch' });
    return resolveOutcome({ state: 'policy_error', reason: invalidReason ?? 'policy_failed' });
  } catch {
    return resolveOutcome({ state: 'unverified', reason: 'verification_error' });
  }
}

/** Alias kept short for callers that prefer the canonical name. */
export const verifyWebBotAuth = verifyWebBotAuthRequest;
