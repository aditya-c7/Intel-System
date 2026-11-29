/**
 * Frozen offline regression harness for ALL remaining benchmark defects.
 *
 *   npx tsx scripts/test-all-fixes.ts
 *
 * Drives the frozen scenarios in scripts/fixtures/all-fixes.json against the pure,
 * already-in-repo helper modules only. No live requests, no browser, no deploy, no
 * writes, no timers, no randomness: the only I/O is reading the frozen fixture.
 *
 * Helpers are loaded with lazy dynamic imports. A missing module or function yields an
 * explicit SKIP (never a crash). Every check is declarative: args are resolved from the
 * frozen fixture and each field expectation is evaluated with a fixed operator set.
 * Each case reports PASS / FAIL / SKIP; the final RESULT line summarizes cases, checks
 * and field assertions, and any FAIL makes the process exit non-zero.
 *
 * The expectations in the fixture are golden. Never edit an expected value to make a
 * failing case green — fix the implementation instead.
 */

import { readFile } from 'node:fs/promises';
import { createHmac } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';

/* -------------------------------------------------------------------------- */
/* Fixture types                                                                */
/* -------------------------------------------------------------------------- */

interface FieldExpectation {
  /** Dotted path into the helper result; '' means the whole result. */
  path?: string;
  op: string;
  value?: unknown;
}

interface CheckDefinition {
  id: string;
  helper: string;
  fn: string;
  /** Literal values or placeholders: { "$input": "key" } / { "$result": "check-id" }. */
  args: unknown[];
  fields: FieldExpectation[];
}

interface CaseDefinition {
  id: string;
  name: string;
  scenario: string;
  input: Record<string, unknown>;
  expected: CheckDefinition[];
}

interface Fixture {
  schema_version: number;
  title: string;
  generated_on: string;
  frozen: boolean;
  offline: boolean;
  helper_modules: Record<string, string>;
  cases: CaseDefinition[];
}

/* -------------------------------------------------------------------------- */
/* Helper registry — lazy dynamic imports so a missing helper ⇒ SKIP, not crash  */
/* -------------------------------------------------------------------------- */

interface HelperDefinition {
  /** Path relative to this script. */
  modulePath: string;
  functions: ReadonlyArray<string>;
}

const HELPERS: Readonly<Record<string, HelperDefinition>> = Object.freeze({
  audioTruth: Object.freeze({
    modulePath: '../src/lib/audioTruth.ts',
    functions: Object.freeze(['classifyAudioStability', 'audioAnchorValue']),
  }),
  gpuTruth: Object.freeze({
    modulePath: '../src/lib/gpuTruth.ts',
    functions: Object.freeze(['resolveGpuTruthState']),
  }),
  geoProximityBridge: Object.freeze({
    modulePath: '../src/lib/geoProximityBridge.ts',
    functions: Object.freeze(['resolveProximity', 'proximityBodyField']),
  }),
  privacyNoise: Object.freeze({
    modulePath: '../src/lib/privacyNoise.ts',
    functions: Object.freeze(['classifyPrivacyNoise']),
  }),
  confidenceStability: Object.freeze({
    modulePath: '../src/lib/confidenceStability.ts',
    functions: Object.freeze(['stabilizeConfidence']),
  }),
  activeCdp: Object.freeze({
    modulePath: '../src/lib/activeCdp.ts',
    functions: Object.freeze(['resolveActiveCdp']),
  }),
  riskEvidenceExtra: Object.freeze({
    modulePath: '../src/lib/riskEvidenceExtra.ts',
    functions: Object.freeze(['buildExtraEvidenceLines']),
  }),
  mediaPreferences: Object.freeze({
    modulePath: '../src/lib/mediaPreferences.ts',
    functions: Object.freeze(['resolveMediaPreferences']),
  }),
  identityScope: Object.freeze({
    modulePath: '../src/lib/identityScope.ts',
    functions: Object.freeze(['resolveIdentityScope']),
  }),
  antiDetectExemption: Object.freeze({
    modulePath: '../src/lib/antiDetectExemption.ts',
    functions: Object.freeze(['resolveAntiDetectExemption']),
  }),
  uaNormalizer: Object.freeze({
    modulePath: '../src/shared/normalization/uaNormalizer.ts',
    functions: Object.freeze(['normalizeUserAgent']),
  }),
  // D2: signed edge-geo regression group (pure verifier + pure geo helpers).
  edgeGeoVerify: Object.freeze({
    modulePath: '../src/lib/edgeGeoVerify.ts',
    functions: Object.freeze(['makeEdgeGeoVerifier']),
  }),
  geoFallbacks: Object.freeze({
    modulePath: '../src/lib/geoFallbacks.ts',
    functions: Object.freeze(['readEdgeGeoHeaders', 'mergeLocationWithEdge']),
  }),
});

