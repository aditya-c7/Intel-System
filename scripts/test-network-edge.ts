/**
 * Network-edge shadow suite (dependency-free).
 *
 *   npx tsx scripts/test-network-edge.ts
 *
 * Covers the JA4H-style header digest (determinism, order sensitivity, duplicate
 * counting, non-reversibility, hostile input), the edge-derived TLS-lite vector
 * (labelling, additive normalization, no fabricated values), and the combined
 * network-layer hash (explicit 'unavailable', partial availability, determinism), and
 * the Worker's additive netFlags / netFlagsSources seal fields (structure check), and
 * the D2 signed edge-geo envelope (trusted source, fail-closed blanks, hint fallthrough).
 */
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { makeEdgeGeoVerifier } from '../src/lib/edgeGeoVerify.ts';
import {
  countryNameFromCode,
  readEdgeGeoHeaders,
  type EdgeGeoHeaders,
} from '../src/lib/geoFallbacks.ts';
import {
  EDGE_TLS_LABEL,
  TLS_FIELDS,
  ja4hStyleHash,
  networkLayerDetail,
  networkLayerHash,
  tlsLiteVector,
  type Ja4hStyleInput,
  type NetworkLayerInput,
  type TlsLiteInput,
} from '../src/lib/networkEdge.ts';
import { buildNetworkTruthShadow } from '../src/lib/networkTruthShadow.ts';

let passed = 0;
const failures: string[] = [];

function check(name: string, condition: boolean, detail = ''): void {
  if (condition) {
    passed += 1;
    console.log(`  PASS  ${name}${detail ? ` (${detail})` : ''}`);
    return;
  }
  failures.push(name);
  console.log(`  FAIL  ${name}${detail ? ` (${detail})` : ''}`);
}

function section(title: string): void {
  console.log(`\n=== ${title} ===`);
}

function noThrow<T>(fn: () => T): T | null {
  try {
    return fn();
  } catch {
    return null;
  }
}

const HEADERS = {
  method: 'GET',
  version: 'HTTP/2',
  headerNames: ['accept', 'user-agent', 'accept-language'],
  acceptLanguage: 'en-US,en;q=0.9',
  cookiePresent: false,
  refererPresent: true,
} satisfies Ja4hStyleInput;

const TLS: TlsLiteInput = {
  tlsVersion: 'TLS 1.3',
  ciphersSha1: 'a'.repeat(40),
  extensionsSha1: 'b'.repeat(40),
  requestPriority: 'u=0, i',
  edgeL4: 'QUIC',
};

/* -------------------------------------------------------------------------- */
/* ja4hStyleHash                                                               */
/* -------------------------------------------------------------------------- */
section('ja4hStyleHash — JA4H-style, NOT JA3/JA4');

const base = ja4hStyleHash(HEADERS);
check('returns a fixed-width 32-character lowercase hex digest', /^[0-9a-f]{32}$/.test(base), base);
check('same input is deterministic', base === ja4hStyleHash(HEADERS));

check(
  'HTTP method is case-normalized (GET == get)',
  base === ja4hStyleHash({ ...HEADERS, method: 'get' })
);
check(
  'header names are case-normalized (Accept == accept)',
  base === ja4hStyleHash({ ...HEADERS, headerNames: ['ACCEPT', 'USER-AGENT', 'ACCEPT-LANGUAGE'] })
);

const reordered = ja4hStyleHash({
  ...HEADERS,
  headerNames: ['user-agent', 'accept', 'accept-language'],
});
check('header ORDER is preserved (swapping two names changes the hash)', reordered !== base);

const duplicate = ja4hStyleHash({ ...HEADERS, headerNames: ['accept', 'accept'] });
const single = ja4hStyleHash({ ...HEADERS, headerNames: ['accept'] });
check('duplicates are counted (two "accept" != one "accept")', duplicate !== single);
check(
  'duplicate count is distinct from a different header name',
  duplicate !== ja4hStyleHash({ ...HEADERS, headerNames: ['accept', 'user-agent'] })
);

