/**
 * T-07 — automation gating: CDP / DevTools is NOT a bot verdict.
 *
 * Primary sources:
 *  - Fingerprint Pro exposes `developer_tools` as a separate signal from `bot`
 *    (not_detected | good | bad).
 *  - FingerprintJS BotD has no CDP / Runtime.enable probe at all.
 *  - incolumitas.com (2026-11-10) measured Runtime.enable false positives on paying
 *    customers (C2: 1/88, C3: 26/51) and ships every CDP signal at weight 0:
 *    "An attached client is not a bot."
 *
 * The gate therefore records CDP evidence in `developerToolsReasons` and keeps the
 * verdict `human` unless an independent automation artifact is present.
 */

import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { gateAutomationEvidence, classifyReasonId } from '../src/lib/verdict';
import {
  classifyReasonId as classifyAgentReasonId,
  composeBotVerdict,
} from '../src/server/agents/botVerifier';
import { readEdgeGeoHeaders } from '../src/lib/geoFallbacks';
import { makeEdgeGeoVerifier } from '../src/lib/edgeGeoVerify';
import { buildGradedRiskLedger } from '../src/lib/riskLedger';
import { buildRiskLedger } from '../src/lib/telemetryContract';
import { buildExtraEvidenceLines } from '../src/lib/riskEvidenceExtra';

function section(title: string): void {
  console.log(`\n=== ${title} ===`);
}

/* -------------------------------------------------------------------------- */
/* Part A — CDP Runtime.enable / Network.enable is developer-tools evidence   */
/* -------------------------------------------------------------------------- */

section('T-07A CDP evidence never flips the verdict on its own');

const cdpEvidence = gateAutomationEvidence(['cdp.runtime.enable', 'cdp.network.order']);
assert.equal(cdpEvidence.verdict, 'human', 'CDP probes alone must stay human');
assert.equal(cdpEvidence.hardReasons.length, 0, 'CDP must not be hard automation evidence');
assert.ok(
  cdpEvidence.developerToolsReasons.includes('cdp.runtime.enable'),
  'Runtime.enable is developer-tools evidence'
);
assert.ok(
  cdpEvidence.developerToolsReasons.includes('cdp.network.order'),
  'Network.enable is developer-tools evidence'
);
assert.equal(classifyReasonId('cdp.console.debug'), 'developer_tools');
console.log('PASS  CDP → developer_tools, verdict human');

/* -------------------------------------------------------------------------- */
/* Part B — real automation still wins                                        */
/* -------------------------------------------------------------------------- */

section('T-07B independent automation artifacts still produce automated');

const webdriverEvidence = gateAutomationEvidence(['navigator.webdriver', 'cdp.runtime.enable']);
assert.equal(webdriverEvidence.verdict, 'automated', 'navigator.webdriver is deterministic');
assert.ok(webdriverEvidence.hardReasons.includes('navigator.webdriver'));
assert.ok(webdriverEvidence.developerToolsReasons.includes('cdp.runtime.enable'));
console.log('PASS  WebDriver + CDP → automated with developer_tools recorded');

const uaEvidence = gateAutomationEvidence(['ua.automation-signature']);
assert.equal(uaEvidence.verdict, 'automated', 'Automation UA is deterministic');
assert.equal(classifyReasonId('ua.headless-chrome'), 'hard');
console.log('PASS  automation user-agent → automated');

const overrideEvidence = gateAutomationEvidence(['cdp.ua_override.empty_brands', 'cdp.runtime.enable']);
assert.equal(overrideEvidence.verdict, 'automated', 'UA override via CDP is proof of automation');
assert.ok(overrideEvidence.hardReasons.includes('cdp.ua_override.empty_brands'));
console.log('PASS  CDP UA override → automated');

/* -------------------------------------------------------------------------- */
/* Part C — weak environment quirks stay human                                */
/* -------------------------------------------------------------------------- */

section('T-07C weak environment quirks stay human');

const softOnly = gateAutomationEvidence(['headless.swiftshader.caveat', 'playwright.mcp.pressure']);
assert.equal(softOnly.verdict, 'human', 'soft quirks alone must never label a person automated');
console.log('PASS  weak quirks alone stay human');