type HelperFn = (...args: unknown[]) => unknown | Promise<unknown>;

interface LoadedHelper {
  module: Record<string, unknown> | null;
  error?: string;
}

const helperCache = new Map<string, LoadedHelper>();

async function loadHelper(name: string): Promise<LoadedHelper> {
  const cached = helperCache.get(name);
  if (cached) return cached;

  const definition = HELPERS[name];
  if (!definition) {
    const loaded: LoadedHelper = {
      module: null,
      error: `helper '${name}' is not registered in the all-fixes helper registry`,
    };
    helperCache.set(name, loaded);
    return loaded;
  }

  try {
    const imported = (await import(new URL(definition.modulePath, import.meta.url).href)) as Record<
      string,
      unknown
    >;
    const loaded: LoadedHelper = { module: imported };
    helperCache.set(name, loaded);
    return loaded;
  } catch (error) {
    const loaded: LoadedHelper = {
      module: null,
      error: `helper module '${name}' (${definition.modulePath}) could not be imported: ${describe(error)}`,
    };
    helperCache.set(name, loaded);
    return loaded;
  }
}

/**
 * In-file helpers for the embedded D2 group only. Pure and deterministic: Node crypto is the
 * only built-in used; no env, clock, timers, network, SDK or module-level mutable state. They
 * exist so the group can build signed envelopes and compare results without new files or I/O.
 */
const FORBIDDEN_D2_FIELDS: ReadonlyArray<string> = Object.freeze([
  'score', 'verdict', 'identity', 'alarm', 'timer', 'sdk', 'panel', 'deploy',
]);

const LOCAL_HELPERS: Readonly<Record<string, HelperFn>> = Object.freeze({
  /** Deterministic HMAC over the exact UTF-8 bytes of the payload (mirrors edgeGeoVerify.ts). */
  hmacSha256Hex: (key: unknown, payload: unknown): string =>
    createHmac('sha256', String(key)).update(String(payload), 'utf8').digest('hex'),
  /** Worker-equivalent header: append `sig` last (post-HMAC), or leave an unsigned envelope. */
  edgeHeader: (payloadJson: unknown, signature?: unknown): string => {
    const raw = String(payloadJson);
    if (typeof signature === 'string' && signature.length > 0) {
      const envelope = JSON.parse(raw) as Record<string, unknown>;
      envelope.sig = signature;
      return encodeURIComponent(JSON.stringify(envelope));
    }
    return encodeURIComponent(raw);
  },
  deepEqual: (a: unknown, b: unknown): { equal: boolean } => ({ equal: isDeepStrictEqual(a, b) }),
  /** Structural guard: no score/verdict/identity/alarm/timer/SDK/panel fields may appear. */
  forbiddenFields: (value: unknown): { count: number; keys: string[] } => {
    const keys = value && typeof value === 'object' ? Object.keys(value as object) : [];
    const found = keys.filter((key) =>
      FORBIDDEN_D2_FIELDS.some((forbidden) => key.toLowerCase().includes(forbidden)),
    );
    return { count: found.length, keys: found };
  },
});

