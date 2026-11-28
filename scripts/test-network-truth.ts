import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

console.log(`\nnetwork-truth: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exitCode = 1;
