import assert from 'node:assert/strict';
import {
  resolveIdbDurabilityTruth,
  shouldApplyMarkerVeto,
  STRONG_RAM_RATIO_MAX,
  IDB_PRIVATE_RATIO_MAX,
  IDB_NORMAL_RATIO_MIN,
} from '../src/lib/idbDurabilityTruth';

let passed = 0;
let failed = 0;
function check(name: string, fn: () => void): void {
  try {
    fn();
    passed++;
    console.log(`PASS  ${name}`);
  } catch (error) {
    failed++;
    console.log(`FAIL  ${name}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

check('constants preserve the original deadband and add the strong-RAM boundary', () => {
  assert.equal(STRONG_RAM_RATIO_MAX, 1.4);
  assert.equal(IDB_PRIVATE_RATIO_MAX, 1.12);
  assert.equal(IDB_NORMAL_RATIO_MIN, 1.6);
});

// Live-captured samples from 2026-11-22 (headless Chromium 156). The collector always
// MEASURES storage.persisted() before resolving, so the second corroborating requirement
// (the measured grant absence) is present on every real probe.
const LIVE_INCOGNITO = [
  { ratio: 0.531, highVariance: false },
  { ratio: 0.88, highVariance: true },
  { ratio: 1.067, highVariance: true },
  { ratio: 1.183, highVariance: true },
];
const LIVE_NORMAL = [
  { ratio: 2.701, highVariance: true },
  { ratio: 6.087, highVariance: true },
  { ratio: 6.631, highVariance: true },
  { ratio: 7.464, highVariance: true },
];

check('live incognito samples are all classified as off-the-record with grant-absence corroboration', () => {
  for (const sample of LIVE_INCOGNITO) {
    const result = resolveIdbDurabilityTruth({ ...sample, persistedGrantAbsent: true });
    assert.equal(result.incognito, true, `ratio ${sample.ratio} must be incognito`);
    assert.equal(result.confidence, 'high');
    assert.equal(result.rule, 'strong_ram_signature');
    assert.equal(result.corroboratedBy, 'persisted_grant_absence');
  }
});

check('live normal samples are all disk-backed high-confidence normals', () => {
  for (const sample of LIVE_NORMAL) {
    const result = resolveIdbDurabilityTruth(sample);
    assert.equal(result.incognito, false);
    assert.equal(result.confidence, 'high');
    assert.equal(result.rule, 'disk_backed');
    assert.equal(result.corroboratedBy, null);
  }
});

// Incognito determinism v2: a RAM-band ratio is never self-sufficient. Without a second
// corroborating requirement the verdict is an honest fail-open inconclusive.
check('strong RAM signature without any corroboration fails open as ram_band_unverified', () => {
  const result = resolveIdbDurabilityTruth({ ratio: 0.531, highVariance: false });
  assert.equal(result.incognito, false);
  assert.equal(result.confidence, 'low');
  assert.equal(result.rule, 'ram_band_unverified');
  assert.equal(result.corroboratedBy, null);
});

check('ambiguous RAM band without corroboration is never incognito (saved-profile misfire guard)', () => {
  for (const ratio of [0.7, 0.9, 1.2, 1.35]) {
    const result = resolveIdbDurabilityTruth({ ratio, highVariance: true });
    assert.equal(result.incognito, false, `ratio ${ratio} must not read incognito`);
    assert.equal(result.rule, 'ram_band_unverified');
  }
});

check('strong RAM signature is accepted even when the trimmed spread is wide (corroborated)', () => {
  const result = resolveIdbDurabilityTruth({ ratio: 0.88, highVariance: true, persistedGrantAbsent: true });
  assert.equal(result.incognito, true);
  assert.equal(result.rule, 'strong_ram_signature');
});

check('the OPFS/error path corroborates a strong RAM signature', () => {
  const result = resolveIdbDurabilityTruth({ ratio: 0.531, highVariance: false, opfsCorroboration: true });
  assert.equal(result.incognito, true);
  assert.equal(result.confidence, 'high');
  assert.equal(result.rule, 'strong_ram_signature');
  assert.equal(result.corroboratedBy, 'opfs_error_path');
});

check('1.40-1.60 deadband fails open, never incognito', () => {
  for (const ratio of [1.41, 1.5, 1.6]) {
    const result = resolveIdbDurabilityTruth({ ratio, highVariance: true });
    assert.equal(result.incognito, false, `ratio ${ratio} must fail open`);
    assert.equal(result.confidence, 'low');
    assert.equal(result.rule, 'deadband');
  }
});

check('low ratios detect only with a second corroborating requirement', () => {
  for (const ratio of [1.0, 1.2]) {
    const naked = resolveIdbDurabilityTruth({ ratio, highVariance: false });
    assert.equal(naked.incognito, false, 'no corroboration -> fail open');
    assert.equal(naked.rule, 'ram_band_unverified');
    const grantAbsent = resolveIdbDurabilityTruth({ ratio, highVariance: false, persistedGrantAbsent: true });
    assert.equal(grantAbsent.incognito, true);
    assert.equal(grantAbsent.rule, 'strong_ram_signature');
    const opfs = resolveIdbDurabilityTruth({ ratio, highVariance: false, opfsCorroboration: true });
    assert.equal(opfs.incognito, true);
    assert.equal(opfs.rule, 'strong_ram_signature');
    assert.equal(opfs.corroboratedBy, 'opfs_error_path');
  }
});

check('an unmeasured (undefined/null) grant absence is NOT corroboration', () => {
  for (const persistedGrantAbsent of [undefined, null, false, 'yes' as unknown as boolean]) {
    const result = resolveIdbDurabilityTruth({ ratio: 0.531, highVariance: false, persistedGrantAbsent });
    assert.equal(result.incognito, false, 'absence must be measured to corroborate');
  }
});

check('a normal saved profile (durable marker) never reads incognito off the grant-absence vector', () => {
  const truth = resolveIdbDurabilityTruth({ ratio: 0.9, highVariance: false, persistedGrantAbsent: true });
  assert.equal(truth.incognito, true);
  assert.equal(truth.rule, 'strong_ram_signature');
  assert.equal(truth.corroboratedBy, 'persisted_grant_absence');
  // The existing marker veto is now fully in force for this vector: a long-lived saved
  // profile always carries the marker, so it must veto the verdict back to normal.
  assert.equal(shouldApplyMarkerVeto(true, truth, 0.9), true);
});

check('a genuine incognito later page (inherited marker) survives via the OPFS path', () => {
  const truth = resolveIdbDurabilityTruth({ ratio: 0.531, highVariance: false, opfsCorroboration: true });
  assert.equal(truth.incognito, true);
  assert.equal(truth.corroboratedBy, 'opfs_error_path');
  assert.equal(shouldApplyMarkerVeto(true, truth, 0.531), false);
});

check('marker veto still applies to deadband / disk-backed / inconclusive verdicts', () => {
  const opfsTruth = resolveIdbDurabilityTruth({ ratio: 0.531, highVariance: false, opfsCorroboration: true });
  const deadband = resolveIdbDurabilityTruth({ ratio: 1.5, highVariance: true });
  assert.equal(shouldApplyMarkerVeto(true, deadband, 1.5), true);
  const disk = resolveIdbDurabilityTruth({ ratio: 3.0, highVariance: false });
  assert.equal(shouldApplyMarkerVeto(true, disk, 3.0), true);
  const nothing = resolveIdbDurabilityTruth({});
  assert.equal(shouldApplyMarkerVeto(true, nothing, null), true);
  // No marker at all: the veto is not applicable on any verdict.
  assert.equal(shouldApplyMarkerVeto(false, opfsTruth, 0.531), false);
});

check('persistent-storage grant veto cannot be overridden by a strong ratio', () => {
  const result = resolveIdbDurabilityTruth({ ratio: 0.4, persistedGrant: true, persistedGrantAbsent: false });
  assert.equal(result.incognito, false);
  assert.equal(result.rule, 'vetoed');
});

check('isolated storage context veto cannot be overridden by a strong ratio', () => {
  const result = resolveIdbDurabilityTruth({ ratio: 0.4, isolatedContext: true });
  assert.equal(result.incognito, false);
  assert.equal(result.rule, 'vetoed');
});

check('inconclusive / malformed ratios never become incognito', () => {
  for (const ratio of [null, undefined, NaN, Infinity, -1, 0, '0.5' as unknown as number]) {
    const result = resolveIdbDurabilityTruth({ ratio });
    assert.equal(result.incognito, false);
    assert.equal(result.confidence, 'low');
  }
});

check('hostile getters never throw', () => {
  const hostile = new Proxy({}, {
    get() {
      throw new Error('nope');
    },
  });
  assert.doesNotThrow(() => resolveIdbDurabilityTruth(hostile));
});

check('null / primitive input degrades safely', () => {
  assert.doesNotThrow(() => resolveIdbDurabilityTruth(null as unknown as object));
  assert.doesNotThrow(() => resolveIdbDurabilityTruth(42 as unknown as object));
});

console.log(`\nRESULT: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exitCode = 1;
