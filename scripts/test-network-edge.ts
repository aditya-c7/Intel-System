/**
 * Network-edge shadow suite (dependency-free).
 *
 *   npx tsx scripts/test-network-edge.ts
 *
 * Covers the JA4H-style header digest (determinism, order sensitivity, duplicate
 * counting, non-reversibility, hostile input), the edge-derived TLS-lite vector
 * (labelling, additive normalization, no fabricated values), and the combined
 * network-layer hash (explicit 'unavailable', partial availability, determinism), and
 * the Worker's additive netFlags / netFlagsSources seal fields (structure check).
 */
import { readFileSync } from 'node:fs';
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

const buildEdgeGeoStart = workerSource.indexOf('function buildEdgeGeoHeader(request)');
const buildEdgeGeoEnd = workerSource.indexOf('\nfunction ', buildEdgeGeoStart + 1);
check(
  'buildEdgeGeoHeader exists and is locatable',
  buildEdgeGeoStart > 0 && buildEdgeGeoEnd > buildEdgeGeoStart
);
const sealFn = buildEdgeGeoStart > 0 ? workerSource.slice(buildEdgeGeoStart, buildEdgeGeoEnd) : '';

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

console.log(`\nRESULT: ${passed} passed, ${failures.length} failed`);
if (failures.length > 0) {
  console.log(`FAILED: ${failures.join(' | ')}`);
  process.exit(1);
}
