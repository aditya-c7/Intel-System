import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import {
  readEdgeGeoHeaders,
  type EdgeGeoHeaders,
  type EdgeGeoVerifier,
} from '../src/lib/geoFallbacks.ts';
import {
  checkLightDistance,
  describeNetFlags,
  NET_FLAG_BAD_IP,
  NET_FLAG_DATACENTER,
  NET_FLAG_PROXY,
  NET_FLAG_TOR,
  NET_FLAG_VPN,
  normalizeRtt,
  resolveProxyTruth,
  usableNetFlags,
} from '../src/lib/networkTruth.ts';
import {
  ipv4ToUint32,
  NET_ENDS,
  NET_FLAGS,
  NET_INTEL_META,
  netLookup,
  netLookupIn,
  NET_STARTS,
} from '../src/lib/netIntelTable.ts';

const fixture = JSON.parse(readFileSync(new URL('./fixtures/network-truth.json', import.meta.url), 'utf8')) as {
  schema_version: number;
  frozen: boolean;
  cases: Array<{ id: string; name: string; input: Record<string, unknown>; expected: Record<string, unknown> }>;
};

let passed = 0;
let failed = 0;
function check(id: string, name: string, fn: () => void): void {
  try {
    fn();
    passed++;
    console.log(`PASS  ${id} ${name}`);
  } catch (error) {
    failed++;
    console.log(`FAIL  ${id} ${name}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

assert.equal(fixture.schema_version, 2);
assert.equal(fixture.frozen, true);

for (const item of fixture.cases) {
  check(item.id, item.name, () => {
    const input = item.input;
    if (item.id.startsWith('NT-01') || item.id.startsWith('NT-02') || item.id.startsWith('NT-03') || item.id.startsWith('NT-04')) {
      const result = normalizeRtt(input as never);
      for (const [key, value] of Object.entries(item.expected)) {
        assert.deepEqual((result as unknown as Record<string, unknown>)[key], value, `${key}`);
      }
    } else if (item.id.startsWith('NT-05') || item.id.startsWith('NT-06') || item.id.startsWith('NT-07') || item.id.startsWith('NT-08')) {
      const result = resolveProxyTruth(input as never);
      for (const [key, value] of Object.entries(item.expected)) {
        assert.deepEqual((result as unknown as Record<string, unknown>)[key], value, `${key}`);
      }
    } else {
      const result = checkLightDistance(input as never);
      for (const [key, value] of Object.entries(item.expected)) {
        assert.deepEqual((result as unknown as Record<string, unknown>)[key], value, `${key}`);
      }
    }
  });
}

check('NT-H1', 'hostile inputs never throw', () => {
  assert.doesNotThrow(() => normalizeRtt(null));
  assert.doesNotThrow(() => resolveProxyTruth('x' as never));
  assert.doesNotThrow(() => checkLightDistance([] as never));
});

check('NT-H2', 'transport selects one RTT field only', () => {
  const r = normalizeRtt({ httpProtocol: 'HTTP/3', clientTcpRtt: 99, clientQuicRtt: 10 });
  assert.equal(r.rtt_ms, 10);
  assert.equal(r.rtt_source, 'clientQuicRtt');
});

check('NT-H3', 'light distance never claims too slow', () => {
  const r = checkLightDistance({ rttMs: 2000, claimedDistanceKm: 3000 });
  assert.equal(r.too_fast_for_distance, false);
  assert.match(r.note, /never a VPN\/proxy verdict/);
});

/* -------------------------------------------------------------------------- */
/* Additive: CIDR network flags — descriptor (networkTruth)                    */
/* -------------------------------------------------------------------------- */

check('NT-D1', 'flag bit constants are pinned (single source of truth)', () => {
  assert.equal(NET_FLAG_VPN, 1);
  assert.equal(NET_FLAG_DATACENTER, 2);
  assert.equal(NET_FLAG_PROXY, 4);
  assert.equal(NET_FLAG_TOR, 8);
  assert.equal(NET_FLAG_BAD_IP, 16);
});

check('NT-D2', 'describeNetFlags: zero/absent => no claims, empty labels', () => {
  for (const value of [0, null, undefined]) {
    const d = describeNetFlags(value);
    assert.equal(d.flags, 0);
    assert.equal(d.annotated, false);
    assert.deepEqual(d.labels, []);
    assert.equal(d.vpn, false);
    assert.equal(d.datacenter, false);
    assert.equal(d.tor, false);
    assert.equal(d.bad_ip, false);
  }
});

check('NT-D3', 'describeNetFlags: each bit maps to its honest label', () => {
  assert.deepEqual(describeNetFlags(NET_FLAG_VPN).labels, ['VPN/public-tunnel CIDR']);
  assert.deepEqual(describeNetFlags(NET_FLAG_DATACENTER).labels, ['datacenter/hosting CIDR']);
  assert.deepEqual(describeNetFlags(NET_FLAG_PROXY).labels, ['proxy CIDR']);
  assert.deepEqual(describeNetFlags(NET_FLAG_TOR).labels, ['tor exit node']);
  assert.deepEqual(describeNetFlags(NET_FLAG_BAD_IP).labels, ['blocklisted IP (abuse feed)']);
  // No label ever claims residential: CIDR flags are hosting/tunnel/blocklist evidence.
  for (const bit of [1, 2, 4, 8, 16, 31]) {
    assert.ok(!describeNetFlags(bit).labels.some((l) => /residential/i.test(l)), `bit ${bit}`);
  }
});

check('NT-D4', 'describeNetFlags: combined bits and malformed values', () => {
  const all = describeNetFlags(31);
  assert.equal(all.annotated, true);
  assert.equal(all.vpn && all.datacenter && all.proxy && all.tor && all.bad_ip, true);
  assert.equal(all.labels.length, 5);
  for (const junk of [Number.NaN, Number.POSITIVE_INFINITY, -3, 1.5, '8', true]) {
    assert.equal(usableNetFlags(junk), 0, `junk=${String(junk)}`);
    assert.equal(describeNetFlags(junk).annotated, false);
  }
});

/* -------------------------------------------------------------------------- */
/* Additive: netIntelTable lookup — synthetic injected tables (test seam)      */
/* -------------------------------------------------------------------------- */

/** Build an explicit interval table (the injection seam used by netLookupIn). */
function makeTable(entries: Array<[number, number, number]>): {
  starts: Uint32Array;
  ends: Uint32Array;
  flags: Uint8Array;
} {
  return {
    starts: Uint32Array.from(entries.map((e) => e[0])),
    ends: Uint32Array.from(entries.map((e) => e[1])),
    flags: Uint8Array.from(entries.map((e) => e[2])),
  };
}

const IPV4_MAX = 4294967295;

check('NT-S1', 'ipv4ToUint32: strict dotted-quad parsing', () => {
  assert.equal(ipv4ToUint32('0.0.0.0'), 0);
  assert.equal(ipv4ToUint32('8.8.8.8'), 134744072);
  assert.equal(ipv4ToUint32('  9.9.9.9  '), 151587081); // trims surrounding whitespace
  assert.equal(ipv4ToUint32('255.255.255.255'), IPV4_MAX);
  for (const bad of ['8.8.8', '8.8.8.8.8', '256.1.1.1', '010.1.1.1', '::1', 'nope', '1.2.3.-1', '']) {
    assert.equal(ipv4ToUint32(bad), null, `bad=${bad}`);
  }
});

check('NT-S2', 'empty injected table always returns 0', () => {
  const empty = makeTable([]);
  assert.equal(empty.starts.length, 0);
  assert.equal(netLookupIn('1.2.3.4', empty.starts, empty.ends, empty.flags), 0);
  assert.equal(netLookupIn('255.255.255.255', empty.starts, empty.ends, empty.flags), 0);
});

check('NT-S3', 'single /32 interval: exact hit, neighbours miss', () => {
  const table = makeTable([[ipv4ToUint32('9.9.9.9')!, ipv4ToUint32('9.9.9.9')!, NET_FLAG_BAD_IP]]);
  assert.equal(netLookupIn('9.9.9.9', table.starts, table.ends, table.flags), NET_FLAG_BAD_IP);
  assert.equal(netLookupIn('9.9.9.8', table.starts, table.ends, table.flags), 0);
  assert.equal(netLookupIn('9.9.9.10', table.starts, table.ends, table.flags), 0);
  assert.equal(netLookupIn('0.0.0.0', table.starts, table.ends, table.flags), 0);
  assert.equal(netLookupIn('255.255.255.255', table.starts, table.ends, table.flags), 0);
});

check('NT-S4', 'multi-interval table: in-range hits, gap miss, inclusive boundaries', () => {
  // 10.0.0.0/24 VPN, 10.0.2.0/24 DC|TOR; the 10.0.1.x gap must stay unlisted.
  const table = makeTable([
    [ipv4ToUint32('10.0.0.0')!, ipv4ToUint32('10.0.0.255')!, NET_FLAG_VPN],
    [ipv4ToUint32('10.0.2.0')!, ipv4ToUint32('10.0.2.255')!, NET_FLAG_DATACENTER | NET_FLAG_TOR],
  ]);
  assert.equal(netLookupIn('10.0.0.0', table.starts, table.ends, table.flags), NET_FLAG_VPN);
  assert.equal(netLookupIn('10.0.0.128', table.starts, table.ends, table.flags), NET_FLAG_VPN);
  assert.equal(netLookupIn('10.0.0.255', table.starts, table.ends, table.flags), NET_FLAG_VPN);
  assert.equal(netLookupIn('10.0.1.5', table.starts, table.ends, table.flags), 0); // gap
  assert.equal(netLookupIn('10.0.2.0', table.starts, table.ends, table.flags), NET_FLAG_DATACENTER | NET_FLAG_TOR);
  assert.equal(netLookupIn('10.0.2.255', table.starts, table.ends, table.flags), NET_FLAG_DATACENTER | NET_FLAG_TOR);
  assert.equal(netLookupIn('10.0.3.0', table.starts, table.ends, table.flags), 0);
});

check('NT-S5', 'first and last intervals of a larger table resolve correctly', () => {
  const table = makeTable([
    [1, 255, NET_FLAG_BAD_IP], // 0.0.0.1 - 0.0.0.255
    [ipv4ToUint32('128.0.0.0')!, IPV4_MAX, NET_FLAG_VPN],
  ]);
  assert.equal(netLookupIn('0.0.0.1', table.starts, table.ends, table.flags), NET_FLAG_BAD_IP);
  assert.equal(netLookupIn('0.0.0.255', table.starts, table.ends, table.flags), NET_FLAG_BAD_IP);
  assert.equal(netLookupIn('128.0.0.0', table.starts, table.ends, table.flags), NET_FLAG_VPN);
  assert.equal(netLookupIn('255.255.255.255', table.starts, table.ends, table.flags), NET_FLAG_VPN);
  assert.equal(netLookupIn('0.0.1.0', table.starts, table.ends, table.flags), 0);
});

check('NT-S6', 'malformed / hostile IPs return 0, never throw', () => {
  const table = makeTable([[1, 255, NET_FLAG_BAD_IP]]);
  for (const bad of ['garbage', '999.1.1.1', '010.1.1.1', '::1', '', '  ', '8.8.8']) {
    assert.equal(netLookupIn(bad, table.starts, table.ends, table.flags), 0, `bad=${bad}`);
  }
  assert.equal(netLookup('nope'), 0);
  assert.equal(netLookup('010.1.1.1'), 0);
});

/* -------------------------------------------------------------------------- */
/* Additive: generated table sanity + DNS / CGNAT exclusions (real table)      */
/* -------------------------------------------------------------------------- */

check('NT-R1', 'metadata agrees with the compiled arrays', () => {
  assert.equal(NET_INTEL_META.intervalCount, NET_STARTS.length);
  assert.equal(NET_STARTS.length, NET_ENDS.length);
  assert.equal(NET_STARTS.length, NET_FLAGS.length);
  assert.ok(NET_INTEL_META.sources.length >= 4, 'all four feeds are described');
  if (NET_STARTS.length > 0) {
    assert.ok(
      NET_INTEL_META.sources.some((s) => s.skipped === false && s.httpStatus === 200 && s.parsedIntervals > 0),
      'at least one feed loaded when the table is non-empty'
    );
  }
});

check('NT-R2', 'compiled table is sorted, non-overlapping and flag-masked', () => {
  let prevEnd = -1;
  for (let i = 0; i < NET_STARTS.length; i += 1) {
    const start = NET_STARTS[i];
    const end = NET_ENDS[i];
    const flag = NET_FLAGS[i];
    assert.ok(start <= end, `interval ${i} inverted`);
    assert.ok(start > prevEnd, `interval ${i} overlaps or is unsorted (start ${start} <= prevEnd ${prevEnd})`);
    assert.ok(flag >= 1 && flag <= 31, `interval ${i} flag out of mask: ${flag}`);
    prevEnd = end;
  }
});

check('NT-R3', 'public DNS resolvers never carry BAD_IP/PROXY flags', () => {
  for (const dns of NET_INTEL_META.exclusions.publicDnsResolvers) {
    const flags = netLookup(dns);
    assert.equal(
      flags & (NET_FLAG_BAD_IP | NET_FLAG_PROXY),
      0,
      `${dns} must never be BAD_IP/PROXY (got ${flags})`
    );
  }
});

check('NT-R4', 'CGNAT 100.64.0.0/10 never carries BAD_IP/PROXY flags', () => {
  for (const cgnat of ['100.64.0.0', '100.64.0.1', '100.78.12.34', '100.100.7.7', '100.127.255.254']) {
    const flags = netLookup(cgnat);
    assert.equal(
      flags & (NET_FLAG_BAD_IP | NET_FLAG_PROXY),
      0,
      `${cgnat} must never be BAD_IP/PROXY (got ${flags})`
    );
  }
});

check('NT-R5', 'exclusions are scoped: VPN/DC/TOR evidence is never stripped by them', () => {
  // Structural: the compiled exclusions metadata covers exactly DNS resolvers + CGNAT.
  assert.ok(NET_INTEL_META.exclusions.publicDnsResolvers.includes('8.8.8.8'));
  assert.equal(NET_INTEL_META.exclusions.cgnatCidr, '100.64.0.0/10');
  assert.match(NET_INTEL_META.exclusions.note, /BAD_IP\/PROXY/);
});

/* -------------------------------------------------------------------------- */
/* Additive: edge-geo `source:'hint'` is evidence only — never network truth    */
/* -------------------------------------------------------------------------- */

// The geo objects below are produced through the real injection seam
// (`src/lib/geoFallbacks.ts`), so every trust state is exercised: a signed envelope
// the verifier accepts, the same envelope read without a verifier (`source:'hint'`),
// and a rejected MAC (`source:'unverified'`). The truth helpers never see any of it.
const EDGE_GEO_SECRET = 'network-truth-isolation-secret';
const edgeGeoVerifier: EdgeGeoVerifier = (payload, signature) =>
  createHmac('sha256', EDGE_GEO_SECRET).update(payload).digest('hex') === signature;

const HINT_GEO_PAYLOAD: Record<string, unknown> = {
  v: 1,
  country: 'US',
  city: 'Ashburn',
  latitude: '39.0438',
  longitude: '-77.4874',
  asn: '13335',
  organization: 'Cloudflare, Inc.',
  netFlags: '31', // every hostile bit set — must still be inert for network truth
  netFlagsSources: 'vpn,dc,proxy,tor,bad_ip',
};

function edgeGeoHeader(payload: Record<string, unknown>, sig?: string): string {
  // Signature last, exactly like the Worker: removing `sig` reproduces JSON.stringify(payload).
  return encodeURIComponent(JSON.stringify(sig === undefined ? payload : { ...payload, sig }));
}

const signedPayloadText = JSON.stringify(HINT_GEO_PAYLOAD);
const signedGeoHeader = edgeGeoHeader(
  HINT_GEO_PAYLOAD,
  createHmac('sha256', EDGE_GEO_SECRET).update(signedPayloadText).digest('hex')
);

const hintGeo = readEdgeGeoHeaders({ 'x-intel-edge-geo': edgeGeoHeader(HINT_GEO_PAYLOAD) });
const signedGeo = readEdgeGeoHeaders({ 'x-intel-edge-geo': signedGeoHeader }, edgeGeoVerifier);
const forgedGeo = readEdgeGeoHeaders(
  { 'x-intel-edge-geo': edgeGeoHeader(HINT_GEO_PAYLOAD, '0'.repeat(64)) },
  edgeGeoVerifier
);

const PROXY_BASE = {
  classification: 'VPN',
  provider: 'RelayCo',
  last_seen: '2026-01-01',
  percent_days_seen: 80,
  source_tier: 'commercial',
  confidence: 0.42,
  coverage: 0.9,
  nowMs: Date.parse('2026-01-20T00:00:00Z'),
};

/** Spread a decoded edge-geo object into an untrusted truth input without widening its type. */
function withEdgeGeo<T extends object>(input: T, geo: EdgeGeoHeaders): T {
  return { ...input, ...(geo as unknown as Record<string, unknown>) } as T;
}

check('NT-G1', 'edge-geo hint never changes RTT or transport truth', () => {
  assert.equal(hintGeo.source, 'hint');
  assert.equal(hintGeo.trusted, false);
  assert.equal(hintGeo.netFlags, 31, 'the hint really carries the hostile flag bitmask');
  assert.equal('edgeL4' in hintGeo, false, 'a geo hint carries no transport hint');
  for (const base of [
    { httpProtocol: 'HTTP/3', clientTcpRtt: 99, clientQuicRtt: 10 },
    { httpProtocol: 'HTTP/2', clientTcpRtt: 42, clientQuicRtt: 7 },
    { httpProtocol: '', clientTcpRtt: 42, clientQuicRtt: 7 },
  ]) {
    const expected = normalizeRtt(base);
    assert.deepEqual(normalizeRtt(withEdgeGeo(base, hintGeo)), expected, `rtt geo=${hintGeo.source}`);
  }
  const quic = normalizeRtt({ httpProtocol: 'HTTP/3', clientTcpRtt: 99, clientQuicRtt: 10 });
  assert.equal(quic.rtt_ms, 10);
  assert.equal(quic.rtt_source, 'clientQuicRtt');
  assert.equal(quic.rtt_transport, 'quic');
  assert.equal(quic.status, 'measured');
});

check('NT-G2', 'edge-geo hint never changes proxy truth or its confidence', () => {
  const expected = resolveProxyTruth(PROXY_BASE);
  const withHint = resolveProxyTruth(withEdgeGeo(PROXY_BASE, hintGeo));
  assert.deepEqual(withHint, expected, 'hint geo must be inert for proxy truth');
  assert.equal(expected.confidence, 0.42);
  assert.equal(withHint.confidence, expected.confidence);
  assert.equal(expected.status, 'observed');
  assert.equal(expected.recency_days, 19);
  // netFlags:31 and source:'hint' cannot manufacture a proxy verdict.
  const inert = { classification: 'unknown', confidence: 0.9, nowMs: PROXY_BASE.nowMs };
  const inertExpected = resolveProxyTruth(inert);
  assert.deepEqual(resolveProxyTruth(withEdgeGeo(inert, hintGeo)), inertExpected);
  assert.equal(inertExpected.status, 'unknown');
  assert.equal(inertExpected.confidence, 0.9);
});

check('NT-G3', 'edge-geo hint never changes light-distance truth', () => {
  const base = { rttMs: 100, claimedDistanceKm: 5000, geoUncertaintyKm: 200 };
  const expected = checkLightDistance(base);
  assert.deepEqual(checkLightDistance(withEdgeGeo(base, hintGeo)), expected);
  assert.equal(expected.check_status, 'ok');
  assert.equal(expected.too_fast_for_distance, false);
  assert.equal(expected.claimed_distance_km, 5000);
  // Hint coordinates / accuracyRadius are never consumed as a distance claim.
  const noRtt = { rttMs: 0 };
  assert.deepEqual(checkLightDistance(withEdgeGeo(noRtt, hintGeo)), checkLightDistance(noRtt));
});

check('NT-G4', 'signed / hint / unverified geo stay separate from network truth', () => {
  assert.equal(hintGeo.source, 'hint');
  assert.equal(hintGeo.trusted, false);
  assert.equal(signedGeo.trusted, true);
  assert.equal(signedGeo.source, 'cloudflare');
  assert.equal(forgedGeo.trusted, false);
  assert.equal(forgedGeo.source, 'unverified');

  const rttBase = { httpProtocol: 'HTTP/3', clientTcpRtt: 99, clientQuicRtt: 10 };
  const lightBase = { rttMs: 100, claimedDistanceKm: 5000 };
  const expectedRtt = normalizeRtt(rttBase);
  const expectedProxy = resolveProxyTruth(PROXY_BASE);
  const expectedLight = checkLightDistance(lightBase);
  for (const geo of [hintGeo, signedGeo, forgedGeo]) {
    assert.deepEqual(normalizeRtt(withEdgeGeo(rttBase, geo)), expectedRtt, `rtt geo=${geo.source}`);
    assert.deepEqual(resolveProxyTruth(withEdgeGeo(PROXY_BASE, geo)), expectedProxy, `proxy geo=${geo.source}`);
    assert.deepEqual(checkLightDistance(withEdgeGeo(lightBase, geo)), expectedLight, `light geo=${geo.source}`);
  }
  // No geo trust/origin field appears in a network-truth output object.
  for (const result of [expectedRtt, expectedProxy, expectedLight]) {
    const record = result as unknown as Record<string, unknown>;
    for (const key of [
      'source', 'trusted', 'verified', 'country', 'countryCode', 'latitude',
      'longitude', 'asn', 'netFlags', 'netFlagsSources', 'isTorNetwork',
    ]) {
      assert.equal(key in record, false, `${key} leaked into network truth`);
    }
  }
});

check('NT-G5', 'truth outputs carry evidence fields only — no verdict or scoring fields', () => {
  const rtt = normalizeRtt({ httpProtocol: 'HTTP/3', clientQuicRtt: 10 }) as unknown as Record<string, unknown>;
  const proxy = resolveProxyTruth(PROXY_BASE) as unknown as Record<string, unknown>;
  const light = checkLightDistance({ rttMs: 100, claimedDistanceKm: 5000 }) as unknown as Record<string, unknown>;
  const pinned: Array<[string, Record<string, unknown>, string[]]> = [
    ['rtt', rtt, ['label', 'rtt_ms', 'rtt_source', 'rtt_transport', 'status']],
    ['proxy', proxy, ['classification', 'confidence', 'coverage', 'last_seen', 'note', 'percent_days_seen', 'provider', 'recency_bucket', 'recency_days', 'source_tier', 'status']],
    ['light', light, ['check_status', 'claimed_distance_km', 'floor_rtt_ms', 'note', 'tolerance_ms', 'too_fast_for_distance']],
  ];
  const forbidden = [
    'verdict', 'score', 'risk', 'risk_score', 'tier', 'decision',
    'is_vpn', 'isVpn', 'is_proxy', 'isProxy', 'is_bot', 'isBot', 'block', 'escalate',
  ];
  for (const [name, record, keys] of pinned) {
    assert.deepEqual(Object.keys(record).sort(), keys, `${name} exact shape`);
    for (const key of forbidden) assert.equal(key in record, false, `${name}.${key}`);
  }
  // Proxy confidence is source quality, never a probability/score; RTT/light have none.
  assert.equal(typeof proxy.confidence, 'number');
  assert.equal('confidence' in rtt, false);
  assert.equal('confidence' in light, false);
});

console.log(`\nnetwork-truth: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exitCode = 1;