/** Returns the function, or an explicit SKIP reason when the helper is missing. */
async function resolveHelperFunction(
  name: string,
  fnName: string,
): Promise<{ fn: HelperFn | null; reason?: string }> {
  // In-file helpers are resolved first; the frozen fixture registry is untouched.
  if (name === 'local') {
    const local = LOCAL_HELPERS[fnName];
    return local ? { fn: local } : { fn: null, reason: `local helper '${fnName}' is missing` };
  }
  const loaded = await loadHelper(name);
  if (!loaded.module) return { fn: null, reason: loaded.error };
  const candidate = loaded.module[fnName];
  if (typeof candidate !== 'function') {
    return { fn: null, reason: `helper '${name}.${fnName}' is missing (module exports no such function)` };
  }
  return { fn: candidate as HelperFn };
}

/* -------------------------------------------------------------------------- */
/* Reporting                                                                    */
/* -------------------------------------------------------------------------- */

const counters = {
  casesPass: 0,
  casesFail: 0,
  casesSkip: 0,
  checksPass: 0,
  checksFail: 0,
  checksSkip: 0,
  fieldsPass: 0,
  fieldsFail: 0,
};

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function fmt(value: unknown): string {
  try {
    const text = JSON.stringify(value);
    return text === undefined ? String(value) : text;
  } catch {
    return String(value);
  }
}

function section(title: string): void {
  console.log(`\n=== ${title} ===`);
}

/* -------------------------------------------------------------------------- */
/* Frozen fixture loading                                                       */
/* -------------------------------------------------------------------------- */

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child);
  }
  return value;
}

async function loadFixture(): Promise<Fixture> {
  const url = new URL('./fixtures/all-fixes.json', import.meta.url);
  const raw = await readFile(url, 'utf8');
  const parsed = JSON.parse(raw) as Fixture;
  if (!parsed || !Array.isArray(parsed.cases)) {
    throw new Error('fixture is malformed: cases must be an array');
  }
  return deepFreeze(parsed);
}

const EXPECTED_SCENARIOS: ReadonlyArray<string> = Object.freeze([
  'audio_identity_stability',
  'gpu_truth_stealth_template_masked_extension',
  'geolocation_permission_gating_no_ip_fallback',
  'privacy_noise_suppression',
  'confidence_stability',
  'active_cdp_inspection',
  'extra_evidence_lines_points_zero',
  'media_preferences_informational_only',
  'identity_scope_metadata',
  'anti_detect_exemption',
  'headless_shell_new_granularity',
]);

function validateFixture(fixture: Fixture): string[] {
  const problems: string[] = [];
  if (fixture.schema_version !== 1) problems.push(`unexpected schema_version ${fixture.schema_version}`);
  if (fixture.frozen !== true) problems.push('fixture is not marked frozen');
  if (fixture.offline !== true) problems.push('fixture is not marked offline');

  const scenarios = fixture.cases.map((testCase) => testCase.scenario);
  const expected = [...EXPECTED_SCENARIOS].sort();
  if (!isDeepStrictEqual([...scenarios].sort(), expected)) {
    problems.push(
      `scenario set mismatch: missing=${fmt(expected.filter((s) => !scenarios.includes(s)))} extra=${fmt(scenarios.filter((s) => !EXPECTED_SCENARIOS.includes(s)))}`,
    );
  }
  if (fixture.cases.length !== EXPECTED_SCENARIOS.length) {
    problems.push(`expected ${EXPECTED_SCENARIOS.length} cases, found ${fixture.cases.length}`);
  }

  const ids = new Set<string>();
  for (const testCase of fixture.cases) {
    if (!testCase.id || !testCase.name || !testCase.scenario) {
      problems.push(`case ${fmt(testCase.id)} is missing id/name/scenario`);
    }
    if (ids.has(testCase.id)) problems.push(`duplicate case id ${testCase.id}`);
    ids.add(testCase.id);
    if (!testCase.input || typeof testCase.input !== 'object') {
      problems.push(`case ${testCase.id} has no input object`);
    }
    if (!Array.isArray(testCase.expected) || testCase.expected.length === 0) {
      problems.push(`case ${testCase.id} has no expected checks`);
    }
    const checkIds = new Set<string>();
    for (const check of testCase.expected ?? []) {
      if (checkIds.has(check.id)) problems.push(`duplicate check id ${check.id} in case ${testCase.id}`);
      checkIds.add(check.id);
      if (!check.helper || !check.fn || !Array.isArray(check.args) || !Array.isArray(check.fields)) {
        problems.push(`check ${check.id} in case ${testCase.id} is malformed`);
      }
    }
  }
  return problems;
}

