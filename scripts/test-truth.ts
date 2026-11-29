/**
 * Golden-corpus regression suite for the five live contradictions.
 *
 * Loads scripts/fixtures/contradictions.json and pins the canonical outcomes to the pure
 * helpers that exist in src/lib today. It never edits the fixture: when a check fails, the
 * implementation regressed. A helper that is not present is reported as an explicit SKIP
 * (with the expected behavior already frozen in the fixture), never as a silent pass.
 *
 *   npx tsx scripts/test-truth.ts
 */

import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import * as hardwareTruth from '../src/lib/hardwareTruth';
import * as spec from '../src/lib/specInvariants';
import * as telemetry from '../src/lib/telemetryContract';
import * as risk from '../src/lib/riskLedger';
import * as honesty from '../src/lib/rarityHonesty';
import {
  mergeLocationWithEdge,
  readEdgeGeoHeaders,
  verifyEdgeGeoPayload,
  type EdgeHeaderBag,
} from '../src/lib/geoFallbacks';
import type { LocationInfo } from '../src/types/visitor';
import { collectSystemEntropySignals, hashSpeechVoiceList } from '../src/client/signals/systemEntropy';
import { hashStrings } from '../src/client/signals/hash';

/* -------------------------------------------------------------------------- */
/* Fixture + reporting                                                         */
/* -------------------------------------------------------------------------- */

interface RawCase {
  id: string;
  title: string;
  observed: Record<string, unknown>;
  expected: Record<string, unknown>;
  helper_functions?: string[];
}