check('changing the method changes the hash', ja4hStyleHash({ ...HEADERS, method: 'POST' }) !== base);
check('changing the version changes the hash', ja4hStyleHash({ ...HEADERS, version: 'HTTP/1.1' }) !== base);
check(
  'changing Accept-Language changes the hash',
  ja4hStyleHash({ ...HEADERS, acceptLanguage: 'fr-FR' }) !== base
);
check('cookie presence toggles the hash', ja4hStyleHash({ ...HEADERS, cookiePresent: true }) !== base);
check(
  'referer presence toggles the hash',
  ja4hStyleHash({ ...HEADERS, refererPresent: false }) !== base
);

const emptyHash = ja4hStyleHash({});
const explicitUnavailable = ja4hStyleHash({
  method: 'unavailable',
  version: 'unavailable',
  headerNames: [],
  acceptLanguage: 'unavailable',
  cookiePresent: false,
  refererPresent: false,
});
check(
  'missing fields are encoded as explicit "unavailable", never invented defaults',
  emptyHash === explicitUnavailable,
  emptyHash
);

const secret = 'X-Super-Secret-Header-9f3c1';
const secretHash = ja4hStyleHash({ ...HEADERS, headerNames: [secret] });
check('digest is non-reversible (raw header value is not embedded)', !secretHash.includes(secret));

const hostileHashes = noThrow(() => [
  ja4hStyleHash(null as unknown as Ja4hStyleInput),
  ja4hStyleHash(42 as unknown as Ja4hStyleInput),
  ja4hStyleHash('GET' as unknown as Ja4hStyleInput),
  ja4hStyleHash({ method: 123 as unknown as string, headerNames: 7 as unknown as string[] }),
  ja4hStyleHash({ headerNames: [null, 5, {}, {}] as unknown as string[] }),
]);
check(
  'hostile field types do not throw and always return a string',
  hostileHashes !== null && hostileHashes.every((h) => typeof h === 'string' && h.length > 0)
);

const throwingGetter = noThrow(() =>
  ja4hStyleHash({
    get method(): string {
      throw new Error('hostile getter');
    },
    version: 'HTTP/2',
  })
);
check('a throwing getter is contained and yields "unavailable"', throwingGetter === 'unavailable', throwingGetter ?? 'threw');

const hostileNames = noThrow(() =>
  ja4hStyleHash({ headerNames: [null, 'accept', {}, 'accept'] as unknown as string[] })
);
check(
  'hostile header-name arrays are counted deterministically without throwing',
  hostileNames !== null &&
    hostileNames === ja4hStyleHash({ headerNames: [null, 'accept', {}, 'accept'] as unknown as string[] })
);

/* -------------------------------------------------------------------------- */
/* tlsLiteVector — edge-derived TLS components, NEVER JA3/JA4                 */
/* -------------------------------------------------------------------------- */
section('tlsLiteVector — edge-derived TLS components');

const vector = tlsLiteVector(TLS);
check('label is exactly "edge-derived TLS components"', vector.label === EDGE_TLS_LABEL, vector.label);
check(
  'serialized vector makes no JA3/JA4 claim',
  !/ja\s*[-_]?\s*[34]\b/i.test(JSON.stringify(vector)),
  JSON.stringify(vector)
);
check(
  'all five supplied fields are reported available',
  vector.available.length === TLS_FIELDS.length && vector.unavailable.length === 0
);
check(
  'every component is a bounded weight in [0,1)',
  TLS_FIELDS.every((f) => vector.components[f] >= 0 && vector.components[f] < 1)
);
check(
  'score is the mean of additive components and bounded [0,1)',
  Math.abs(vector.score - TLS_FIELDS.reduce((s, f) => s + vector.components[f], 0) / TLS_FIELDS.length) < 1e-6 &&
    vector.score >= 0 &&
    vector.score < 1,
  String(vector.score)
);