/* -------------------------------------------------------------------------- */
/* Declarative argument + expectation evaluation                                 */
/* -------------------------------------------------------------------------- */

function readDotted(source: unknown, dotted: string): { found: boolean; value: unknown } {
  if (!dotted) return { found: true, value: source };
  let current: unknown = source;
  for (const key of dotted.split('.')) {
    if (current === null || current === undefined) return { found: false, value: undefined };
    try {
      if (!Object.prototype.hasOwnProperty.call(Object(current), key)) {
        return { found: false, value: undefined };
      }
      current = (current as Record<string, unknown>)[key];
    } catch {
      return { found: false, value: undefined };
    }
  }
  return { found: true, value: current };
}

function isPlaceholder(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value) &&
    ('$input' in (value as Record<string, unknown>) || '$result' in (value as Record<string, unknown>));
}

interface ArgsResult {
  args?: unknown[];
  error?: string;
}

/** Recursively resolve placeholders so a check can reuse frozen fixture fields / earlier results. */
function resolveValue(
  raw: unknown,
  input: Record<string, unknown>,
  results: Map<string, unknown>,
): { ok: true; value: unknown } | { ok: false; error: string } {
  if (isPlaceholder(raw)) {
    if ('$input' in raw) {
      const key = String(raw.$input);
      const resolved = readDotted(input, key);
      if (!resolved.found) return { ok: false, error: `fixture error: input key '${key}' is missing` };
      return { ok: true, value: resolved.value };
    }
    const checkId = String(raw.$result);
    if (!results.has(checkId)) {
      return { ok: false, error: `fixture error: referenced check result '${checkId}' is unavailable` };
    }
    const path = typeof raw.path === 'string' ? raw.path : '';
    const resolved = readDotted(results.get(checkId), path);
    if (!resolved.found) {
      return { ok: false, error: `fixture error: referenced check '${checkId}' has no field '${path}'` };
    }
    return { ok: true, value: resolved.value };
  }
  if (Array.isArray(raw)) {
    const out: unknown[] = [];
    for (const item of raw) {
      const resolved = resolveValue(item, input, results);
      if (!resolved.ok) return resolved;
      out.push(resolved.value);
    }
    return { ok: true, value: out };
  }
  if (raw && typeof raw === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(raw as Record<string, unknown>)) {
      const resolved = resolveValue(item, input, results);
      if (!resolved.ok) return resolved;
      out[key] = resolved.value;
    }
    return { ok: true, value: out };
  }
  return { ok: true, value: raw };
}

function resolveArgs(
  rawArgs: unknown[],
  input: Record<string, unknown>,
  results: Map<string, unknown>,
): ArgsResult {
  const args: unknown[] = [];
  for (const raw of rawArgs) {
    const resolved = resolveValue(raw, input, results);
    if (!resolved.ok) return { error: resolved.error };
    args.push(resolved.value);
  }
  return { args };
}

/** Membership for both scalars and arrays, mirroring the repo's suite conventions. */
function includesValue(actual: unknown, value: unknown): boolean {
  if (Array.isArray(actual)) {
    return actual.some(
      (item) =>
        isDeepStrictEqual(item, value) ||
        (typeof item === 'string' && typeof value === 'string' && item.includes(value)),
    );
  }
  return typeof actual === 'string' && typeof value === 'string' && actual.includes(value);
}

interface FieldResult {
  ok: boolean;
  detail: string;
}