const electronLike = gateAutomationEvidence(['bot.software-gpu', 'bot.empty-languages']);
assert.equal(electronLike.verdict, 'human', 'software GPU + languages is not automation');
console.log('PASS  Electron-style environment quirks stay human');

/* -------------------------------------------------------------------------- */
/* Part D — C1 dedicated-Worker variant stays weight 0                        */
/* -------------------------------------------------------------------------- */

section('T-07D cdp.runtime.enable.worker is developer_tools, corroborating only');

assert.equal(classifyReasonId('cdp.runtime.enable.worker'), 'developer_tools');
const workerEvidence = gateAutomationEvidence(['cdp.runtime.enable.worker']);
assert.equal(workerEvidence.verdict, 'human', 'a worker-scope bridge alone must stay human');
assert.ok(
  workerEvidence.developerToolsReasons.includes('cdp.runtime.enable.worker'),
  'the worker variant is recorded as developer-tools evidence'
);
// Corroborating only: paired with the window-scope bridge it is still weight 0.
const workerPaired = gateAutomationEvidence([
  'cdp.runtime.enable.worker',
  'cdp.runtime.enable',
]);
assert.equal(workerPaired.verdict, 'human', 'two weight-0 bridges still never escalate');
console.log('PASS  worker C1 variant → developer_tools, verdict human');

/* -------------------------------------------------------------------------- */
/* Part E — Notification contract mismatch is medium                          */
/* -------------------------------------------------------------------------- */

section('T-07E headless.notification-contract is medium (needs a companion)');

assert.equal(classifyReasonId('headless.notification-contract'), 'medium');
const loneContract = gateAutomationEvidence(['headless.notification-contract']);
assert.equal(loneContract.verdict, 'uncertain', 'a lone medium reason is uncertain, not automated');
const corroboratedContract = gateAutomationEvidence([
  'headless.notification-contract',
  'launch.no-speech-voices',
]);
assert.equal(
  corroboratedContract.verdict,
  'automated',
  'one medium plus weak corroboration automates'
);
console.log('PASS  headless.notification-contract → medium');

/* -------------------------------------------------------------------------- */
/* Part F — SwiftShader desktop conjunction is hard, exact entry wins         */
/* -------------------------------------------------------------------------- */

section('T-07F headless.swiftshader.caveat.desktop is hard');

assert.equal(classifyReasonId('headless.swiftshader.caveat.desktop'), 'hard');
assert.equal(
  classifyReasonId('headless.swiftshader.caveat'),
  'weak',
  'the plain caveat stays weak — exact entries are checked first'
);
const desktopConjunction = gateAutomationEvidence(['headless.swiftshader.caveat.desktop']);
assert.equal(desktopConjunction.verdict, 'automated', 'the desktop conjunction escalates alone');
assert.ok(desktopConjunction.hardReasons.includes('headless.swiftshader.caveat.desktop'));
console.log('PASS  SwiftShader desktop conjunction → hard; plain caveat stays weak');

/* -------------------------------------------------------------------------- */
/* Part G — the cyclic-native tamper id never bot-flags                       */
/* -------------------------------------------------------------------------- */

section('T-07G tamper.cyclic-native-absent stays on the tampering axis');

assert.equal(
  classifyReasonId('tamper.cyclic-native-absent'),
  'weak',
  'no weight-table entry: the id is owned by the tampering axis, not the bot gate'
);
const tamperOnly = gateAutomationEvidence(['tamper.cyclic-native-absent']);
assert.equal(tamperOnly.verdict, 'human', 'the tamper id must never flip the bot gate');
console.log('PASS  tamper.cyclic-native-absent → weak in the bot gate (tampering axis owns it)');

/* -------------------------------------------------------------------------- */
/* Part H — botVerifier weight tables stay in sync with verdict.ts            */
/* -------------------------------------------------------------------------- */

section('T-07H botVerifier and verdict classify the new ids identically');