const emptyVector = tlsLiteVector({});
check(
  'all-missing input lists every field as unavailable with zero weights',
  emptyVector.available.length === 0 &&
    emptyVector.unavailable.length === TLS_FIELDS.length &&
    TLS_FIELDS.every((f) => emptyVector.components[f] === 0),
  JSON.stringify(emptyVector.unavailable)
);
check(
  'all-missing input yields "unavailable" digest and zero score — no fabricated fingerprint',
  emptyVector.digest === 'unavailable' && emptyVector.score === 0
);

const badSha = tlsLiteVector({ ciphersSha1: 'deadbeef', extensionsSha1: 'xyz' });
check(
  'malformed SHA-1 values are treated as unavailable, not hashed as real data',
  badSha.unavailable.includes('ciphersSha1') &&
    badSha.unavailable.includes('extensionsSha1') &&
    badSha.components.ciphersSha1 === 0 &&
    badSha.components.extensionsSha1 === 0
);
check(
  'valid 40-hex SHA-1 is accepted case-insensitively',
  tlsLiteVector({ ciphersSha1: 'A'.repeat(40) }).digest === tlsLiteVector({ ciphersSha1: 'a'.repeat(40) }).digest
);

check('TLS vector is deterministic', JSON.stringify(tlsLiteVector(TLS)) === JSON.stringify(vector));
check(
  'changing a TLS component changes the vector digest',
  tlsLiteVector({ ...TLS, tlsVersion: 'TLS 1.2' }).digest !== vector.digest
);

const hostileVector = noThrow(() => tlsLiteVector(null as unknown as TlsLiteInput));
check(
  'hostile TLS input does not throw and reports all-unavailable vector',
  hostileVector !== null && hostileVector.digest === 'unavailable' && hostileVector.label === EDGE_TLS_LABEL
);

/* -------------------------------------------------------------------------- */
/* networkLayerHash / networkLayerDetail                                      */
/* -------------------------------------------------------------------------- */
section('networkLayerHash — combined, no fabricated values');

const combined: NetworkLayerInput = { ja4h: HEADERS, tls: TLS };
const combinedHash = networkLayerHash(combined);
check('combined hash is a fixed-width digest when data is available', /^[0-9a-f]{32}$/.test(combinedHash), combinedHash);
check('combined hash is deterministic', combinedHash === networkLayerHash(combined));
check(
  'changing the JA4H layer changes the combined hash',
  networkLayerHash({ ...combined, ja4h: { ...HEADERS, method: 'POST' } }) !== combinedHash
);
check(
  'changing the TLS layer changes the combined hash',
  networkLayerHash({ ...combined, tls: { ...TLS, tlsVersion: 'TLS 1.2' } }) !== combinedHash
);

check(
  'no inputs at all yields the literal "unavailable" (never a fake fingerprint)',
  networkLayerHash({}) === 'unavailable' && networkLayerHash(null as unknown as NetworkLayerInput) === 'unavailable'
);

const tlsOnly = networkLayerDetail({ tls: TLS });
check(
  'with only TLS data, the ja4h layer is explicitly "unavailable"',
  tlsOnly.ja4h === 'unavailable' && tlsOnly.unavailable.includes('ja4h') && !tlsOnly.unavailable.includes('tls')
);
check(
  'partial availability still emits a real combined digest',
  tlsOnly.available && /^[0-9a-f]{32}$/.test(tlsOnly.hash)
);

const ja4hOnly = networkLayerDetail({ ja4h: HEADERS });
check(
  'with only header data, the TLS layer is explicitly "unavailable"',
  ja4hOnly.tls.digest === 'unavailable' && ja4hOnly.unavailable.includes('tls')
);

check(
  'detail.ja4h matches the standalone JA4H-style digest',
  networkLayerDetail(combined).ja4h === ja4hStyleHash(HEADERS)
);
check(
  'combined digest is non-reversible (raw tokens are not embedded)',
  !combinedHash.includes(secret) && !combinedHash.includes('QUIC') && !combinedHash.includes('HTTP/2')
);