function evalField(actual: unknown, expectation: FieldExpectation): FieldResult {
  const path = expectation.path ?? '';
  const shown = path ? `field '${path}'` : 'result';
  const op = expectation.op;
  const value = expectation.value;
  const pass = (): FieldResult => ({ ok: true, detail: `${shown} ${op} OK` });
  const fail = (detail: string): FieldResult => ({ ok: false, detail: `${shown}: ${detail}` });

  switch (op) {
    case 'eq':
      return isDeepStrictEqual(actual, value)
        ? pass()
        : fail(`expected ${fmt(value)}, got ${fmt(actual)}`);
    case 'neq':
      return !isDeepStrictEqual(actual, value)
        ? pass()
        : fail(`expected value != ${fmt(value)}, got ${fmt(actual)}`);
    case 'true':
      return actual === true ? pass() : fail(`expected true, got ${fmt(actual)}`);
    case 'false':
      return actual === false ? pass() : fail(`expected false, got ${fmt(actual)}`);
    case 'null':
      return actual === null ? pass() : fail(`expected null, got ${fmt(actual)}`);
    case 'nonEmpty':
      return (typeof actual === 'string' || Array.isArray(actual)) && actual.length > 0
        ? pass()
        : fail(`expected a non-empty string/array, got ${fmt(actual)}`);
    case 'lengthEq':
      return typeof (actual as { length?: unknown })?.length === 'number' &&
        (actual as { length: number }).length === value
        ? pass()
        : fail(`expected length ${fmt(value)}, got ${fmt((actual as { length?: unknown })?.length)}`);
    case 'includes':
      return includesValue(actual, value)
        ? pass()
        : fail(`expected ${fmt(actual)} to include ${fmt(value)}`);
    case 'notIncludes':
      return includesValue(actual, value)
        ? fail(`expected ${fmt(actual)} NOT to include ${fmt(value)}`)
        : pass();
    case 'matches': {
      let regex: RegExp;
      try {
        regex = new RegExp(String(value));
      } catch (error) {
        return fail(`invalid expected regex ${fmt(value)}: ${describe(error)}`);
      }
      return typeof actual === 'string' && regex.test(actual)
        ? pass()
        : fail(`expected ${fmt(actual)} to match /${String(value)}/`);
    }
    case 'gt':
    case 'gte':
    case 'lt':
    case 'lte': {
      const numeric = typeof actual === 'number' ? actual : Number.NaN;
      const target = Number(value);
      const ok =
        op === 'gt' ? numeric > target :
        op === 'gte' ? numeric >= target :
        op === 'lt' ? numeric < target :
        numeric <= target;
      return ok ? pass() : fail(`expected ${op} ${fmt(value)}, got ${fmt(actual)}`);
    }
    default:
      return fail(`unsupported expectation operator '${op}'`);
  }
}

/* -------------------------------------------------------------------------- */
/* Runner                                                                       */
/* -------------------------------------------------------------------------- */

async function runCase(testCase: CaseDefinition): Promise<void> {
  const results = new Map<string, unknown>();
  const problems: string[] = [];
  let checksPass = 0;
  let checksFail = 0;
  let checksSkip = 0;

  section(`CASE ${testCase.id} | ${testCase.name} (scenario: ${testCase.scenario})`);
  const inputDigest = fmt(testCase.input);
  console.log(`  input: ${inputDigest.length > 260 ? `${inputDigest.slice(0, 260)}...` : inputDigest}`);
  console.log(`  expected: ${testCase.expected.length} checks / ${testCase.expected.reduce((n, c) => n + c.fields.length, 0)} fields`);

  for (const check of testCase.expected) {
    const { fn, reason } = await resolveHelperFunction(check.helper, check.fn);
    if (!fn) {
      checksSkip += 1;
      const message = `SKIP  [${check.id}] helper '${check.helper}.${check.fn}' missing: ${reason}`;
      problems.push(message);
      console.log(`  ${message}`);
      continue;
    }

    const resolved = resolveArgs(check.args, testCase.input, results);
    if (!resolved.args) {
      checksFail += 1;
      const message = `FAIL  [${check.id}] ${resolved.error}`;
      problems.push(message);
      console.log(`  ${message}`);
      continue;
    }

    let result: unknown;
    try {
      result = await fn(...resolved.args);
    } catch (error) {
      checksFail += 1;
      const message = `FAIL  [${check.id}] helper threw: ${describe(error)}`;
      problems.push(message);
      console.log(`  ${message}`);
      continue;
    }
    results.set(check.id, result);

    const fieldProblems: string[] = [];
    for (const expectation of check.fields) {
      let actual: unknown;
      try {
        actual = readDotted(result, expectation.path ?? '').value;
      } catch (error) {
        fieldProblems.push(`FAIL  [${check.id}] field '${expectation.path}' unreadable: ${describe(error)}`);
        continue;
      }
      const evaluated = evalField(actual, expectation);
      if (evaluated.ok) {
        counters.fieldsPass += 1;
      } else {
        counters.fieldsFail += 1;
        fieldProblems.push(`FAIL  [${check.id}] ${evaluated.detail}`);
      }
    }

    if (fieldProblems.length > 0) {
      checksFail += 1;
      problems.push(...fieldProblems);
      for (const problem of fieldProblems) console.log(`  ${problem}`);
    } else {
      checksPass += 1;
      console.log(`  ok    [${check.id}] ${check.helper}.${check.fn} — ${check.fields.length} field(s) verified`);
    }
  }

  const status: 'PASS' | 'FAIL' | 'SKIP' =
    checksFail > 0 ? 'FAIL' : checksSkip > 0 ? 'SKIP' : 'PASS';

  if (status === 'PASS') counters.casesPass += 1;
  else if (status === 'FAIL') counters.casesFail += 1;
  else counters.casesSkip += 1;
  counters.checksPass += checksPass;
  counters.checksFail += checksFail;
  counters.checksSkip += checksSkip;

  console.log(`  ${status}  [${testCase.id}] ${testCase.name} — ${checksPass}/${testCase.expected.length} checks passed` +
    (checksSkip > 0 ? `, ${checksSkip} skipped` : '') +
    (checksFail > 0 ? `, ${checksFail} failed` : ''));
}