// botVerifier mirrors the verdict tables by contract (its header REQUIRES the sync);
// every new reason id must classify identically in both implementations.
const syncedIds = [
  'cdp.runtime.enable.worker',
  'headless.notification-contract',
  'headless.swiftshader.caveat.desktop',
  'tamper.cyclic-native-absent',
];
for (const id of syncedIds) {
  assert.equal(
    classifyAgentReasonId(id),
    classifyReasonId(id),
    `botVerifier and verdict must classify ${id} identically`
  );
}
console.log('PASS  botVerifier/verdict table parity for all new ids');

/* -------------------------------------------------------------------------- */
/* Part I — 4-tier trust hierarchy: crypto_wba_signed is the top rung          */
/* -------------------------------------------------------------------------- */

section('T-07I crypto_wba_signed → good bot with zero automation/escalation ids');

// Tier order: crypto_wba_signed > official_ip_feed > cf_edge_verified > declared_ua_claim.
// The top rung is a VALID RFC 9421 signature with a signed identity and an assistant/agent
// category. It must win even when every lower tier is mounted adversarially: a verified
// directory, a claimed crawler UA, hard automation probe ids, a confirmed stealth protocol
// violation and active CDP inspection.
const signedWbaAgent = composeBotVerdict({
  webBotAuth: {
    outcome: 'VALID',
    result: 'valid',
    verified: true,
    identity: 'signed',
    reason: 'signed-agent',
    verification_method: 'rfc9421',
    category: 'ai_assistant',
    bot_id: 'radar-signed-assistant',
  },
  directory: { detected: true, status: 'verified', category: 'ai_crawler', bot_id: 'claimed-crawler' },
  ipInKnownBotCidr: false,
  uaLooksLikeBot: true,
  userAgent: 'GPTBot/1.0',
  clientProbe: {
    verdict: 'agent',
    reasons: ['navigator.webdriver', 'cdp.ua_override.empty_brands', 'cdp.runtime.enable'],
  },
  stealth: {
    detected: true,
    ids: ['documentInterception'],
    hard: ['documentInterception'],
    confirmed: ['documentInterception'],
  },
  activeCdpInspection: true,
});
assert.equal(signedWbaAgent.verdict, 'good', 'a VALID WBA signature outranks every lower tier');
assert.equal(signedWbaAgent.reason, 'signed-agent');
assert.equal(signedWbaAgent.bot, 'good');
assert.equal(signedWbaAgent.identity, 'signed');
assert.equal(signedWbaAgent.verified, true);
assert.equal(signedWbaAgent.severity, 'none');
assert.deepEqual(
  signedWbaAgent.reason_ids,
  ['signed-agent'],
  'zero automation/escalation reason ids escape the signed-good rung'
);
for (const id of signedWbaAgent.reason_ids) {
  assert.notEqual(classifyReasonId(id), 'hard', `${id} must not escape as hard evidence`);
  assert.notEqual(classifyReasonId(id), 'medium', `${id} must not escape as medium evidence`);
}
const signedEscapeGate = gateAutomationEvidence(signedWbaAgent.reason_ids);
assert.equal(signedEscapeGate.hardReasons.length, 0);
assert.equal(signedEscapeGate.mediumReasons.length, 0);
assert.notEqual(signedEscapeGate.verdict, 'automated', 'publishing only [signed-agent] keeps the gate clean');
console.log('PASS  crypto_wba_signed → good bot, zero automation/escalation ids');

/* -------------------------------------------------------------------------- */
/* Part J — a forged WBA signature is never rescued by the lower tiers         */
/* -------------------------------------------------------------------------- */

section('T-07J INVALID WBA signature → spoofed_bot, not verified by lower tiers');

// An authenticated signature mismatch is an explicit INVALID result — categorically different
// from a NEUTRAL (absent / unverifiable) signature, which is the only case allowed to fall
// through to the IP / UA inconclusive rungs.
const forgedSignature = {
  outcome: 'INVALID',
  result: 'invalid',
  status: 'invalid',
  verified: false,
  identity: 'unknown',
  invalidReason: 'signature_mismatch',
  bot_id: 'GPTBot',
  operator: 'OpenAI',
};