const hostileCombined = noThrow(() => networkLayerDetail({ ja4h: 5 as unknown as Ja4hStyleInput, tls: 'x' as unknown as TlsLiteInput }));
check(
  'hostile combined input does not throw and degrades to "unavailable"',
  hostileCombined !== null && hostileCombined.hash === 'unavailable' && hostileCombined.available === false
);

/* -------------------------------------------------------------------------- */
/* buildNetworkTruthShadow — flag-gated additive diagnostic                    */
/* -------------------------------------------------------------------------- */
section('buildNetworkTruthShadow — additive-only, descriptive, fails closed');

// Flag-off parity: with no genuine signal the builder returns undefined, so the two
// conditional spreads emit no new key. Input objects are never mutated.
const flagOffInput = {
  edgeTransport: { httpProtocol: 'unavailable', clientTcpRtt: null, colo: '' },
  geo: { countryCode: '', country: '' },
  proxyDetails: { provider: 'unknown', observedAt: 'not-a-date' },
  observedRttMs: null,
};
const flagOffSnapshot = JSON.stringify(flagOffInput);
const flagOffShadow = noThrow(() => buildNetworkTruthShadow(flagOffInput));
check(
  'flag-off / no genuine signal emits no diagnostic key',
  flagOffShadow === undefined && JSON.stringify(flagOffInput) === flagOffSnapshot
);
check(
  'absent input and hostile primitives also emit no key',
  buildNetworkTruthShadow() === undefined &&
    buildNetworkTruthShadow(null) === undefined &&
    buildNetworkTruthShadow(42) === undefined
);

// Flag-on: only the four additive namespaced fields appear, with descriptive values.
const shadowInput = {
  edgeTransport: { httpProtocol: 'HTTP/3', clientTcpRtt: 0, colo: 'SFO' },
  geo: { countryCode: 'US', country: 'United States' },
  proxyDetails: {
    proxy: true,
    provider: 'ExampleRelay',
    observedAt: '2026-11-24T10:00:00Z',
    reason: 'supplied by producer',
  },
  observedRttMs: 42,
};
const shadowSnapshot = JSON.stringify(shadowInput);
const shadow = buildNetworkTruthShadow(shadowInput);
const shadowKeys = shadow ? Object.keys(shadow).sort() : [];
check(
  'flag-on emits only the four additive namespaced keys',
  JSON.stringify(shadowKeys) ===
    JSON.stringify(['edgeTransport', 'lightDistance', 'proxyObservedAt', 'proxyProvider']),
  shadowKeys.join(',')
);
check(
  'proxy provider and observation time are surfaced only when genuine',
  shadow?.proxyProvider === 'ExampleRelay' && shadow?.proxyObservedAt === '2026-11-24T10:00:00.000Z'
);
check(
  'QUIC normalization is descriptive and nulls a 0 ms TCP RTT placeholder on QUIC',
  shadow?.edgeTransport?.quicNormalized.status === 'quic_signal_present' &&
    shadow.edgeTransport.quicNormalized.basis === 'httpProtocol' &&
    typeof shadow.edgeTransport.quicNormalized.zeroTcpRttNote === 'string'
);
check(
  'effective RTT source is descriptive (client-reported fallback here)',
  shadow?.edgeTransport?.effectiveRttSource.source === 'clientReportedRtt'
);
check(
  'light distance is labelled approximation / not JA4L with a descriptive direction',
  /approximation/i.test(shadow?.lightDistance?.label ?? '') &&
    /not JA4L/i.test(shadow?.lightDistance?.label ?? '') &&
    /client → edge colo SFO/.test(shadow?.lightDistance?.direction ?? '')
);
check(
  'mirror carries no verdict, score, tier, confidence or verification claim',
  !/verdict|score|\btier\b|confidence|verified|verification|isBot/i.test(
    JSON.stringify(shadow ?? null)
  ),
  JSON.stringify(shadow ?? null)
);
check('flag-on never mutates its inputs', JSON.stringify(shadowInput) === shadowSnapshot);
check(
  'builder is deterministic for identical inputs',
  JSON.stringify(buildNetworkTruthShadow(shadowInput)) === JSON.stringify(shadow)
);