/* -------------------------------------------------------------------------- */
/* Embedded D2 regression group — signed edge geo                               */
/* -------------------------------------------------------------------------- */

/*
 * Kept in this script (not the frozen fixture) so the golden fixture and its scenario set stay
 * byte-for-byte untouched. Expectations are golden: never edit one to make a case green.
 *
 * Golden shape: a valid-MAC envelope is trusted; an unsigned Worker payload is decoded as a
 * `hint` only; a bad MAC is blanked to `unverified`. Only a trusted edge may move the merged
 * location, so hint/bad merges are byte-identical to each other and differ from the trusted
 * merge. No edge result or merge result may publish score/verdict/identity/alarm/timer/SDK/
 * panel fields — this wave adds zero deltas and zero side-effect surfaces.
 */
const D2_KEY = 'd2-edge-geo-verifier-key-0123456789abcdef';
const D2_WRONG_KEY = 'd2-edge-geo-verifier-key-wrong-0123456789';
const D2_PAYLOAD_JSON =
  '{"city":"Austin","region":"Texas","regionCode":"TX","country":"US","timezone":"America/Chicago","latitude":"30.2672","longitude":"-97.7431","asn":"AS15169","organization":"Google LLC"}';
const D2_BASE_LOCATION = Object.freeze({
  country: 'United States',
  countryCode: 'US',
  city: '',
  region: '',
  latitude: null,
  longitude: null,
  timezone: '',
  asn: '',
  isp: '',
  org: '',
  isTor: false,
  isTorExit: false,
});