// cf_edge_verified: a canonical edge bot category plus a declared crawler UA are both below
// a cryptographic proof. They cannot turn an INVALID signature into a verified identity.
const forgedWithEdgeCategory = composeBotVerdict({
  webBotAuth: forgedSignature,
  category: 'AI Crawler',
  uaLooksLikeBot: true,
  userAgent: 'GPTBot/1.0',
  ipInKnownBotCidr: false,
  clientProbe: { verdict: 'agent', reasons: ['navigator.webdriver'] },
});
assert.equal(forgedWithEdgeCategory.verdict, 'bad', 'a forged signature is not rescued by cf_edge_verified');
assert.equal(forgedWithEdgeCategory.reason, 'spoofed-impersonation');
assert.equal(forgedWithEdgeCategory.bot, 'bad');
assert.equal(forgedWithEdgeCategory.identity, 'spoofed');
assert.equal(forgedWithEdgeCategory.verified, false);
assert.equal(forgedWithEdgeCategory.severity, 'high');
assert.ok(forgedWithEdgeCategory.reason_ids.includes('spoofed-impersonation'));
console.log('PASS  forged WBA + cf_edge_verified category → spoofed_bot');

// official_ip_feed: even an exact published operator CIDR cannot override an INVALID signature.
// This pins the documented precedence: the explicit INVALID rung must precede the IP-feed rung,
// so a forged signature resolves to spoofed_bot instead of falling through to
// `known-operator-network` / `automated-runtime`.
const forgedWithOfficialIp = composeBotVerdict({
  webBotAuth: forgedSignature,
  category: 'AI Crawler',
  uaLooksLikeBot: true,
  userAgent: 'GPTBot/1.0',
  ipInKnownBotCidr: true,
  clientProbe: { verdict: 'agent', reasons: ['navigator.webdriver'] },
});
assert.equal(forgedWithOfficialIp.verdict, 'bad', 'a forged signature is not rescued by official_ip_feed');
assert.equal(forgedWithOfficialIp.reason, 'spoofed-impersonation');
assert.equal(forgedWithOfficialIp.bot, 'bad');
assert.equal(forgedWithOfficialIp.identity, 'spoofed');
assert.ok(forgedWithOfficialIp.reason_ids.includes('spoofed-impersonation'));
console.log('PASS  forged WBA + official_ip_feed → spoofed_bot');

/* -------------------------------------------------------------------------- */
/* Part K — cf_edge_verified surface + canonical category mapping            */
/* -------------------------------------------------------------------------- */

section('T-07K cf_edge_verified is MAC-gated; edge labels map to canonical categories');

const EDGE_GEO_SECRET = 't07-wba-radar-edge-secret';
const verifyEdgeGeo = makeEdgeGeoVerifier([EDGE_GEO_SECRET]);
const signEdgeGeo = (payload: Record<string, unknown>): string =>
  createHmac('sha256', EDGE_GEO_SECRET).update(JSON.stringify(payload)).digest('hex');
const encodeEdgeGeo = (payload: Record<string, unknown>, sig?: string): string =>
  encodeURIComponent(JSON.stringify(sig === undefined ? payload : { ...payload, sig }));
const EDGE_PAYLOAD: Record<string, unknown> = {
  v: 1,
  country: 'US',
  verifiedBotCategory: 'AI Search',
};

const macVerifiedEdge = readEdgeGeoHeaders(
  { 'x-intel-edge-geo': encodeEdgeGeo(EDGE_PAYLOAD, signEdgeGeo(EDGE_PAYLOAD)) },
  verifyEdgeGeo
);
assert.equal(macVerifiedEdge.trusted, true);
assert.equal(macVerifiedEdge.source, 'cloudflare');
assert.equal(
  macVerifiedEdge.verifiedBotCategory,
  'AI Search',
  'only a MAC-accepted edge envelope may claim a bot category'
);
const unsignedEdge = readEdgeGeoHeaders({ 'x-intel-edge-geo': encodeEdgeGeo(EDGE_PAYLOAD) });
assert.equal(unsignedEdge.trusted, false);
assert.equal(unsignedEdge.source, 'hint');
assert.equal(unsignedEdge.verifiedBotCategory, '', 'an unsigned hint cannot inject cf_edge_verified');
const forgedMacEdge = readEdgeGeoHeaders(
  { 'x-intel-edge-geo': encodeEdgeGeo(EDGE_PAYLOAD, '0'.repeat(64)) },
  verifyEdgeGeo
);
assert.equal(forgedMacEdge.trusted, false);
assert.equal(forgedMacEdge.source, 'unverified');
assert.equal(forgedMacEdge.verifiedBotCategory, '', 'a forged MAC fails closed');
console.log('PASS  cf_edge_verified category surfaced only by a MAC-accepted envelope');