const partialShadow = buildNetworkTruthShadow({ proxyDetails: { provider: 'RelayCo' } });
check(
  'only genuinely supplied members are present (absent ones are not fabricated)',
  partialShadow !== undefined &&
    Object.keys(partialShadow).length === 1 &&
    partialShadow.proxyProvider === 'RelayCo' &&
    !('proxyObservedAt' in partialShadow) &&
    !('edgeTransport' in partialShadow) &&
    !('lightDistance' in partialShadow)
);

// Hostile inputs fail closed: no throw, no invented provider/time/direction.
const hostileShadow = noThrow(() =>
  buildNetworkTruthShadow({
    get edgeTransport() {
      throw new Error('hostile getter');
    },
    geo: [],
    proxyDetails: 42,
    observedRttMs: Number.NaN,
  })
);
check('throwing getters and hostile shapes fail closed without throwing', hostileShadow === undefined);

const unavailableShadow = buildNetworkTruthShadow({
  edgeTransport: { httpProtocol: 'unknown', clientTcpRtt: -1, colo: 'n/a' },
  proxyDetails: { provider: 'unavailable', observedAt: 'garbage' },
  observedRttMs: 0,
});
check(
  'unavailable tokens and non-positive RTTs never become fabricated values',
  unavailableShadow === undefined
);
check(
  'over-long hostile provider strings fail closed',
  buildNetworkTruthShadow({ proxyDetails: { provider: 'x'.repeat(500) } }) === undefined
);

/* -------------------------------------------------------------------------- */
/* Worker seal — additive netFlags / netFlagsSources in x-intel-edge-geo       */
/* (structure check: worker/index.js cannot be imported here, so its source    */
/* is verified textually — same approach the repo's other .mjs suites use)     */
/* -------------------------------------------------------------------------- */

section("worker seal — netFlags + netFlagsSources (additive)");

const workerSource = readFileSync(new URL('./../worker/index.js', import.meta.url), 'utf8');