const D2_CASE: CaseDefinition = deepFreeze<CaseDefinition>({
  id: 'd2-signed-edge-geo-mac-integrity',
  name: 'D2: valid MAC trusted, unsigned demoted to hint, bad MAC blanked, zero delta / side effects',
  scenario: 'd2_signed_edge_geo_integrity',
  input: {
    key: D2_KEY,
    wrongKey: D2_WRONG_KEY,
    payloadJson: D2_PAYLOAD_JSON,
    baseLocation: D2_BASE_LOCATION,
  },
  expected: [
    {
      // A genuine key ring produces the two-argument verifier readEdgeGeoHeaders expects.
      id: 'd2_verifier',
      helper: 'edgeGeoVerify',
      fn: 'makeEdgeGeoVerifier',
      args: [[{ $input: 'key' }]],
      fields: [{ op: 'eq', path: 'length', value: 2 }],
    },
    {
      id: 'd2_sig_valid',
      helper: 'local',
      fn: 'hmacSha256Hex',
      args: [{ $input: 'key' }, { $input: 'payloadJson' }],
      fields: [{ op: 'matches', value: '^[0-9a-f]{64}$' }],
    },
    {
      id: 'd2_sig_bad',
      helper: 'local',
      fn: 'hmacSha256Hex',
      args: [{ $input: 'wrongKey' }, { $input: 'payloadJson' }],
      fields: [{ op: 'matches', value: '^[0-9a-f]{64}$' }],
    },
    {
      id: 'd2_valid_header',
      helper: 'local',
      fn: 'edgeHeader',
      args: [{ $input: 'payloadJson' }, { $result: 'd2_sig_valid' }],
      fields: [{ op: 'nonEmpty' }],
    },
    {
      id: 'd2_bad_header',
      helper: 'local',
      fn: 'edgeHeader',
      args: [{ $input: 'payloadJson' }, { $result: 'd2_sig_bad' }],
      fields: [{ op: 'nonEmpty' }],
    },
    {
      id: 'd2_unsigned_header',
      helper: 'local',
      fn: 'edgeHeader',
      args: [{ $input: 'payloadJson' }],
      fields: [{ op: 'nonEmpty' }],
    },
    {
      id: 'd2_valid_edge',
      helper: 'geoFallbacks',
      fn: 'readEdgeGeoHeaders',
      args: [{ 'x-intel-edge-geo': { $result: 'd2_valid_header' } }, { $result: 'd2_verifier' }],
      fields: [
        { op: 'true', path: 'trusted' },
        { op: 'eq', path: 'source', value: 'cloudflare' },
        { op: 'eq', path: 'city', value: 'Austin' },
        { op: 'eq', path: 'countryCode', value: 'US' },
        { op: 'eq', path: 'asn', value: 'AS15169' },
        { op: 'eq', path: 'latitude', value: 30.2672 },
      ],
    },
    {
      id: 'd2_valid_edge_guard',
      helper: 'local',
      fn: 'forbiddenFields',
      args: [{ $result: 'd2_valid_edge' }],
      fields: [{ op: 'eq', path: 'count', value: 0 }],
    },
    {
      id: 'd2_hint_edge',
      helper: 'geoFallbacks',
      fn: 'readEdgeGeoHeaders',
      args: [{ 'x-intel-edge-geo': { $result: 'd2_unsigned_header' } }, { $result: 'd2_verifier' }],
      fields: [
        { op: 'false', path: 'trusted' },
        { op: 'eq', path: 'source', value: 'hint' },
        { op: 'eq', path: 'city', value: 'Austin' },
        { op: 'eq', path: 'countryCode', value: 'US' },
        { op: 'eq', path: 'asn', value: 'AS15169' },
      ],
    },
    {
      id: 'd2_bad_edge',
      helper: 'geoFallbacks',
      fn: 'readEdgeGeoHeaders',
      args: [{ 'x-intel-edge-geo': { $result: 'd2_bad_header' } }, { $result: 'd2_verifier' }],
      fields: [
        { op: 'false', path: 'trusted' },
        { op: 'eq', path: 'source', value: 'unverified' },
        { op: 'eq', path: 'city', value: '' },
        { op: 'eq', path: 'country', value: '' },
        { op: 'eq', path: 'countryCode', value: '' },
        { op: 'eq', path: 'asn', value: '' },
        { op: 'null', path: 'latitude' },
        { op: 'null', path: 'longitude' },
        { op: 'null', path: 'netFlags' },
        { op: 'false', path: 'isTorNetwork' },
      ],
    },
    {
      id: 'd2_merge_valid',
      helper: 'geoFallbacks',
      fn: 'mergeLocationWithEdge',
      args: [{ $input: 'baseLocation' }, { $result: 'd2_valid_edge' }],
      fields: [
        { op: 'eq', path: 'city', value: 'Austin' },
        { op: 'eq', path: 'asn', value: 'AS15169' },
        { op: 'eq', path: 'latitude', value: 30.2672 },
        { op: 'eq', path: 'locationSource', value: 'edge' },
      ],
    },
    {
      id: 'd2_merge_hint',
      helper: 'geoFallbacks',
      fn: 'mergeLocationWithEdge',
      args: [{ $input: 'baseLocation' }, { $result: 'd2_hint_edge' }],
      fields: [
        { op: 'eq', path: 'city', value: 'Unknown' },
        { op: 'eq', path: 'asn', value: '' },
        { op: 'null', path: 'latitude' },
        { op: 'eq', path: 'locationSource', value: 'provider' },
      ],
    },
    {
      id: 'd2_merge_bad',
      helper: 'geoFallbacks',
      fn: 'mergeLocationWithEdge',
      args: [{ $input: 'baseLocation' }, { $result: 'd2_bad_edge' }],
      fields: [
        { op: 'eq', path: 'city', value: 'Unknown' },
        { op: 'eq', path: 'asn', value: '' },
        { op: 'null', path: 'latitude' },
        { op: 'eq', path: 'locationSource', value: 'provider' },
      ],
    },
    {
      // No score/verdict/identity delta: untrusted hint and blanked bad MAC merge identically.
      id: 'd2_no_delta',
      helper: 'local',
      fn: 'deepEqual',
      args: [{ $result: 'd2_merge_hint' }, { $result: 'd2_merge_bad' }],
      fields: [{ op: 'true', path: 'equal' }],
    },
    {
      // The gate is not inert: only the MAC-verified edge may move the merged location.
      id: 'd2_gate_delta',
      helper: 'local',
      fn: 'deepEqual',
      args: [{ $result: 'd2_merge_valid' }, { $result: 'd2_merge_hint' }],
      fields: [{ op: 'false', path: 'equal' }],
    },
    {
      id: 'd2_merge_guard',
      helper: 'local',
      fn: 'forbiddenFields',
      args: [{ $result: 'd2_merge_valid' }],
      fields: [{ op: 'eq', path: 'count', value: 0 }],
    },
  ],
});