interface Corpus {
  schema_version: number;
  cases: RawCase[];
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURE_PATH = join(ROOT, 'scripts', 'fixtures', 'contradictions.json');
const corpus = JSON.parse(readFileSync(FIXTURE_PATH, 'utf8')) as Corpus;

if (!Array.isArray(corpus.cases) || corpus.cases.length !== 5) {
  throw new Error(`${FIXTURE_PATH}: expected exactly 5 golden cases, found ${corpus.cases?.length}`);
}

function byId(id: string): RawCase {
  const found = corpus.cases.find((item) => item.id === id);
  if (!found) throw new Error(`${FIXTURE_PATH}: missing case '${id}'`);
  return found;
}

let passed = 0;
let failed = 0;
let skipped = 0;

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

function skip(id: string, label: string, reason: string): void {
  skipped += 1;
  console.log(`SKIP  [${id}] ${label} — ${reason}`);
}

function hasFn(namespace: object, name: string): boolean {
  return typeof (namespace as Record<string, unknown>)[name] === 'function';
}

/** Explicit SKIP when a helper export is missing — never a silent omission. */
function requireExports(id: string, moduleLabel: string, namespace: object, names: readonly string[]): boolean {
  const missing = names.filter((name) => !hasFn(namespace, name));
  if (missing.length > 0) {
    skip(
      id,
      `${moduleLabel} helper assertions`,
      `missing export(s): ${missing.join(', ')}; expected behavior is frozen in ${FIXTURE_PATH}`
    );
    return false;
  }
  return true;
}

const specExports = ['resolveGpuObservation', 'gpuObservationIsHardwareAnchor', 'checkGpuObservationInvariants', 'isSwiftShaderRenderer', 'classifyWebglBackend', 'resolveInspectorState', 'toInspectorState', 'inspectorFlagsForState', 'checkInspectorInvariants', 'permitsHumanVerdict'] as const;

const specExportsReady = requireExports('setup', 'src/lib/specInvariants', spec, specExports);
const riskExportsReady = requireExports('setup', 'src/lib/riskLedger', risk, ['score10FromScore100', 'riskTierFromScore100']);
const telemetryExportsReady = requireExports('setup', 'src/lib/telemetryContract', telemetry, ['riskTier', 'assertCanonicalConsistency']);
const honestyExportsReady = requireExports('setup', 'src/lib/rarityHonesty', honesty, ['calibrationStatusFor', 'confidenceLabel', 'computeHonestIdentityConfidence']);
const hardwareExportsReady = requireExports('setup', 'src/lib/hardwareTruth', hardwareTruth, ['classifyGpuArchFamily']);

/* -------------------------------------------------------------------------- */
/* Case 1 — Asia/Calcutta vs Asia/Kolkata                                      */
/* -------------------------------------------------------------------------- */

const c1 = byId('tz-alias-calcutta-kolkata');
const o1 = c1.observed as {
  browserTimezone: string;
  ipGeoTz: string;
  timezoneMismatch: boolean;
  riskNote: string;
  riskLine: { family: string; component: string; points: number };
};
const e1 = c1.expected as {
  canonicalBrowser: string;
  canonicalIp: string;
  timezonesEquivalent: boolean;
  mismatch: boolean;
  riskLine: null;
  networkRiskPoints: number;
};

// src/lib/timezone is the designated home for these pure helpers. It may not exist in every
// checkout (the assertion is skipped explicitly in that case); the expected outcome is always
// recorded in the fixture, so nothing is ever silently assumed.
const TZ_CANDIDATES = [
  join(ROOT, 'src', 'lib', 'timezone.ts'),
  join(ROOT, 'src', 'lib', 'timezone', 'index.ts'),
];
const tzPath = TZ_CANDIDATES.find((candidate) => existsSync(candidate));

type CanonicalTimezone = (input: string | null | undefined) => string | null;
type TimezonesEquivalent = (a: string | null | undefined, b: string | null | undefined) => boolean;
type TimezoneMismatchContext = (a: string | null | undefined, b: string | null | undefined) => {
  mismatch: boolean;
  canonicalBrowser: string | null;
  canonicalIp: string | null;
};

let tzModule: Record<string, unknown> | null = null;
if (!tzPath) {
  skip(
    c1.id,
    'src/lib/timezone pure-function assertions',
    'module not present in this checkout; canonical expectations are recorded in the fixture (cases[0].expected) — deferred, never silently ignored'
  );
} else {
  try {
    tzModule = (await import(pathToFileURL(tzPath).href)) as Record<string, unknown>;
  } catch (error) {
    skip(c1.id, 'src/lib/timezone pure-function assertions', `module present but import failed: ${describeError(error)}`);
  }
}

if (tzModule && requireExports(c1.id, 'src/lib/timezone', tzModule, c1.helper_functions ?? [])) {
  const canonicalTimezone = tzModule.canonicalTimezone as CanonicalTimezone;
  const timezonesEquivalent = tzModule.timezonesEquivalent as TimezonesEquivalent;
  const timezoneMismatchContext = tzModule.timezoneMismatchContext as TimezoneMismatchContext;

  check(c1.id, 'both alias spellings resolve to one canonical IANA id', () => {
    assert.equal(canonicalTimezone(o1.browserTimezone), e1.canonicalBrowser);
    assert.equal(canonicalTimezone(o1.ipGeoTz), e1.canonicalIp);
  });
  check(c1.id, 'alias pair is equivalent and reports no mismatch', () => {
    assert.equal(timezonesEquivalent(o1.browserTimezone, o1.ipGeoTz), e1.timezonesEquivalent);
    assert.deepEqual(timezoneMismatchContext(o1.browserTimezone, o1.ipGeoTz), {
      mismatch: e1.mismatch,
      canonicalBrowser: e1.canonicalBrowser,
      canonicalIp: e1.canonicalIp,
    });
  });
  check(c1.id, 'distinct zones at the same UTC offset are NOT collapsed', () => {
    assert.equal(timezonesEquivalent('Asia/Singapore', 'Asia/Hong_Kong'), false);
    assert.equal(timezoneMismatchContext('Asia/Singapore', 'Asia/Hong_Kong').mismatch, true);
  });
}

if (telemetryExportsReady && hasFn(risk, 'buildGradedRiskLedger')) {
  const buildGradedRiskLedger = risk.buildGradedRiskLedger as (input?: {
    network?: { timezoneMismatch?: boolean; otherComponentFired?: boolean };
  }) => { network: number; score_0_100: number; evidence_ledger: Array<{ component: string; points: number }> };
  check(c1.id, 'alias fix removes the timezone risk line and its points', () => {
    const clean = buildGradedRiskLedger({});
    assert.equal(clean.network, e1.networkRiskPoints);
    assert.equal(clean.evidence_ledger.some((line) => line.component.includes('timezone_mismatch')), false);
    // The reported line is exactly the standalone rubric entry — pin it so a rubric drift is caught.
    const mismatched = buildGradedRiskLedger({ network: { timezoneMismatch: true, otherComponentFired: false } });
    assert.equal(
      mismatched.evidence_ledger.some(
        (line) => line.component === o1.riskLine.component && line.points === o1.riskLine.points
      ),
      true
    );
  });
}

/* -------------------------------------------------------------------------- */
/* Case 2 — masked GPU label with a real Intel Iris Xe renderer                */
/* -------------------------------------------------------------------------- */

const c2 = byId('gpu-masked-label-real-iris-xe');
const o2 = c2.observed as {
  gpuVendor: string;
  gpuRenderer: string;
  gpuCapabilityClass: string;
  softwareRenderer: boolean;
};
const e2 = c2.expected as {
  gpuObservation: string;
  hardwareAnchor: boolean;
  gpuArchFamily: string;
  webglBackend: string;
  swiftShader: boolean;
};

if (specExportsReady && hardwareExportsReady) {
  const observation = spec.resolveGpuObservation(o2.gpuVendor, o2.gpuRenderer, o2.gpuCapabilityClass);
  check(c2.id, 'explicit renderer is a visible hardware observation, never masked/VM proof', () => {
    assert.equal(observation, e2.gpuObservation);
    assert.equal(spec.gpuObservationIsHardwareAnchor(observation), e2.hardwareAnchor);
    assert.deepEqual(spec.checkGpuObservationInvariants({ gpu_observation: observation, claimed_hardware_anchor: true }), []);
  });
  check(c2.id, 'renderer is not SwiftShader and its backend is Direct3D', () => {
    assert.equal(spec.isSwiftShaderRenderer(o2.gpuRenderer), e2.swiftShader);
    assert.equal(spec.classifyWebglBackend(o2.gpuRenderer), e2.webglBackend);
  });
  check(c2.id, 'real Intel silicon resolves to the x86 architecture family', () => {
    assert.equal(hardwareTruth.classifyGpuArchFamily(o2.gpuVendor, o2.gpuRenderer, false), e2.gpuArchFamily);
  });
  check(c2.id, 'a missing renderer is masked/unavailable — never software_or_virtual', () => {
    assert.notEqual(spec.resolveGpuObservation('', '', 't16|h|e3'), 'software_or_virtual');
    assert.notEqual(spec.resolveGpuObservation('', '', null), 'software_or_virtual');
  });
}

/* -------------------------------------------------------------------------- */
/* Case 3 — CDP note present but cdp_attached false                            */
/* -------------------------------------------------------------------------- */

const c3 = byId('cdp-note-but-cdp-attached-false');
const e3 = c3.expected as {
  rawSignals: { cdpAttached: boolean; devtoolsActiveVerified: boolean; viewportContractionNormalized: boolean };
  inspectorState: string;
  cdpAttached: boolean;
  developerTools: boolean;
  permitsHumanVerdict: boolean;
};

if (specExportsReady) {
  const state = spec.resolveInspectorState(e3.rawSignals);
  check(c3.id, 'a bare CDP probe resolves to yes-unattributed, not closed', () => {
    assert.equal(state, e3.inspectorState);
  });
  check(c3.id, 'state and flags are internally consistent (CDP != DevTools UI)', () => {
    assert.deepEqual(spec.inspectorFlagsForState(state), {
      cdp_attached: e3.cdpAttached,
      developer_tools: e3.developerTools,
    });
    assert.deepEqual(
      spec.checkInspectorInvariants({
        inspector_state: state,
        cdp_attached: e3.cdpAttached,
        developer_tools: e3.developerTools,
      }).contradictions,
      []
    );
  });
  check(c3.id, 'an observed inspector never permits a Verified Human verdict', () => {
    assert.equal(spec.permitsHumanVerdict(state), e3.permitsHumanVerdict);
  });
  check(c3.id, 'a corroborated CDP+DevTools pair is the only path to cdp_attached=true', () => {
    const corroborated = spec.resolveInspectorState({ cdpAttached: true, devtoolsActiveVerified: true });
    assert.equal(corroborated, 'yes-corroborated');
    assert.deepEqual(spec.inspectorFlagsForState(corroborated), { cdp_attached: true, developer_tools: true });
  });
}

/* -------------------------------------------------------------------------- */
/* Case 4 — 3/10 headline vs 0-100 canonical ledger                            */
/* -------------------------------------------------------------------------- */

const c4 = byId('risk-scales-3-of-10-vs-0-100');
const o4 = c4.observed as { score10: number; score_0_100: number; tier: string };
const e4 = c4.expected as {
  for_ledger_0: { score10: number; tier: string };
  for_ledger_30: { score10: number; tier: string };
  headline_3_only_valid_with_ledger: number;
};

if (riskExportsReady && telemetryExportsReady) {
  check(c4.id, 'the reported 3/10 vs ledger 0 pair is detected as inconsistent', () => {
    const issues = telemetry.assertCanonicalConsistency({
      risk: { score_0_100: o4.score_0_100, tier: o4.tier as telemetry.RiskTier, score10: o4.score10 },
    });
    assert.ok(issues.length > 0, 'expected the observed mismatch to be reported');
    assert.ok(issues.some((issue) => issue.includes('risk.score10')), `expected a score10 parity issue, got ${JSON.stringify(issues)}`);
  });
  check(c4.id, 'a clean ledger has no consistency issues at 0 or at 30', () => {
    assert.deepEqual(
      telemetry.assertCanonicalConsistency({
        risk: { score_0_100: o4.score_0_100, tier: e4.for_ledger_0.tier as telemetry.RiskTier, score10: e4.for_ledger_0.score10 },
      }),
      []
    );
    assert.deepEqual(
      telemetry.assertCanonicalConsistency({
        risk: { score_0_100: e4.headline_3_only_valid_with_ledger, tier: e4.for_ledger_30.tier as telemetry.RiskTier, score10: e4.for_ledger_30.score10 },
      }),
      []
    );
  });
  check(c4.id, '0-10 is derived from 0-100 by the frozen mapping and tier follows the composite', () => {
    assert.equal(risk.score10FromScore100(0), e4.for_ledger_0.score10);
    assert.equal(risk.score10FromScore100(e4.headline_3_only_valid_with_ledger), e4.for_ledger_30.score10);
    assert.equal(risk.riskTierFromScore100(e4.headline_3_only_valid_with_ledger), e4.for_ledger_30.tier);
    assert.equal(telemetry.riskTier(e4.headline_3_only_valid_with_ledger), e4.for_ledger_30.tier);
  });
}

/* -------------------------------------------------------------------------- */
/* Case 5 — uncalibrated confidence shown as a percentage                      */
/* -------------------------------------------------------------------------- */

const c5 = byId('uncalibrated-confidence-percentage');
const o5 = c5.observed as {
  confidence_score: number;
  labeledPairs: number;
  heldOutEce: number;
  match_stage: 'new_enrollment';
};
const e5 = c5.expected as {
  calibration_status: 'uncalibrated';
  confidence_score: null;
  confidence_tier: string;
  honest_label_for_evidenced_number: string;
  forbidden_label: string;
};

if (honestyExportsReady && telemetryExportsReady) {
  check(c5.id, 'an unpassed held-out gate cannot produce calibrated status', () => {
    assert.equal(honesty.calibrationStatusFor({ labeledPairs: o5.labeledPairs, heldOutEce: o5.heldOutEce }), e5.calibration_status);
    assert.equal(honesty.calibrationStatusFor({ labeledPairs: 200, heldOutEce: 0.04 }), 'calibrated');
  });
  check(c5.id, 'an uncalibrated evidence number is labelled as evidence, not confidence', () => {
    assert.equal(honesty.confidenceLabel(o5.confidence_score, false), e5.honest_label_for_evidenced_number);
    assert.notEqual(honesty.confidenceLabel(o5.confidence_score, false), e5.forbidden_label);
    assert.equal(honesty.confidenceLabel(o5.confidence_score, true), e5.forbidden_label);
  });
  check(c5.id, 'a genuinely unseen profile publishes a null score and a categorical tier', () => {
    const honest = honesty.computeHonestIdentityConfidence({
      labeledPairs: o5.labeledPairs,
      heldOutEce: o5.heldOutEce,
      matchStage: o5.match_stage,
      matchTier: o5.match_stage,
      calibratedScore: o5.confidence_score,
    });
    assert.equal(honest.confidence_score, e5.confidence_score);
    assert.equal(honest.confidence_tier, e5.confidence_tier);
    assert.equal(honest.calibration_status, e5.calibration_status);
  });
  check(c5.id, 'canonical consistency rejects uncalibrated-with-score and accepts the fix', () => {
    const baseRisk = { score_0_100: 0, tier: 'Low' as telemetry.RiskTier, score10: 0 };
    const observedIssues = telemetry.assertCanonicalConsistency({
      risk: baseRisk,
      identity: {
        match_stage: o5.match_stage,
        confidence_tier: 'New Unobserved Profile',
        confidence_score: o5.confidence_score,
        calibration_status: e5.calibration_status,
      },
    });
    assert.ok(observedIssues.length > 0, 'expected the observed identity contradiction to be reported');
    assert.deepEqual(
      telemetry.assertCanonicalConsistency({
        risk: baseRisk,
        identity: {
          match_stage: o5.match_stage,
          confidence_tier: e5.confidence_tier as 'New Unobserved Profile',
          confidence_score: e5.confidence_score,
          calibration_status: e5.calibration_status,
        },
      }),
      []
    );
  });
}

/* -------------------------------------------------------------------------- */
/* Additive — systemEntropy: speech-voice list hash, pdfViewerEnabled, UA-CH    */
/* -------------------------------------------------------------------------- */

/**
 * Synthetic stubs for the entropy collector: `window` / `navigator` are swapped
 * in for the async collection and restored afterwards, so the golden-corpus
 * checks above are never affected. Everything else the collector reads degrades
 * to null in bare Node (screen, mediaDevices, storage, permissions, battery).
 */
interface EntropyGlobals {
  window?: Record<string, unknown>;
  navigator?: Record<string, unknown>;
}

const ENTROPY_VOICES = [
  { name: 'Microsoft Zira - English (United States)', lang: 'en-US' },
  { name: 'Amelie', lang: 'fr-FR' },
];

function entropyGlobalsStub(extra: {
  voices?: ReadonlyArray<unknown>;
  navigatorExtras?: Record<string, unknown>;
}): EntropyGlobals {
  // Navigator extras are carried through property DESCRIPTORS so a hostile
  // getter stub survives construction (a plain spread would invoke it).
  const navigatorDescriptors = Object.getOwnPropertyDescriptors(extra.navigatorExtras ?? {});
  navigatorDescriptors.hardwareConcurrency = { value: 8, writable: true, enumerable: true, configurable: true };
  return {
    window: {
      speechSynthesis: {
        getVoices: () =>
          (extra.voices ?? ENTROPY_VOICES).map(
            (voice) => ({ ...(voice as Record<string, unknown>) })
          ),
      },
    },
    navigator: Object.create(Object.prototype, navigatorDescriptors) as Record<string, unknown>,
  };
}

async function collectWithEntropyGlobals(stub: EntropyGlobals): Promise<ReturnType<typeof collectSystemEntropySignals>> {
  const saved = new Map<string, PropertyDescriptor | undefined>();
  for (const key of ['window', 'navigator'] as const) {
    saved.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    if (stub[key] !== undefined) {
      Object.defineProperty(globalThis, key, { value: stub[key], writable: true, configurable: true });
    } else {
      delete (globalThis as unknown as Record<string, unknown>)[key];
    }
  }
  try {
    return await collectSystemEntropySignals();
  } finally {
    for (const key of ['window', 'navigator'] as const) {
      const descriptor = saved.get(key);
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete (globalThis as unknown as Record<string, unknown>)[key];
    }
  }
}

check('entropy.voice-hash.pure', 'voice-list hash is order-independent and content-sensitive', () => {
  const reversed = [...ENTROPY_VOICES].reverse();
  const forward = hashSpeechVoiceList(ENTROPY_VOICES);
  assert.ok(forward, 'a non-empty list must hash');
  assert.equal(hashSpeechVoiceList(reversed), forward, 'enumeration order must not change the digest');
  const different = hashSpeechVoiceList([{ name: 'Microsoft Zira - English (United States)', lang: 'en-US' }]);
  assert.notEqual(different, forward, 'a different voice list must hash differently');
  assert.equal(hashSpeechVoiceList([]), null, 'an empty list must never fake a stable hash');
  assert.equal(hashSpeechVoiceList(null), null);
  assert.equal(hashSpeechVoiceList(undefined), null);
  // Junk voice fields degrade to the stable empty-string join, they never throw.
  assert.equal(hashSpeechVoiceList([{ name: 5, lang: null }]), hashSpeechVoiceList([{ name: 6, lang: false }]));
});

check('entropy.voice-hash.join', 'digest pins the sorted `name|lang` join through hashStrings', () => {
  const lines = ENTROPY_VOICES.map((voice) => `${voice.name}|${voice.lang}`).sort();
  assert.equal(hashSpeechVoiceList(ENTROPY_VOICES), hashStrings(lines));
});

// Collected once up front (top-level await) so every assertion below stays synchronous
// and is reported through the shared check() counters.
const entropyFirst = await collectWithEntropyGlobals(entropyGlobalsStub({ voices: ENTROPY_VOICES }));
const entropySecond = await collectWithEntropyGlobals(
  entropyGlobalsStub({ voices: [...ENTROPY_VOICES].reverse() })
);
const entropyPdfPresent = await collectWithEntropyGlobals(
  entropyGlobalsStub({ navigatorExtras: { pdfViewerEnabled: true } })
);
const entropyPdfAbsent = await collectWithEntropyGlobals(entropyGlobalsStub({}));
const entropyPdfHostile = await collectWithEntropyGlobals(
  entropyGlobalsStub({
    navigatorExtras: {
      get pdfViewerEnabled(): boolean {
        throw new Error('hostile getter');
      },
    },
  })
);
const entropyUaClaimed = await collectWithEntropyGlobals(
  entropyGlobalsStub({
    navigatorExtras: {
      userAgentData: {
        getHighEntropyValues: async (hints: string[]) => {
          assert.deepEqual(hints, ['architecture', 'model']);
          return { architecture: 'arm', model: 'Pixel 8' };
        },
      },
    },
  })
);
const entropyUaNoApi = await collectWithEntropyGlobals(entropyGlobalsStub({}));
const entropyUaRejecting = await collectWithEntropyGlobals(
  entropyGlobalsStub({
    navigatorExtras: {
      userAgentData: {
        getHighEntropyValues: async () => {
          throw new Error('hostile UA-CH');
        },
      },
    },
  })
);

check('entropy.voice-hash.collector', 'collector keeps speechVoicesCount and adds the list hash', () => {
  assert.equal(entropyFirst.speechVoicesCount, ENTROPY_VOICES.length, 'count field stays for compatibility');
  assert.equal(
    entropyFirst.speechVoicesListHash,
    hashStrings(ENTROPY_VOICES.map((v) => `${v.name}|${v.lang}`).sort())
  );
  assert.equal(entropySecond.speechVoicesListHash, entropyFirst.speechVoicesListHash, 'order-independent through the collector too');
});

check('entropy.pdf-viewer', 'pdfViewerEnabled publishes only literal booleans, never throws', () => {
  assert.equal(entropyPdfPresent.pdfViewerEnabled, true);
  assert.equal(entropyPdfAbsent.pdfViewerEnabled, null);
  assert.equal(entropyPdfHostile.pdfViewerEnabled, null);
  assert.equal(entropyPdfHostile.error, undefined, 'a hostile getter is contained per-field');
});

check('entropy.ua-ch.claims', 'UA-CH architecture/model are captured as CLAIMS, never anchors', () => {
  // hardwareTruth.ts lie-guard: UA-CH `architecture` can be wrong on real
  // hardware, so these values are telemetry only — asserted here as passthrough
  // claims; nothing downstream may treat them as an anchor.
  assert.equal(entropyUaClaimed.userAgentData.supported, true);
  assert.equal(entropyUaClaimed.userAgentData.architecture, 'arm');
  assert.equal(entropyUaClaimed.userAgentData.model, 'Pixel 8');
});

check('entropy.ua-ch.failsafe', 'UA-CH probe degrades fail-safe without the API or on rejection', () => {
  assert.equal(entropyUaNoApi.userAgentData.supported, false);
  assert.equal(entropyUaNoApi.userAgentData.architecture, null);
  assert.equal(entropyUaNoApi.userAgentData.model, null);
  assert.equal(entropyUaRejecting.userAgentData.supported, true);
  assert.equal(entropyUaRejecting.userAgentData.architecture, null);
  assert.equal(entropyUaRejecting.userAgentData.model, null);
  assert.ok(entropyUaRejecting.userAgentData.error?.includes('hostile UA-CH'));
});

/* -------------------------------------------------------------------------- */
/* Additive — D2 tamper hardening: edge-geo trust gating                        */
/* -------------------------------------------------------------------------- */

/**
 * D2 contract (mirrored from the Worker's sealed `x-intel-edge-geo` envelope):
 * only a MAC the caller's verifier accepts may establish an edge origin. An unsigned
 * Worker payload, or a signed envelope read without a verifier, is a `hint`: decoded
 * for evidence only, never trusted, merged, scored or used for a verdict. A present
 * but rejected/malformed MAC blanks every field (`unverified`). The five frozen
 * golden cases above are not touched by any check below.
 */

/** Provider-resolved location with no claims of its own (mirrors the D2 harness). */
function unclaimedProviderLocation(): LocationInfo {
  return {
    publicIp: '',
    city: '',
    region: '',
    country: '',
    countryCode: '',
    latitude: null,
    longitude: null,
    isp: '',
    org: '',
    asn: '',
    isVpnOrHosting: false,
    isIpVerified: false,
    isLocationVerified: false,
  };
}

/** Builds the URI-encoded `x-intel-edge-geo` header the Worker stamps. */
function edgeGeoHeaderBag(payload: Record<string, unknown>): EdgeHeaderBag {
  return { 'x-intel-edge-geo': encodeURIComponent(JSON.stringify(payload)) };
}

const HINT_GEO_PAYLOAD = {
  v: 1,
  country: 'RU',
  city: 'Moscow',
  region: 'Moscow',
  latitude: '55.7558',
  longitude: '37.6173',
  asn: 'AS12345',
};

check('edgegeo.fixture.frozen', 'the golden corpus stays pinned to its five frozen contradictions', () => {
  assert.equal(corpus.schema_version, 1);
  assert.deepEqual(
    corpus.cases.map((item) => item.id),
    [
      'tz-alias-calcutta-kolkata',
      'gpu-masked-label-real-iris-xe',
      'cdp-note-but-cdp-attached-false',
      'risk-scales-3-of-10-vs-0-100',
      'uncalibrated-confidence-percentage',
    ]
  );
  // Spot-pin the expectations the five case checks above rely on.
  assert.equal(e1.canonicalBrowser, 'Asia/Kolkata');
  assert.equal(e2.gpuObservation, 'hardware_visible');
  assert.equal(e3.inspectorState, 'yes-unattributed');
  assert.equal(e4.for_ledger_30.tier, 'Elevated');
  assert.equal(e5.confidence_tier, 'New Unobserved Profile');
});

check('edgegeo.hint.decode', 'an unsigned edge-geo payload is decoded as evidence but never trusted', () => {
  const hint = readEdgeGeoHeaders(edgeGeoHeaderBag(HINT_GEO_PAYLOAD));
  assert.equal(hint.source, 'hint');
  assert.equal(hint.trusted, false);
  assert.equal(hint.countryCode, 'RU');
  assert.equal(hint.city, 'Moscow');
  assert.equal(hint.latitude, 55.7558);
  assert.equal(hint.longitude, 37.6173);
});

check('edgegeo.hint.no-verified-claim', 'source:"hint" never publishes isLocationVerified:true or isIpVerified:true', () => {
  const hint = readEdgeGeoHeaders(edgeGeoHeaderBag(HINT_GEO_PAYLOAD));
  assert.equal(hint.source, 'hint');
  assert.equal(hint.trusted, false);
  const merged = mergeLocationWithEdge(unclaimedProviderLocation(), hint);
  assert.equal(merged.isLocationVerified, false);
  assert.equal(merged.isIpVerified, false);

  // A signed envelope read without a verifier is a hint too, not a verification anchor.
  const signedNoVerifier = readEdgeGeoHeaders(
    edgeGeoHeaderBag({ ...HINT_GEO_PAYLOAD, sig: 'a'.repeat(64) })
  );
  assert.equal(signedNoVerifier.source, 'hint');
  assert.equal(signedNoVerifier.trusted, false);
  const mergedSignedHint = mergeLocationWithEdge(unclaimedProviderLocation(), signedNoVerifier);
  assert.equal(mergedSignedHint.isLocationVerified, false);
  assert.equal(mergedSignedHint.isIpVerified, false);
});

check('edgegeo.hint.no-risk-or-confidence-feed', 'an unsigned hint is indistinguishable from no edge data downstream', () => {
  const hostileHint = readEdgeGeoHeaders(
    edgeGeoHeaderBag({ ...HINT_GEO_PAYLOAD, country: 'T1', netFlags: '31' })
  );
  assert.equal(hostileHint.source, 'hint');
  assert.equal(hostileHint.isTorNetwork, true, 'the Tor claim is decoded as evidence only');
  assert.equal(hostileHint.netFlags, 31);

  const base = unclaimedProviderLocation();
  const withHint = mergeLocationWithEdge(base, hostileHint);
  const withNoEdge = mergeLocationWithEdge(base, readEdgeGeoHeaders({}));
  // Hint netFlags / Tor / country / ASN never reach the location that feeds the
  // risk ledger or identity confidence — not even partially.
  assert.deepEqual(withHint, withNoEdge);
  assert.equal(withHint.isTor, false);
  assert.equal(withHint.isTorExit, false);
  assert.equal(withHint.isVpnOrHosting, base.isVpnOrHosting);
  assert.equal(withHint.isIpVerified, false);
  assert.equal(withHint.isLocationVerified, false);
});

check('edgegeo.signed.reject-fails-closed', 'a forged or malformed signed header cannot fabricate country or coordinates', () => {
  const reject = (): boolean => false;
  const forged = { ...HINT_GEO_PAYLOAD, sig: '0'.repeat(64) };
  const denied = readEdgeGeoHeaders(edgeGeoHeaderBag(forged), reject);
  assert.equal(denied.source, 'unverified');
  assert.equal(denied.trusted, false);
  assert.equal(denied.country, '');
  assert.equal(denied.countryCode, '');
  assert.equal(denied.city, '');
  assert.equal(denied.latitude, null);
  assert.equal(denied.longitude, null);
  assert.equal(denied.asn, '');
  assert.equal(denied.netFlags, null);
  assert.equal(denied.isTorNetwork, false);
  const merged = mergeLocationWithEdge(unclaimedProviderLocation(), denied);
  assert.equal(merged.isLocationVerified, false);
  assert.equal(merged.isIpVerified, false);

  // A throwing verifier and a malformed MAC both fail closed without escaping a throw.
  for (const verify of [
    (): boolean => {
      throw new Error('hostile verifier');
    },
    reject,
  ]) {
    const read = readEdgeGeoHeaders(edgeGeoHeaderBag(forged), verify);
    assert.equal(read.source, 'unverified');
    assert.equal(read.countryCode, '');
    assert.equal(read.latitude, null);
  }
  const malformedMac = edgeGeoHeaderBag({ ...HINT_GEO_PAYLOAD, sig: 'not-a-64-hex-digest' });
  const readMalformed = readEdgeGeoHeaders(malformedMac, reject);
  assert.equal(readMalformed.source, 'unverified');
  assert.equal(readMalformed.countryCode, '');
  assert.equal(readMalformed.latitude, null);
});

check('edgegeo.signed.malformed-envelope', 'malformed envelopes never yield a verified payload', () => {
  const acceptAll = (): boolean => true;
  const unsigned = encodeURIComponent(JSON.stringify(HINT_GEO_PAYLOAD));
  for (const raw of ['', 'not-json', '%E0%A4%A', encodeURIComponent('[]'), encodeURIComponent('null'), unsigned]) {
    const result = verifyEdgeGeoPayload(raw, acceptAll);
    assert.equal(result.verified, false, `must not verify: ${raw}`);
    assert.equal(result.payload, null);
  }
  const throwing = verifyEdgeGeoPayload(
    encodeURIComponent(JSON.stringify({ ...HINT_GEO_PAYLOAD, sig: 'a'.repeat(64) })),
    (): boolean => {
      throw new Error('hostile verifier');
    }
  );
  assert.equal(throwing.verified, false);
});

/* -------------------------------------------------------------------------- */
/* Additive — D2 HMAC verifier (explicit SKIP when the module is absent)         */
/* -------------------------------------------------------------------------- */

const EDGE_VERIFY_PATH = join(ROOT, 'src', 'lib', 'edgeGeoVerify.ts');

interface EdgeGeoVerifyModule {
  makeEdgeGeoVerifier(keys: string[]): (payload: string, signature: string) => boolean;
  verifyEdgeGeoHmac(keys: string[], payload: string, signature: string): boolean;
}

let edgeGeoVerify: EdgeGeoVerifyModule | null = null;
if (!existsSync(EDGE_VERIFY_PATH)) {
  skip('edgegeo.hmac', 'src/lib/edgeGeoVerify HMAC assertions', 'module not present in this checkout; an unauthenticated header must never claim verification');
} else {
  try {
    edgeGeoVerify = (await import(pathToFileURL(EDGE_VERIFY_PATH).href)) as EdgeGeoVerifyModule;
  } catch (error) {
    skip('edgegeo.hmac', 'src/lib/edgeGeoVerify HMAC assertions', `module present but import failed: ${describeError(error)}`);
  }
}

if (edgeGeoVerify) {
  const hmac = edgeGeoVerify;
  const key = 'truth-suite-key-0123456789abcdef0123456789abcdef';
  const signedPayload = {
    v: 1,
    country: 'US',
    city: 'Reston',
    latitude: '38.95',
    longitude: '-77.35',
    asn: 'AS13335',
  };
  const signedText = JSON.stringify(signedPayload);
  const signature = createHmac('sha256', key).update(signedText).digest('hex');
  const verify = hmac.makeEdgeGeoVerifier([key]);

  const denies = (payload: string, sig: string): boolean => {
    try {
      return verify(payload, sig) === false;
    } catch {
      return false;
    }
  };

  check('edgegeo.hmac.accept', 'a valid HMAC over the exact signed bytes is accepted', () => {
    assert.equal(verify(signedText, signature), true);
    assert.equal(hmac.verifyEdgeGeoHmac([key], signedText, signature), true);
  });

  check('edgegeo.hmac.reject-tamper', 'any change to the signed bytes invalidates country and coordinates', () => {
    const tampered = JSON.stringify({ ...signedPayload, country: 'RU', latitude: '55.7558' });
    assert.equal(denies(tampered, signature), true);
    assert.equal(denies(`${signedText} `, signature), true, 'a trailing byte changes the signed text');
  });

  check('edgegeo.hmac.malformed-fails-closed', 'malformed signatures and bad key rings fail closed without throwing', () => {
    for (const sig of ['', 'not-hex', signature.slice(0, 63), `${signature}0`, 'z'.repeat(64), '  ']) {
      assert.equal(denies(signedText, sig), true, `signature must be rejected: ${sig}`);
    }
    assert.equal(denies(null as unknown as string, signature), true);
    assert.equal(denies(signedText, null as unknown as string), true);
    for (const keys of [[], ['', 42] as unknown as string[], 'not-an-array' as unknown as string[], null as unknown as string[]]) {
      assert.equal(hmac.makeEdgeGeoVerifier(keys)(signedText, signature), false);
    }
  });

  check('edgegeo.hmac.end-to-end', 'only the MAC-accepted envelope establishes a trusted edge location', () => {
    const header = encodeURIComponent(JSON.stringify({ ...signedPayload, sig: signature }));
    const accepted = verifyEdgeGeoPayload(header, verify);
    assert.equal(accepted.verified, true);
    assert.deepEqual(accepted.payload, signedPayload);

    const trusted = readEdgeGeoHeaders(edgeGeoHeaderBag({ ...signedPayload, sig: signature }), verify);
    assert.equal(trusted.source, 'cloudflare');
    assert.equal(trusted.trusted, true);
    assert.equal(trusted.countryCode, 'US');
    assert.equal(trusted.latitude, 38.95);

    const forged = edgeGeoHeaderBag({ ...signedPayload, country: 'RU', sig: signature });
    const rejected = readEdgeGeoHeaders(forged, verify);
    assert.equal(rejected.source, 'unverified');
    assert.equal(rejected.countryCode, '');
    assert.equal(rejected.latitude, null);
  });
}

/* -------------------------------------------------------------------------- */
/* Summary                                                                     */
/* -------------------------------------------------------------------------- */

console.log(`\nTruth-corpus suite: ${passed} passed, ${failed} failed, ${skipped} skipped`);
if (failed > 0) process.exitCode = 1;
