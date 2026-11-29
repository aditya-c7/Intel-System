/**
 * Regression suite for src/lib/proxyTruth.ts (SHADOW-ONLY truth helpers).
 *
 * Pins the documented invariants of the additive proxy "second opinion":
 *  - datacenter evidence => proxy:true / proxy_type:'data_center'
 *  - a verified good bot is never relabelled a data-center proxy
 *  - no evidence (or null/absent/malformed signals) => proxy:false, low confidence
 *  - residential is claimed only with an explicit residential signal
 *  - proxyDetailsParityIssue reports real divergence and stays total on bad input
 *  - untrusted edge-geo hint / signature state never changes proxy/VPN/residential truth
 *    outputs or confidence, and can never manufacture Tor or ASN claims
 *
 *   npx tsx scripts/test-proxy-truth.ts
 *
 * Prints PASS/FAIL per assertion and a final RESULT line; exits non-zero on failure.
 * The whole run is wrapped so no assertion/import error ever escapes uncaught.
 */

import assert from 'node:assert/strict';

import {
  proxyDetailsParityIssue,
  resolveProxyDetails,
  type ProxyDetails,
  type ProxyDetailsInput,
} from '../src/lib/proxyTruth';
import {
  NET_FLAG_BAD_IP,
  NET_FLAG_DATACENTER,
  NET_FLAG_PROXY,
  NET_FLAG_TOR,
  NET_FLAG_VPN,
} from '../src/lib/networkTruth';

/* -------------------------------------------------------------------------- */
/* Reporting                                                                   */
/* -------------------------------------------------------------------------- */

let passed = 0;
let failed = 0;

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function check(id: string, label: string, body: () => void): void {
  try {
    body();
    passed += 1;
    console.log(`PASS  [${id}] ${label}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL  [${id}] ${label}\n      ${describeError(error)}`);
  }
}

function section(title: string): void {
  console.log(`\n=== ${title} ===`);
}

/** A verdict with a hostile getter, used to prove the resolver never throws. */
function hostileInput(): ProxyDetailsInput {
  return {
    get datacenterResult(): boolean {
      throw new Error('hostile getter');
    },
  } as ProxyDetailsInput;
}

/**
 * An edge-geo `hint` envelope plus a would-be signature, shaped exactly like the decoded
 * `EdgeGeoHeaders` from src/lib/geoFallbacks.ts when `source === 'hint'` (an unsigned Worker
 * payload, or a signed envelope read without a verifier). Every value here is untrusted
 * evidence only: a forged Tor country, ASN label, netFlags bitmask or MAC digest must never
 * influence the proxy/VPN/residential truth verdict.
 *
 * Note the field name is `netFlags` (the edge-header shape), NOT `networkFlags` (the trusted
 * resolver input). A hint carrying these fields through the truth resolver must stay inert.
 */
const EDGE_GEO_HINT_STATE: Record<string, unknown> = Object.freeze({
  source: 'hint',
  trusted: false,
  city: 'Frankfurt',
  country: 'T1', // would-be Tor country from a forged payload
  countryCode: 'T1',
  region: 'Hesse',
  regionCode: 'HE',
  continent: 'EU',
  timezone: 'Europe/Berlin',
  latitude: 50.11,
  longitude: 8.68,
  asn: 'AS16509', // edge geo carries a string ASN label, not a numeric ASN input
  asnNetwork: '16509.0.0.0/8',
  organization: 'Amazon Technologies Inc.',
  postalCode: '60311',
  accuracyRadius: 10,
  isTorNetwork: true,
  netFlags: NET_FLAG_TOR | NET_FLAG_DATACENTER, // forged bits under the hint field name
  netFlagsSources: 'hint',
  sig: 'f'.repeat(64), // a present-but-unverified 64-hex MAC digest
});

/** Merge untrusted edge-geo hint/signature state onto a truth input without weakening it. */
function withEdgeGeoHint(input: ProxyDetailsInput): ProxyDetailsInput {
  return { ...input, ...EDGE_GEO_HINT_STATE } as unknown as ProxyDetailsInput;
}