// The Worker declares this as `async function buildEdgeGeoHeader(request, env)`, so match the
// declaration structurally instead of depending on exact modifiers/parameters.
const buildEdgeGeoMatch =
  /(?:^|\n)\s*(?:async\s+)?function\s+buildEdgeGeoHeader\s*\(/.exec(workerSource);
const buildEdgeGeoStart = buildEdgeGeoMatch ? buildEdgeGeoMatch.index : -1;
// Search AFTER the whole matched declaration, otherwise the header itself is re-matched.
const afterHeader = buildEdgeGeoMatch ? buildEdgeGeoMatch.index + buildEdgeGeoMatch[0].length : -1;
const nextFunctionMatch =
  afterHeader > 0 ? /(?:^|\n)\s*(?:async\s+)?function\s+/.exec(workerSource.slice(afterHeader)) : null;
const buildEdgeGeoEnd = nextFunctionMatch ? afterHeader + nextFunctionMatch.index : -1;
check(
  'buildEdgeGeoHeader exists and is locatable',
  buildEdgeGeoStart > 0 && buildEdgeGeoEnd > buildEdgeGeoStart
);
const sealFn =
  buildEdgeGeoStart > 0 && buildEdgeGeoEnd > buildEdgeGeoStart
    ? workerSource.slice(buildEdgeGeoStart, buildEdgeGeoEnd)
    : '';

check(
  'payload carries netFlags and netFlagsSources alongside asn/organization',
  sealFn.includes('organization: cfString(cf.asOrganization)') &&
    sealFn.includes('netFlags: netFlagsSeal.netFlags') &&
    sealFn.includes('netFlagsSources: netFlagsSeal.netFlagsSources') &&
    sealFn.indexOf('netFlags: netFlagsSeal.netFlags') >
      sealFn.indexOf('organization: cfString(cf.asOrganization)')
);

check(
  'seal fields appear exactly once (additive, no duplication)',
  (sealFn.match(/netFlags: netFlagsSeal\.netFlags/g) ?? []).length === 1 &&
    (sealFn.match(/netFlagsSources: netFlagsSeal\.netFlagsSources/g) ?? []).length === 1
);

check(
  'worker imports the generated netIntelTable module',
  workerSource.includes("from '../src/lib/netIntelTable.ts'") &&
    workerSource.includes('netLookup') &&
    workerSource.includes('NET_INTEL_META')
);

check(
  'netFlagSeal helper is defensive (try/catch, 0 = no data, never throws)',
  /function netFlagSeal\(request\)/.test(workerSource) &&
    /netFlagSeal[\s\S]*?try\s*\{[\s\S]*?\}\s*catch/.test(workerSource)
);

check(
  'existing seal contract untouched: v, asn, organization, rtt fields still present',
  sealFn.includes('v: 1') &&
    sealFn.includes('asn:') &&
    sealFn.includes('clientRttMs:') &&
    sealFn.includes('rttTransport:') &&
    sealFn.includes('rttStatus:')
);

check(
  'netFlagsSources is a plain string sourced from NET_INTEL_META provenance',
  /NET_FLAG_SOURCES[\s\S]*?NET_INTEL_META\.sources[\s\S]*?\.join\('\,'\)/.test(workerSource)
);

/* -------------------------------------------------------------------------- */
/* D2 edge-geo envelope — read-only src/lib assertions                         */
/* -------------------------------------------------------------------------- */
section('D2 edge-geo — signature trust, fail-closed blanks, hint fallthrough');

// The verifier is a src/lib factory; HMAC generation uses only a Node built-in, so the
// assertions below never touch server.ts, scoring or verdict fields.
const EDGE_GEO_SECRET = 'edge-geo-shadow-suite-secret-32-chars';
const verifyEdgeGeo = makeEdgeGeoVerifier([EDGE_GEO_SECRET]);

function signEdgeGeoEnvelope(payload: Record<string, unknown>): string {
  return createHmac('sha256', EDGE_GEO_SECRET).update(JSON.stringify(payload)).digest('hex');
}

function encodeEdgeGeoEnvelope(payload: Record<string, unknown>, sig?: string): string {
  // Signature last, exactly like the Worker: removing `sig` reproduces JSON.stringify(payload).
  return encodeURIComponent(JSON.stringify(sig === undefined ? payload : { ...payload, sig }));
}

const GEO_PAYLOAD: Record<string, unknown> = {
  v: 1,
  country: 'NL',
  city: 'Amsterdam',
  latitude: '52.3676',
  longitude: '4.9041',
  asn: '15169',
  organization: 'Google LLC',
  netFlags: 8,
  netFlagsSources: 'd2-shadow-feed',
};

const blankUnverified = {
  city: '',
  region: '',
  country: '',
  countryCode: '',
  timezone: '',
  latitude: null,
  longitude: null,
  asn: '',
  organization: '',
  postalCode: '',
  regionCode: '',
  continent: '',
  accuracyRadius: null,
  asnNetwork: '',
  netFlags: null,
  netFlagsSources: '',
  verifiedBotCategory: '',
  isTorNetwork: false,
  trusted: false,
  source: 'unverified',
} satisfies EdgeGeoHeaders;

// 1. Correct HMAC over JSON.stringify(payload) -> full trust, every field preserved.
const signedGeo = readEdgeGeoHeaders(
  { 'x-intel-edge-geo': encodeEdgeGeoEnvelope(GEO_PAYLOAD, signEdgeGeoEnvelope(GEO_PAYLOAD)) },
  verifyEdgeGeo
);
check(
  'valid signed x-intel-edge-geo is trusted with cloudflare source',
  signedGeo.trusted === true && signedGeo.source === 'cloudflare',
  `trusted=${signedGeo.trusted}, source=${signedGeo.source}`
);
check(
  'signed envelope preserves country, coordinates, ASN and sealed net-intel fields',
  signedGeo.countryCode === 'NL' &&
    signedGeo.country === countryNameFromCode('NL') &&
    signedGeo.latitude === 52.3676 &&
    signedGeo.longitude === 4.9041 &&
    signedGeo.asn === 'AS15169' &&
    signedGeo.organization === 'Google LLC' &&
    signedGeo.netFlags === 8 &&
    signedGeo.netFlagsSources === 'd2-shadow-feed',
  JSON.stringify(signedGeo)
);

// Cloudflare's Tor sentinel lives in `country: 'T1'`; it must survive signature verification.
const TOR_PAYLOAD: Record<string, unknown> = {
  v: 1,
  country: 'T1',
  latitude: '52.3676',
  longitude: '4.9041',
  asn: '15169',
  netFlags: 8,
};
const signedTor = readEdgeGeoHeaders(
  { 'x-intel-edge-geo': encodeEdgeGeoEnvelope(TOR_PAYLOAD, signEdgeGeoEnvelope(TOR_PAYLOAD)) },
  verifyEdgeGeo
);
check(
  'signed Tor sentinel is preserved without inventing a country',
  signedTor.trusted === true &&
    signedTor.source === 'cloudflare' &&
    signedTor.isTorNetwork === true &&
    signedTor.country === '' &&
    signedTor.countryCode === '' &&
    signedTor.latitude === 52.3676 &&
    signedTor.longitude === 4.9041 &&
    signedTor.asn === 'AS15169',
  JSON.stringify(signedTor)
);

// 2. A well-formed signature field with the wrong MAC fails closed: NO raw-header fallthrough.
const forgedGeo = readEdgeGeoHeaders(
  {
    'x-intel-edge-geo': encodeEdgeGeoEnvelope(GEO_PAYLOAD, '0'.repeat(64)),
    'x-vercel-ip-country': 'US',
    'x-vercel-ip-latitude': '40.7128',
  },
  verifyEdgeGeo
);
const forgedRecord = forgedGeo as unknown as Record<string, unknown>;
check(
  'wrong signature yields the all-blank unverified result (no raw fallthrough)',
  Object.keys(forgedGeo).length === Object.keys(blankUnverified).length &&
    Object.entries(blankUnverified).every(([key, value]) => forgedRecord[key] === value),
  JSON.stringify(forgedGeo)
);

// 3. Unsigned lookalikes are decoded as evidence only: fields present, never trusted.
const unsignedGeo = readEdgeGeoHeaders({
  'x-intel-edge-geo': encodeEdgeGeoEnvelope(GEO_PAYLOAD),
});
check(
  'unsigned header parses fields but is an untrusted hint',
  unsignedGeo.trusted === false &&
    unsignedGeo.source === 'hint' &&
    unsignedGeo.countryCode === 'NL' &&
    unsignedGeo.latitude === 52.3676 &&
    unsignedGeo.longitude === 4.9041 &&
    unsignedGeo.asn === 'AS15169',
  `source=${unsignedGeo.source}, country=${unsignedGeo.countryCode}`
);

const noVerifierGeo = readEdgeGeoHeaders({
  'x-intel-edge-geo': encodeEdgeGeoEnvelope(GEO_PAYLOAD, signEdgeGeoEnvelope(GEO_PAYLOAD)),
});
check(
  'signed envelope read without a verifier degrades to hint, never trusted',
  noVerifierGeo.trusted === false &&
    noVerifierGeo.source === 'hint' &&
    noVerifierGeo.countryCode === 'NL' &&
    noVerifierGeo.asn === 'AS15169',
  `source=${noVerifierGeo.source}`
);

// 4. Malformed envelopes are ignored and raw Vercel / Cloudflare headers still apply.
const malformedEnvelopes = ['{', '%E0%A4%A', '[]', 'null', '42', '"x"'];
check(
  'malformed envelopes fall through to raw platform headers without throwing',
  malformedEnvelopes.every((raw) => {
    const result = noThrow(() =>
      readEdgeGeoHeaders({ 'x-intel-edge-geo': raw, 'x-vercel-ip-country': 'US' }, verifyEdgeGeo)
    );
    return (
      result !== null && result.trusted === false && result.source === 'vercel' && result.countryCode === 'US'
    );
  }),
  malformedEnvelopes.join(' | ')
);

const rawVercelGeo = readEdgeGeoHeaders(
  {
    'x-intel-edge-geo': '{not json',
    'x-vercel-ip-country': 'US',
    'x-vercel-ip-city': 'New%20York',
    'x-vercel-ip-latitude': '40.7128',
    'x-vercel-ip-longitude': '-74.0060',
    'x-vercel-ip-asn': '15169',
  },
  verifyEdgeGeo
);
check(
  'raw Vercel fields survive a malformed signed-looking header, untrusted',
  rawVercelGeo.source === 'vercel' &&
    rawVercelGeo.trusted === false &&
    rawVercelGeo.countryCode === 'US' &&
    rawVercelGeo.city === 'New York' &&
    rawVercelGeo.latitude === 40.7128 &&
    rawVercelGeo.longitude === -74.006 &&
    rawVercelGeo.asn === 'AS15169',
  JSON.stringify(rawVercelGeo)
);

const rawCloudflareGeo = readEdgeGeoHeaders(
  {
    'x-intel-edge-geo': '%',
    'cf-ipcountry': 'GB',
    'cf-ray': 'd2-shadow-ray',
    'cf-iplatitude': '51.5074',
    'cf-iplongitude': '-0.1278',
    'cf-asn': '13335',
  },
  verifyEdgeGeo
);
check(
  'raw Cloudflare fields survive a malformed signed-looking header, untrusted',
  rawCloudflareGeo.source === 'cloudflare' &&
    rawCloudflareGeo.trusted === false &&
    rawCloudflareGeo.countryCode === 'GB' &&
    rawCloudflareGeo.latitude === 51.5074 &&
    rawCloudflareGeo.longitude === -0.1278 &&
    rawCloudflareGeo.asn === 'AS13335',
  JSON.stringify(rawCloudflareGeo)
);

// 5. Read-only contract: no scoring / verdict surface is introduced by the edge-geo reader.
check(
  'edge-geo result carries no score, verdict, tier, confidence or bot claim',
  !/score|verdict|\btier\b|confidence|isBot/i.test(JSON.stringify(signedGeo)),
  JSON.stringify(signedGeo)
);

/* -------------------------------------------------------------------------- */
/* P2 — transport telemetry uses the same MAC trust as geo fields              */
/* -------------------------------------------------------------------------- */

const serverSource = readFileSync(new URL('../server.ts', import.meta.url), 'utf8');
check(
  'readEdgeTransport requires the edge-trust flag instead of parsing raw headers',
  serverSource.includes('function readEdgeTransport(req: express.Request, edgeTrusted: boolean)') &&
    /if \(!edgeTrusted\) \{[\s\S]{0,240}return \{ \.\.\.unavailable, ja3/.test(serverSource),
  'readEdgeTransport(req, edgeTrusted) with an untrusted early return'
);
check(
  'both readEdgeTransport call sites pass the MAC-derived edgeTrusted flag',
  (serverSource.match(/readEdgeTransport\(req, edgeTrusted\)/g) || []).length === 2 &&
    !serverSource.includes('readEdgeTransport(req)'),
  `${(serverSource.match(/readEdgeTransport\(req, edgeTrusted\)/g) || []).length} gated call sites`
);

/* -------------------------------------------------------------------------- */

console.log(`\nRESULT: ${passed} passed, ${failures.length} failed`);
if (failures.length > 0) {
  console.log(`FAILED: ${failures.join(' | ')}`);
  process.exit(1);
}