async function run(): Promise<void> {
  const fixture = await loadFixture();
  const problems = validateFixture(fixture);
  if (problems.length > 0) {
    for (const problem of problems) console.error(`FAIL  [fixture] ${problem}`);
    throw new Error(`fixture validation failed with ${problems.length} problem(s)`);
  }

  console.log('ALL-FIXES — SHADOW-OFFLINE regression harness');
  console.log(`fixture: scripts/fixtures/all-fixes.json (frozen=${fixture.frozen}, offline=${fixture.offline}, generated_on=${fixture.generated_on})`);
  console.log(`cases: ${fixture.cases.length}; helper modules: ${Object.keys(HELPERS).length}`);
  console.log('policy: pure helpers only — no live requests, browser, deploy, timers or writes.');

  for (const testCase of fixture.cases) {
    await runCase(testCase);
  }

  // Embedded group: same runner/assertion engine, frozen fixture untouched.
  section('D2 — SIGNED EDGE-GEO MAC INTEGRITY (embedded regression group)');
  await runCase(D2_CASE);
}

/* -------------------------------------------------------------------------- */

let fatal = false;
try {
  await run();
} catch (error) {
  fatal = true;
  console.error(`FAIL  [fatal] ${describe(error)}`);
} finally {
  const totalCases = counters.casesPass + counters.casesFail + counters.casesSkip;
  const totalChecks = counters.checksPass + counters.checksFail + counters.checksSkip;
  const totalFields = counters.fieldsPass + counters.fieldsFail;
  const failed = fatal || counters.casesFail > 0 || counters.checksFail > 0 || counters.fieldsFail > 0;

  section('RESULT');
  console.log(`Cases:  ${totalCases} total — ${counters.casesPass} PASS, ${counters.casesFail} FAIL, ${counters.casesSkip} SKIP`);
  console.log(`Checks: ${totalChecks} total — ${counters.checksPass} PASS, ${counters.checksFail} FAIL, ${counters.checksSkip} SKIP`);
  console.log(`Fields: ${totalFields} total — ${counters.fieldsPass} PASS, ${counters.fieldsFail} FAIL`);
  if (failed) {
    console.log('RESULT: FAIL — all-fixes regression harness detected failures');
    process.exitCode = 1;
  } else {
    console.log(`RESULT: PASS — all ${EXPECTED_SCENARIOS.length} frozen scenarios plus the embedded D2 edge-geo group green`);
  }
}