/* -------------------------------------------------------------------------- */

function run(): void {
  // Fail loudly (not silently) if the expected exports are not functions.
  for (const [name, value] of [
    ['resolveProxyDetails', resolveProxyDetails],
    ['proxyDetailsParityIssue', proxyDetailsParityIssue],
  ] as const) {
    check('setup', `${name} is exported as a function`, () => {
      assert.equal(typeof value, 'function');
    });
  }

  section('A. Datacenter evidence');

  check('A1', 'datacenterResult + datacenter ASN => proxy true / data_center', () => {
    const verdict = resolveProxyDetails({ datacenterResult: true, asnType: 'datacenter', asn: 16509 });
    assert.equal(verdict.proxy, true);
    assert.equal(verdict.proxy_type, 'data_center');
    assert.equal(verdict.confidence, 'high');
    assert.match(verdict.reason, /datacenterResult=true/);
    assert.match(verdict.reason, /ASN 16509/);
    assert.match(verdict.reason, /hosting\/datacenter/i);
  });

  check('A2', 'a bare datacenter/cloud ASN label is reason-only, never a flag', () => {
    for (const asnType of ['datacenter', 'data_center', 'cloud', 'hosting', 'cdn']) {
      const verdict = resolveProxyDetails({ asnType });
      assert.equal(verdict.proxy, false, `asnType=${asnType} must not flag proxy`);
      assert.equal(verdict.proxy_type, null, `asnType=${asnType} must not emit a type`);
    }
  });

  check('A3', 'data_center takes precedence over a residential signal, with both audited', () => {
    const verdict = resolveProxyDetails({
      datacenterResult: true,
      asnType: 'datacenter',
      knownProxyPrefix: true,
    });
    assert.equal(verdict.proxy_type, 'data_center');
    assert.match(verdict.reason, /known-proxy-prefix signal also present/);
  });

  section('B. Verified good-bot exemption');

  check('B1', 'verified good bot is never flagged as a data-center proxy', () => {
    for (const asnType of ['datacenter', 'cloud', undefined]) {
      const verdict = resolveProxyDetails({ datacenterResult: true, verifiedGoodBot: true, asnType });
      assert.equal(verdict.proxy, false, `asnType=${asnType} must not flag a verified good bot`);
      assert.equal(verdict.proxy_type, null);
      assert.match(verdict.reason, /suppressed by verified good-bot exemption/);
    }
  });

  check('B2', 'exemption is scoped: it does not erase residential or VPN evidence', () => {
    const vpn = resolveProxyDetails({ verifiedGoodBot: true, vpn: true });
    assert.equal(vpn.proxy, true);
    assert.equal(vpn.proxy_type, null);

    const residential = resolveProxyDetails({ verifiedGoodBot: true, asnType: 'residential' });
    assert.equal(residential.proxy, true);
    assert.equal(residential.proxy_type, 'residential');
  });

  section('C. No evidence / absent signals');

  check('C1', 'empty, null, primitive and array inputs all yield proxy:false', () => {
    const inputs: unknown[] = [{}, null, undefined, 42, 'datacenter', []];
    for (const input of inputs) {
      const verdict = resolveProxyDetails(input as ProxyDetailsInput);
      assert.equal(verdict.proxy, false, `input=${JSON.stringify(input)}`);
      assert.equal(verdict.proxy_type, null);
      assert.equal(verdict.confidence, 'low');
      assert.ok(verdict.reason.length > 0, 'reason must be a non-empty audit string');
    }
  });

  check('C2', 'explicit false / null signals are treated as no evidence', () => {
    const verdict = resolveProxyDetails({
      datacenterResult: false,
      vpn: false,
      knownProxyPrefix: false,
      verifiedGoodBot: false,
      asnType: null,
      asn: null,
    });
    assert.equal(verdict.proxy, false);
    assert.equal(verdict.proxy_type, null);
    assert.equal(verdict.confidence, 'low');
    assert.match(verdict.reason, /no proxy evidence/);
  });

  check('C3', 'a non-evidence ASN label (ISP/mobile) never implies proxy', () => {
    for (const asnType of ['isp', 'mobile', 'consumer_isp']) {
      // 'consumer_isp' contains a residential token; use only labels with no
      // residential token here to keep this assertion about absence of evidence.
      if (asnType === 'consumer_isp') continue;
      const verdict = resolveProxyDetails({ asnType, asn: 12345 });
      assert.equal(verdict.proxy, false, `asnType=${asnType}`);
      assert.equal(verdict.proxy_type, null);
    }
  });

  check('C4', 'a hostile getter never throws and degrades to no evidence', () => {
    let verdict: ProxyDetails | undefined;
    assert.doesNotThrow(() => {
      verdict = resolveProxyDetails(hostileInput());
    });
    assert.equal(verdict?.proxy, false);
    assert.equal(verdict?.proxy_type, null);
  });

  section('D. Residential requires an explicit signal');

  check('D1', 'a lone VPN signal yields proxy:true with an unknown type', () => {
    const verdict = resolveProxyDetails({ vpn: true });
    assert.equal(verdict.proxy, true);
    assert.equal(verdict.proxy_type, null);
    assert.equal(verdict.confidence, 'medium');
  });

  check('D2', 'knownProxyPrefix => residential with high confidence', () => {
    const verdict = resolveProxyDetails({ knownProxyPrefix: true });
    assert.equal(verdict.proxy, true);
    assert.equal(verdict.proxy_type, 'residential');
    assert.equal(verdict.confidence, 'high');
    assert.match(verdict.reason, /known proxy prefix/);
  });

  check('D3', 'explicit residential ASN label => residential with medium confidence', () => {
    for (const asnType of ['residential', 'residential_rotating', '  RESIDENTIAL ', 'home_broadband']) {
      const verdict = resolveProxyDetails({ asnType });
      assert.equal(verdict.proxy, true, `asnType=${asnType}`);
      assert.equal(verdict.proxy_type, 'residential', `asnType=${asnType}`);
      assert.equal(verdict.confidence, 'medium');
    }
  });

  check('D4', 'an ISP/hosting ASN + VPN still never claims residential', () => {
    const verdict = resolveProxyDetails({ asnType: 'isp', vpn: true, asn: 12345 });
    assert.equal(verdict.proxy, true);
    assert.equal(verdict.proxy_type, null);
  });

  section('E. Parity divergence diagnostics');

  check('E1', 'a proxy-flag divergence is reported', () => {
    const resolved = resolveProxyDetails({ datacenterResult: true });
    const issues = proxyDetailsParityIssue(false, resolved);
    assert.ok(
      issues.some((issue) => issue.includes('proxy divergence: existing=false, resolved=true')),
      JSON.stringify(issues)
    );
  });

  check('E2', 'a proxy_type divergence is reported (legacy aliases normalized)', () => {
    const resolved = resolveProxyDetails({ knownProxyPrefix: true }); // residential
    const issues = proxyDetailsParityIssue({ proxy: true, proxy_type: 'datacenter' }, resolved);
    assert.ok(
      issues.some((issue) => issue.includes('proxy_type divergence') && issue.includes('data_center')),
      JSON.stringify(issues)
    );
  });

  check('E3', 'matching legacy values produce no issues', () => {
    const resolved = resolveProxyDetails({ datacenterResult: true });
    assert.deepEqual(proxyDetailsParityIssue({ proxy: true, proxy_type: 'datacenter' }, resolved), []);
    assert.deepEqual(proxyDetailsParityIssue(true, resolved), []);
  });

  check('E4', 'legacy "none" normalizes to null and matches a no-proxy verdict', () => {
    const resolved = resolveProxyDetails({});
    assert.deepEqual(proxyDetailsParityIssue({ proxy: false, proxy_type: 'none' }, resolved), []);
  });

  check('E5', 'unrecognized legacy shapes / missing resolved yield informational issues', () => {
    const resolved = resolveProxyDetails({});
    assert.ok(proxyDetailsParityIssue('not-a-signal', resolved).some((i) => i.includes('unrecognized shape')));
    assert.ok(proxyDetailsParityIssue(false, null).some((i) => i.includes('missing or invalid')));
    // Unknown proxy_type strings are skipped, not flagged as divergence.
    assert.deepEqual(
      proxyDetailsParityIssue({ proxy: false, proxy_type: 'mystery_type' }, resolveProxyDetails({})),
      []
    );
  });

  check('E6', 'parityIssue never throws on hostile inputs', () => {
    let issues: string[] | undefined;
    assert.doesNotThrow(() => {
      issues = proxyDetailsParityIssue(hostileInput(), resolveProxyDetails({}));
    });
    assert.ok(Array.isArray(issues));
  });

  section('F. Additive CIDR network flags (netIntelTable promotion)');

  check('F1', 'DATACENTER flag alone => proxy:true, data_center, high (datacenter_result analog)', () => {
    const verdict = resolveProxyDetails({ networkFlags: NET_FLAG_DATACENTER });
    assert.equal(verdict.proxy, true);
    assert.equal(verdict.proxy_type, 'data_center');
    assert.equal(verdict.confidence, 'high');
    assert.equal(verdict.network_flags, NET_FLAG_DATACENTER);
    assert.equal(verdict.tor_exit, false);
    assert.equal(verdict.blocklisted, false);
    assert.ok(verdict.reason.includes('CIDR table DATACENTER flag'), verdict.reason);
  });

  check('F2', 'DATACENTER flag + verifiedGoodBot is suppressed like datacenterResult', () => {
    const verdict = resolveProxyDetails({ networkFlags: NET_FLAG_DATACENTER, verifiedGoodBot: true });
    assert.equal(verdict.proxy, false);
    assert.equal(verdict.proxy_type, null);
    assert.ok(verdict.reason.includes('suppressed by verified good-bot exemption'), verdict.reason);
  });

  check('F3', 'TOR flag alone => proxy:true, tor_exit:true, proxy_type:null, high', () => {
    const verdict = resolveProxyDetails({ networkFlags: NET_FLAG_TOR });
    assert.equal(verdict.proxy, true);
    assert.equal(verdict.tor_exit, true);
    assert.equal(verdict.proxy_type, null);
    assert.equal(verdict.confidence, 'high');
    assert.ok(verdict.reason.includes('tor exit node'), verdict.reason);
  });

  check('F4', 'VPN flag alone behaves like vpn:true (proxy:true, type null, medium)', () => {
    const verdict = resolveProxyDetails({ networkFlags: NET_FLAG_VPN });
    assert.equal(verdict.proxy, true);
    assert.equal(verdict.proxy_type, null);
    assert.equal(verdict.confidence, 'medium');
    assert.ok(verdict.reason.includes('CIDR table VPN flag'), verdict.reason);
  });

  check('F5', 'BAD_IP flag alone is blocklist evidence only: proxy stays false', () => {
    const verdict = resolveProxyDetails({ networkFlags: NET_FLAG_BAD_IP });
    assert.equal(verdict.proxy, false);
    assert.equal(verdict.proxy_type, null);
    assert.equal(verdict.blocklisted, true);
    assert.equal(verdict.confidence, 'low');
    assert.ok(verdict.reason.includes('blocklist evidence'), verdict.reason);
  });

  check('F6', 'no CIDR bit ever produces a residential label (strict guardrail)', () => {
    for (const bit of [NET_FLAG_VPN, NET_FLAG_DATACENTER, NET_FLAG_PROXY, NET_FLAG_TOR, NET_FLAG_BAD_IP, 31]) {
      const verdict = resolveProxyDetails({ networkFlags: bit });
      assert.notEqual(
        verdict.proxy_type,
        'residential',
        `flag ${bit} must never claim residential`
      );
    }
  });

  check('F7', 'DATACENTER flag beats residential evidence and the audit trail says so', () => {
    const verdict = resolveProxyDetails({ networkFlags: NET_FLAG_DATACENTER, knownProxyPrefix: true });
    assert.equal(verdict.proxy_type, 'data_center');
    assert.ok(verdict.reason.includes('data_center takes precedence'), verdict.reason);
  });

  check('F8', 'TOR + DATACENTER flags: data_center label, tor evidence still audited', () => {
    const verdict = resolveProxyDetails({ networkFlags: NET_FLAG_DATACENTER | NET_FLAG_TOR });
    assert.equal(verdict.proxy_type, 'data_center');
    assert.equal(verdict.tor_exit, true);
    assert.ok(verdict.reason.includes('TOR flag also present'), verdict.reason);
  });

  check('F9', 'malformed flags degrade to no evidence (same verdict as absent)', () => {
    for (const junk of [Number.NaN, Number.POSITIVE_INFINITY, -1, 1.5, '3', true, {}]) {
      const verdict = resolveProxyDetails({ networkFlags: junk as unknown as number });
      assert.equal(verdict.proxy, false, `junk=${String(junk)}`);
      assert.equal(verdict.network_flags, 0);
      assert.equal(verdict.tor_exit, false);
      assert.equal(verdict.blocklisted, false);
      assert.equal(verdict.proxy_type, null);
      assert.equal(verdict.confidence, 'low');
    }
  });

  check('F10', 'flags add evidence without erasing the provider path', () => {
    const providerOnly = resolveProxyDetails({ datacenterResult: true });
    const both = resolveProxyDetails({ datacenterResult: true, networkFlags: NET_FLAG_DATACENTER });
    assert.equal(both.proxy_type, 'data_center');
    assert.ok(providerOnly.reason.includes('datacenterResult=true'));
    assert.ok(both.reason.includes('datacenterResult=true'));
    assert.ok(both.reason.includes('CIDR table DATACENTER flag'));
  });

  check('F11', 'totality preserved: hostile networkFlags getter never throws', () => {
    let verdict: ProxyDetails | undefined;
    assert.doesNotThrow(() => {
      verdict = resolveProxyDetails({
        get networkFlags(): number {
          throw new Error('hostile getter');
        },
      } as unknown as ProxyDetailsInput);
    });
    assert.equal(verdict?.proxy, false);
    assert.equal(verdict?.network_flags, 0);
  });

  section('G. Edge-geo hint / signature state is inert to proxy truth');

  check('G1', 'hint state does not alter the no-evidence verdict (full verdict parity)', () => {
    const baseline = resolveProxyDetails({});
    const withHint = resolveProxyDetails(withEdgeGeoHint({}));
    assert.deepEqual(withHint, baseline);
    assert.equal(withHint.proxy, false);
    assert.equal(withHint.proxy_type, null);
    assert.equal(withHint.confidence, 'low');
    assert.equal(withHint.tor_exit, false);
    assert.equal(withHint.blocklisted, false);
    assert.equal(withHint.network_flags, 0);
  });

  check('G2', 'hint state does not alter a VPN-only verdict (no type/confidence upgrade)', () => {
    const input: ProxyDetailsInput = { vpn: true };
    const baseline = resolveProxyDetails(input);
    const withHint = resolveProxyDetails(withEdgeGeoHint(input));
    assert.deepEqual(withHint, baseline);
    assert.equal(withHint.proxy, true);
    assert.equal(withHint.proxy_type, null);
    assert.equal(withHint.confidence, 'medium');
    assert.ok(!/data_center|residential|tor/i.test(withHint.reason), withHint.reason);
  });

  check('G3', 'hint state does not alter a datacenter verdict', () => {
    const input: ProxyDetailsInput = { datacenterResult: true };
    const baseline = resolveProxyDetails(input);
    const withHint = resolveProxyDetails(withEdgeGeoHint(input));
    assert.deepEqual(withHint, baseline);
    assert.equal(withHint.proxy, true);
    assert.equal(withHint.proxy_type, 'data_center');
    assert.equal(withHint.confidence, 'high');
  });

  check('G4', 'hint state does not alter a residential verdict', () => {
    const input: ProxyDetailsInput = { knownProxyPrefix: true };
    const baseline = resolveProxyDetails(input);
    const withHint = resolveProxyDetails(withEdgeGeoHint(input));
    assert.deepEqual(withHint, baseline);
    assert.equal(withHint.proxy, true);
    assert.equal(withHint.proxy_type, 'residential');
    assert.equal(withHint.confidence, 'high');
  });

  check('G5', 'hint geo cannot manufacture a Tor exit claim', () => {
    const verdict = resolveProxyDetails(withEdgeGeoHint({}));
    assert.equal(verdict.tor_exit, false);
    assert.equal(verdict.proxy, false);
    assert.equal(verdict.proxy_type, null);
    assert.equal(verdict.confidence, 'low');
    assert.equal(verdict.network_flags, 0);
    assert.ok(!/tor|CIDR table/i.test(verdict.reason), verdict.reason);
  });

  check('G6', 'hint geo cannot manufacture a data-center or residential ASN claim', () => {
    const verdict = resolveProxyDetails(withEdgeGeoHint({}));
    assert.equal(verdict.proxy, false);
    assert.equal(verdict.proxy_type, null);
    assert.equal(verdict.confidence, 'low');
    assert.ok(!/ASN \d/.test(verdict.reason), verdict.reason);
    assert.ok(!/datacenter|hosting|residential/i.test(verdict.reason), verdict.reason);
  });

  check('G7', 'signature state (valid hex / empty / junk) never flips a no-evidence verdict', () => {
    const baseline = resolveProxyDetails({});
    for (const sig of ['a'.repeat(64), '', 'not-a-signature', 'A'.repeat(64)]) {
      const verdict = resolveProxyDetails({
        ...withEdgeGeoHint({}),
        sig,
        trusted: true, // a forged trust flag must not be honoured by the truth resolver
      } as unknown as ProxyDetailsInput);
      assert.deepEqual(verdict, baseline, `sig=${sig}`);
      assert.equal(verdict.proxy, false, `sig=${sig}`);
      assert.equal(verdict.confidence, 'low', `sig=${sig}`);
      assert.ok(!/verified|trusted|signature/i.test(verdict.reason), verdict.reason);
    }
  });

  check('G8', 'hint netFlags never collides with trusted networkFlags evidence', () => {
    for (const bit of [NET_FLAG_DATACENTER, NET_FLAG_TOR, NET_FLAG_VPN, NET_FLAG_BAD_IP]) {
      const input: ProxyDetailsInput = { networkFlags: bit };
      const baseline = resolveProxyDetails(input);
      const withHint = resolveProxyDetails(withEdgeGeoHint(input));
      assert.deepEqual(withHint, baseline, `bit=${bit}`);
      assert.equal(withHint.network_flags, bit, `bit=${bit}`);
    }
  });
}

/* -------------------------------------------------------------------------- */

let runFailed = false;
try {
  run();
} catch (error) {
  // Absolute last-resort guard: even a catastrophic failure is reported, not thrown.
  runFailed = true;
  console.error(`FAIL  [fatal] unexpected error: ${describeError(error)}`);
} finally {
  const failedTotal = failed + (runFailed ? 1 : 0);
  if (failedTotal === 0) {
    console.log(`\nRESULT: PASS — ${passed} passed, 0 failed`);
  } else {
    console.log(`\nRESULT: FAIL — ${passed} passed, ${failedTotal} failed`);
    process.exitCode = 1;
  }
}