// Cloudflare's human-readable labels normalize into the canonical AgentCategory vocabulary
// exactly like their snake_case spellings: AI Crawler → ai_crawler, AI Search → ai_search,
// AI Assistant → ai_assistant. A signed (non-crypto-proof) directory rung makes the category
// the deciding input, so a missed mapping would change the verdict.
const EDGE_CATEGORY_PAIRS: ReadonlyArray<readonly [string, string]> = [
  ['AI Crawler', 'ai_crawler'],
  ['AI Search', 'ai_search'],
  ['AI Assistant', 'ai_assistant'],
];
for (const [edgeLabel, canonical] of EDGE_CATEGORY_PAIRS) {
  const baseWba = {
    outcome: 'VALID',
    result: 'valid',
    verified: true,
    identity: 'verified',
    reason: 'verified-agent',
  };
  const withEdgeLabel = composeBotVerdict({
    webBotAuth: { ...baseWba, category: edgeLabel },
    directory: { detected: true, signed: true },
  });
  const withCanonical = composeBotVerdict({
    webBotAuth: { ...baseWba, category: canonical },
    directory: { detected: true, signed: true },
  });
  assert.equal(withEdgeLabel.verdict, withCanonical.verdict, `${edgeLabel} must map like ${canonical}`);
  assert.equal(withEdgeLabel.reason, withCanonical.reason, `${edgeLabel} must map like ${canonical}`);
  assert.equal(
    withCanonical.reason,
    canonical === 'ai_assistant' ? 'signed-agent' : 'verified-agent',
    `${canonical} must resolve through the canonical category tables`
  );
}
console.log('PASS  cf_edge_verified AI Crawler/AI Search/AI Assistant → canonical categories');

/* -------------------------------------------------------------------------- */
/* Part L — ledger invariant preserved across the trust tiers                 */
/* -------------------------------------------------------------------------- */

section('T-07L ledger invariant: applied points still sum to score_0_100');

const spoofedContextLedger = buildGradedRiskLedger({
  automation: { tierB: true },
  tampering: { tierB: true },
  network: { vpnOrRelay: true },
});
const appliedPoints = spoofedContextLedger.evidence_ledger.reduce((sum, line) => sum + line.points, 0);
assert.equal(
  appliedPoints,
  spoofedContextLedger.score_0_100,
  'sum of applied evidence points is the canonical composite'
);
assert.equal(spoofedContextLedger.raw_score, spoofedContextLedger.score_0_100, 'no family cap bites here');
console.log('PASS  applied evidence points sum to score_0_100');

// The signed-good rung zeroes the automation family, and informational spoofed_bot / active_cdp
// lines are points:0 — appending them must leave the composite, tier and ledger invariant intact.
const signedGoodLedger = buildGradedRiskLedger({
  automation: { tierA: true, rfc9421SignedAgent: true },
  network: { vpnOrRelay: true },
});
const extraLines = buildExtraEvidenceLines({ spoofedBot: true, activeCdp: true });
assert.ok(extraLines.length === 2 && extraLines.every((line) => line.points === 0));
const mergedLedger = buildRiskLedger([...signedGoodLedger.evidence_ledger, ...extraLines]);
assert.equal(mergedLedger.score_0_100, signedGoodLedger.score_0_100, 'spoofed_bot extras are not scored');
assert.equal(mergedLedger.tier, signedGoodLedger.tier);
assert.equal(mergedLedger.evidence_ledger.reduce((sum, line) => sum + line.points, 0), mergedLedger.score_0_100);
assert.ok(
  !mergedLedger.evidence_ledger.some((line) => line.family === 'automation' && line.points > 0),
  'a signed agent never bills the automation family'
);
console.log('PASS  spoofed_bot extras preserve score_0_100 and the signed-agent exemption');

console.log('\nT-07: 19 passed, 0 failed');
