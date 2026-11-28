import type {
  BrowserDeviceInfo,
  HardwareSignals,
  IspNetworkClassification,
  NetworkType,
  SecuritySignals,
  RiskLevel,
  PersistenceMode,
  IntelVisitorResponse,
  SecurityEnvelope,
  SignedHistoryBackup,
} from '../types/visitor';
import { detectBrowserTampering } from './tamperingDetector';
import {
  CORROBORATED_CDP_REASON_ID,
  CORROBORATED_CHROMIUM_CDP_REASON_ID,
  deriveBotVerdict,
} from './verdict';
import type { GpuObservation, GrantedGeolocation } from './telemetryContract';
import { resolveGpuObservation } from './specInvariants';
import { timezoneMismatchContext } from './timezone';
import {
  IDB_NORMAL_RATIO_MIN,
  IDB_PRIVATE_RATIO_MAX,
  STRONG_RAM_RATIO_MAX,
  resolveIdbDurabilityTruth,
  shouldApplyMarkerVeto,
} from './idbDurabilityTruth';
import { probeEngineLength, resolveHardwareTruth } from './hardwareTruth';
import { detectBotD19Signals } from './aiBotDirectory';
import { resolvePrivacySignatures, type PrivacySignalsInput } from './privacySignatures';
import { classifyAudioStability, audioAnchorValue } from './audioTruth';
import { resolveGpuTruthState } from './gpuTruth';
import { resolveProximity, proximityBodyField } from './geoProximityBridge';
import { classifyPrivacyNoise } from './privacyNoise';
import { resolveMediaPreferences } from './mediaPreferences';
import {
  evaluateStealthSignals,
  type StealthObservation,
  type StealthSignalId,
} from './stealthSignals';
import {
  collectAllSignals,
  computeBrowserFingerprint,
  computeHardwareFingerprint,
  hashStrings,
  type CollectedSignals,
} from '../client/signals';
/**
 * Namespace form of the SAME module — used only by the FP_SHARED_PROBES bridge below.
 * A namespace lookup lets the shared implementations be adopted (or upgraded in the
 * signals/loader module) without forcing a hard named-import dependency here, so the
 * default-off path keeps compiling and behaving byte-for-byte as before.
 */
import * as sharedSignalModule from '../client/signals';
import * as sharedLoaderModule from '../client/signals/loader';
import type { BrowserCanvasHints } from '../client/signals/types';
// Aggregate kinematics (zero-PII motion attestation): shape features come from the
// SAME kinematics tracker module that emits behavior.* reason ids — never a
// parallel capture system. Only scalar reductions are imported; no raw sample
// type is consumed here.
import {
  getKinematicsShapeFeatures,
  type KinematicsAggregate,
} from '../client/signals/automation';
import { loadStoredIdentity, persistIdentity, getSessionId } from '../client/storage/identityStore';
import { normalizeIdentity } from '../shared/normalization/uaNormalizer';
import {
  createIsolatedFontMeasurer,
  FONT_MEASURE_TEST_STRING,
} from '../client/signals/fontPreferences';
import {
  classifyGenuineDevice,
  detectInAppBrowser,
  extractAndroidModelFromUA,
  getPcLock,
  releaseNonPcLock,
  savePcLock,
  type DeviceGateResult,
} from './deviceDetect';
import { buildTimingShadow } from './collectorTimingShadow';
import { buildFjsV5ParitySnapshot } from './fjsV5Parity';

const STORAGE_KEYS = {
  VISITOR_ID: 'intel_fp_vid',
  VISITOR_TOKEN: 'intel_fp_token',
  SESSION_ID: 'intel_fp_sid',
  HARDWARE_ID: 'intel_fp_hwid',
  HISTORY_BACKUP: 'intel_fp_history_backup',
};

const CURRENT_PAGE_LOAD_ID: string =
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : 'pl_' + Math.random().toString(36).slice(2) + '_' + Date.now().toString(36);

/**
 * Corroborated-CDP dwell. A bare CDP bridge is weight-0 developer-tools evidence: a real
 * person with DevTools open, an Electron shell or an IDE webview all expose one. We give a
 * genuine user a short, bounded window to produce trusted input before a bridge with NO
 * such input is escalated to a stealth-automation bot verdict. The wait is bounded and
 * only runs in the async identify path — it never blocks rendering or adds UI.
 */
const CDP_CORROBORATION_DWELL_MS = 2500;
const PAGE_SESSION_STARTED_AT: number = Date.now();

interface NavigatorUABrand {
  brand: string;
  version: string;
}

interface NavigatorUAData {
  brands?: NavigatorUABrand[];
  mobile?: boolean;
  platform?: string;
  getHighEntropyValues?: (hints: string[]) => Promise<{
    fullVersionList?: NavigatorUABrand[];
    platform?: string;
    platformVersion?: string;
    architecture?: string;
    bitness?: string;
    mobile?: boolean;
    model?: string;
    formFactors?: string[];
  }>;
}

export interface ClientGeoHint {
  ip: string;
  city: string;
  region: string;
  country: string;
  countryCode: string;
  latitude: number | null;
  longitude: number | null;
  isp: string;
  org: string;
  asn: string;
  timezone: string;
  isVpnOrHosting: boolean;
}

/* -------------------------------------------------------------------------- */
/* Client runtime / host-app detection                                         */
/* -------------------------------------------------------------------------- */

export type ClientRuntime = 'browser' | 'electron' | 'ide_webview' | 'headless_shell';
export type ClientType = 'web_browser' | 'desktop_app' | 'ide_webview' | 'headless_shell';

/** The three additive runtime fields emitted on the identify payload. */
export interface ClientRuntimeSignals {
  /** Coarse host runtime. Electron is its own value — never reported as "Chromium". */
  runtime: ClientRuntime;
  /** Human-readable host app (IDE name, Electron build, headless shell, or Browser). */
  host_app: string;
  /** Consumer-facing client category, derived from the runtime, not the engine. */
  client_type: ClientType;
}

interface RuntimeFacts extends ClientRuntimeSignals {
  electron: boolean;
  electronVersion: string;
  nodeVersion: string;
  ideWebview: boolean;
  headlessShell: boolean;
}

/** UA tokens for known host applications. IDE tokens are also used for the webview verdict. */
const HOST_APP_UA_TOKENS: Array<[RegExp, string]> = [
  [/\bCursor\/\d/i, 'Cursor'],
  [/\bOpenCode\/\d/i, 'OpenCode'],
  [/\bWindsurf\/\d/i, 'Windsurf'],
  [/VSCodium\/\d/i, 'VSCodium'],
  [/(?:^|[\s(])(?:Code|vscode-webview)\/\d/i, 'Visual Studio Code'],
  [/\bSlack\/\d/i, 'Slack'],
  [/\bDiscord\/\d/i, 'Discord'],
  [/\bTeams\/\d/i, 'Microsoft Teams'],
  [/\bWhatsApp\/\d/i, 'WhatsApp'],
  [/\bSpotify\/\d/i, 'Spotify'],
  [/\bNotion\/\d/i, 'Notion'],
  [/\bPostmanRuntime\/\d/i, 'Postman'],
];

const IDE_HOST_LABELS: ReadonlySet<string> = new Set([
  'Cursor',
  'OpenCode',
  'Windsurf',
  'VSCodium',
  'Visual Studio Code',
]);

/**
 * Reads the host runtime from independent immutable facts: the `Electron/<version>` UA token,
 * `window.process.versions.electron` / `.node`, `acquireVsCodeApi`, the page protocol and known
 * host-app tokens. No single getter is trusted, and every scope read is guarded. An Electron
 * token is NEVER treated as the embedded Chromium engine version.
 */
function detectRuntimeFacts(uaOverride?: string): RuntimeFacts {
  let ua = '';
  if (typeof uaOverride === 'string') {
    ua = uaOverride;
  } else {
    try {
      ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
    } catch {
      ua = '';
    }
  }

  let electronVersion = '';
  let nodeVersion = '';
  let hasVsCodeApi = false;
  let protocol = '';
  try {
    const scope = window as unknown as {
      process?: { versions?: { electron?: string; node?: string } };
      acquireVsCodeApi?: unknown;
    };
    electronVersion = String(scope.process?.versions?.electron || '');
    nodeVersion = String(scope.process?.versions?.node || '');
    hasVsCodeApi = typeof scope.acquireVsCodeApi === 'function';
  } catch {
    // A hostile scope is not evidence.
  }
  try {
    protocol = typeof location !== 'undefined' ? location.protocol : '';
  } catch {
    protocol = '';
  }

  const uaElectronVersion = ua.match(/Electron\/([\d.]+)/i)?.[1] || '';
  electronVersion = uaElectronVersion || electronVersion;
  const electron = Boolean(uaElectronVersion || electronVersion);

  const matchedHost = HOST_APP_UA_TOKENS.find(([pattern]) => pattern.test(ua));
  const hostLabel = matchedHost ? matchedHost[1] : '';
  const ideWebview =
    hasVsCodeApi ||
    /^(vscode-webview|code-oss)/i.test(protocol) ||
    IDE_HOST_LABELS.has(hostLabel);
  const headlessShell = /HeadlessChrome|PhantomJS|SlimerJS/i.test(ua);

  let hostApp = hostLabel;
  if (!hostApp && electron) hostApp = electronVersion ? `Electron ${electronVersion}` : 'Electron';
  if (!hostApp && headlessShell) hostApp = 'Headless Chrome';
  if (!hostApp && nodeVersion) hostApp = `Node.js ${nodeVersion}`;
  if (!hostApp) hostApp = 'Browser';

  let runtime: ClientRuntime = 'browser';
  let clientType: ClientType = 'web_browser';
  if (ideWebview) {
    runtime = 'ide_webview';
    clientType = 'ide_webview';
  } else if (electron) {
    runtime = 'electron';
    clientType = 'desktop_app';
  } else if (headlessShell) {
    runtime = 'headless_shell';
    clientType = 'headless_shell';
  }

  return {
    runtime,
    host_app: hostApp,
    client_type: clientType,
    electron,
    electronVersion,
    nodeVersion,
    ideWebview,
    headlessShell,
  };
}

/** Public accessor used to attach `runtime` / `host_app` / `client_type` to the payload. */
export function detectClientRuntime(ua?: string): ClientRuntimeSignals {
  const facts = detectRuntimeFacts(ua);
  return { runtime: facts.runtime, host_app: facts.host_app, client_type: facts.client_type };
}

const IANA_TIMEZONE_ALIASES: Record<string, string> = {
  'asia/calcutta': 'asia/kolkata',
  'asia/saigon': 'asia/ho_chi_minh',
  'asia/katmandu': 'asia/kathmandu',
  'asia/rangoon': 'asia/yangon',
  'europe/kiev': 'europe/kyiv',
  'europe/uzhgorod': 'europe/kyiv',
  'europe/zaporozhye': 'europe/kyiv',
  'us/eastern': 'america/new_york',
  'us/central': 'america/chicago',
  'us/mountain': 'america/denver',
  'us/pacific': 'america/los_angeles',
  'etc/utc': 'utc',
  'etc/gmt': 'utc',
  'gmt': 'utc',
};

/**
 * @deprecated Local alias folding retained for backwards compatibility only. Mismatch decisions
 * MUST go through `isCanonicalTimezoneMismatch` / the shared `./timezone` resolver instead.
 */
export function normalizeTimezoneId(tz: string | null | undefined): string {
  if (!tz || typeof tz !== 'string') return '';
  const cleaned = tz.trim().toLowerCase();
  if (!cleaned || cleaned === 'unknown' || cleaned === 'unavailable') return '';
  return IANA_TIMEZONE_ALIASES[cleaned] || cleaned;
}

/**
 * @deprecated Local equivalence retained for backwards compatibility only. It accepts a shared
 * UTC offset as a match; use the canonical `./timezone` resolver for any mismatch decision.
 */
export function areTimezonesEquivalent(tzA: string | null | undefined, tzB: string | null | undefined): boolean {
  const normA = normalizeTimezoneId(tzA);
  const normB = normalizeTimezoneId(tzB);
  if (!normA || !normB) return true;
  if (normA === normB) return true;

  // Also check if both timezones currently share the exact same UTC offset and region continent
  try {
    const now = new Date();
    const fmtA = new Intl.DateTimeFormat('en-US', { timeZone: tzA!, timeZoneName: 'shortOffset' }).format(now);
    const fmtB = new Intl.DateTimeFormat('en-US', { timeZone: tzB!, timeZoneName: 'shortOffset' }).format(now);
    const regionA = normA.split('/')[0];
    const regionB = normB.split('/')[0];
    if (fmtA === fmtB && regionA === regionB) {
      return true;
    }
  } catch {
    // Ignore Intl errors on non-standard timezone strings
  }
  return false;
}

/**
 * Canonical timezone-mismatch decision — the ONLY place a mismatch is derived.
 *
 * Delegates to the shared `./timezone` resolver so the browser, the server and the risk ledger
 * compare the SAME canonical IANA identity. Legacy aliases are folded, a shared UTC offset is
 * NOT treated as equality (Singapore != Hong Kong), and an unresolved side is absence of
 * evidence rather than a mismatch. No raw `!==` comparison is used here, and the raw browser
 * timezone itself is still emitted verbatim as telemetry.
 */
export function isCanonicalTimezoneMismatch(
  browserTimezone: string | null | undefined,
  ipTimezone: string | null | undefined
): boolean {
  return timezoneMismatchContext(browserTimezone, ipTimezone).mismatch;
}

const DATACENTER_NETWORK_PATTERN =
  /google|gcp|as15169|as396982|cloudflare|amazon|aws|digitalocean|hetzner|m247|linode|akamai|ovh|microsoft corporation|azure|oracle|choopa|vultr|datacamp|leaseweb|packethub|tzulo|cogent|equinix|fastly|scaleway|upcloud|contabo|kamatera|nordvpn|expressvpn|mullvad|proton ag|surfshark|private internet access|cyberghost|ivpn|tor exit|hosting|datacenter|cloud|vps|dedibox/i;

export function isMaskedOrUnavailableGpu(
  gpuVendor: string | null | undefined,
  gpuRenderer: string | null | undefined
): boolean {
  const vendor = (gpuVendor || '').trim();
  const renderer = (gpuRenderer || '').trim();
  if (
    !vendor ||
    !renderer ||
    vendor === 'Unavailable' ||
    renderer === 'Unavailable' ||
    /^Standard (GPU|WebGL|Hardware)/i.test(vendor) ||
    /^Standard (GPU|WebGL|Hardware)/i.test(renderer) ||
    /SwiftShader|llvmpipe|Mesa OffScreen|Software Rasterizer/i.test(renderer)
  ) {
    return true;
  }
  if (/^(WebKit|Mozilla)$/i.test(vendor) && /^(WebKit WebGL|Mozilla)$/i.test(renderer)) {
    return true;
  }
  return false;
}

export function isDatacenterOrVpnNetwork(
  isp: string | null | undefined,
  org: string | null | undefined,
  asn: string | null | undefined,
  flaggedByProvider = false
): { isDatacenter: boolean; matchedReason: string | null } {
  const combined = `${isp || ''} ${org || ''} ${asn || ''}`.trim();
  const match = combined.match(DATACENTER_NETWORK_PATTERN);
  if (match) {
    return {
      isDatacenter: true,
      matchedReason: `ASN/ISP matches cloud or VPN network (${match[0]})`,
    };
  }
  if (flaggedByProvider) {
    return {
      isDatacenter: true,
      matchedReason: 'IP intelligence provider flagged hosting, proxy, or VPN routing',
    };
  }
  return { isDatacenter: false, matchedReason: null };
}

/**
 * Task 1 - Clean ISP brand & network type classifier.
 * Maps verbose WHOIS / legal network names into clean retail brands
 * (e.g. "Comcast Cable Communications, LLC" -> "Xfinity (Comcast)").
 * Rules are evaluated in the listed order: numeric ASN evidence first
 * (ASN rules win over keywords inside the same rule), then ISP / Org keywords.
 * Consumer rules are always checked BEFORE the cloud / datacenter rule, and
 * Google Fiber is checked BEFORE generic Google cloud, so residential FTTH
 * networks such as AS16591 are never mis-flagged as hosting.
 */
interface IspNetworkRule {
  brandName: string;
  networkType: NetworkType;
  isConsumer: boolean;
  label: string;
  asns: number[];
  pattern?: RegExp;
}

const RESIDENTIAL_BROADBAND: NetworkType = 'Residential Broadband';
const CELLULAR_5G: NetworkType = 'Cellular / 5G';
const SATELLITE_NETWORK: NetworkType = 'Satellite';
const CLOUD_DATACENTER: NetworkType = 'Cloud / Datacenter';

const ISP_NETWORK_RULES: IspNetworkRule[] = [
  // US consumer broadband
  {
    brandName: 'Xfinity (Comcast)',
    networkType: RESIDENTIAL_BROADBAND,
    isConsumer: true,
    label: 'Comcast consumer broadband',
    asns: [7922, 7015, 7016],
    pattern: /comcast|xfinity/i,
  },
  {
    brandName: 'Spectrum (Charter)',
    networkType: RESIDENTIAL_BROADBAND,
    isConsumer: true,
    label: 'Charter Spectrum consumer broadband',
    asns: [20115, 11426, 10796],
    pattern: /charter|spectrum/i,
  },
  {
    brandName: 'AT&T Fiber',
    networkType: RESIDENTIAL_BROADBAND,
    isConsumer: true,
    label: 'AT&T consumer broadband',
    asns: [7018, 20057],
    pattern: /at&t|att services|sbcglobal/i,
  },
  {
    brandName: 'Verizon Fios',
    networkType: RESIDENTIAL_BROADBAND,
    isConsumer: true,
    label: 'Verizon Fios consumer broadband',
    asns: [701, 19262],
    pattern: /fios|mci communications|verizon online/i,
  },
  {
    brandName: 'Optimum',
    networkType: RESIDENTIAL_BROADBAND,
    isConsumer: true,
    label: 'Optimum consumer broadband',
    asns: [6128, 19108],
    pattern: /optimum|cablevision|altice|suddenlink/i,
  },
  {
    brandName: 'Cox',
    networkType: RESIDENTIAL_BROADBAND,
    isConsumer: true,
    label: 'Cox consumer broadband',
    asns: [22773],
    pattern: /\bcox\b/i,
  },
  {
    brandName: 'Frontier / CenturyLink',
    networkType: RESIDENTIAL_BROADBAND,
    isConsumer: true,
    label: 'Frontier / CenturyLink consumer broadband',
    asns: [5650, 209],
  },
  {
    brandName: 'Google Fiber',
    networkType: RESIDENTIAL_BROADBAND,
    isConsumer: true,
    label: 'Google Fiber residential FTTH',
    asns: [16591],
    pattern: /google fiber|gfiber/i,
  },
  // US mobile / 5G home
  {
    brandName: 'Verizon 5G Home',
    networkType: CELLULAR_5G,
    isConsumer: true,
    label: 'Verizon Wireless 5G home',
    asns: [6167, 22394],
    pattern: /cellco|verizon wireless/i,
  },
  {
    brandName: 'T-Mobile 5G Home',
    networkType: CELLULAR_5G,
    isConsumer: true,
    label: 'T-Mobile 5G home',
    asns: [21928],
    pattern: /t-mobile|tmobile/i,
  },
  // Satellite
  {
    brandName: 'Starlink (SpaceX)',
    networkType: SATELLITE_NETWORK,
    isConsumer: true,
    label: 'Starlink satellite broadband',
    asns: [14593],
    pattern: /starlink|spacex/i,
  },
  // India consumer broadband
  {
    brandName: 'Jio (Reliance Jio)',
    networkType: RESIDENTIAL_BROADBAND,
    isConsumer: true,
    label: 'Reliance Jio consumer broadband',
    asns: [55836],
    pattern: /reliance jio|\bjio\b/i,
  },
  {
    brandName: 'Airtel Xstream',
    networkType: RESIDENTIAL_BROADBAND,
    isConsumer: true,
    label: 'Bharti Airtel consumer broadband',
    asns: [24560, 45609, 9498],
    pattern: /bharti airtel|\bairtel\b/i,
  },
  {
    brandName: 'ACT Fibernet',
    networkType: RESIDENTIAL_BROADBAND,
    isConsumer: true,
    label: 'ACT Fibernet consumer broadband',
    asns: [24309],
    pattern: /act fibernet|atria convergence/i,
  },
  {
    brandName: 'BSNL Broadband',
    networkType: RESIDENTIAL_BROADBAND,
    isConsumer: true,
    label: 'BSNL consumer broadband',
    asns: [9829],
    pattern: /\bbsnl\b|bharat sanchar/i,
  },
  {
    brandName: 'Tata Play / Hathway',
    networkType: RESIDENTIAL_BROADBAND,
    isConsumer: true,
    label: 'Tata Play / Hathway consumer broadband',
    asns: [],
    pattern: /tata play|tata sky broadband|hathway|excitel/i,
  },
  // Cloud / Datacenter rule: LAST on purpose, only reached when no consumer rule above matched.
  {
    brandName: 'Cloud Provider / Datacenter',
    networkType: CLOUD_DATACENTER,
    isConsumer: false,
    label: 'cloud/hosting network',
    asns: [
      396178, 15169, 16509, 14618, 13335, 14061, 9009, 60068, 24940, 63949, 16276, 8075, 20473,
    ],
    pattern:
      /google llc|google cloud|amazonaws|cloudflare|digitalocean|hetzner|m247|datacamp|linode|ovh|choopa|vultr|leaseweb|hostinger|contabo|akamai/i,
  },
];

const UNKNOWN_NETWORK_NAME_PATTERN = /^(unknown|unavailable|n\/a|na|none|-)$/i;

function extractAsnNumber(rawAsn: string | null | undefined): number | null {
  if (!rawAsn) return null;
  const trimmed = rawAsn.trim();
  if (!trimmed) return null;
  const lowered = trimmed.toLowerCase();
  if (lowered === 'unknown' || lowered === 'unavailable') return null;
  // Accept both "AS55836" and "55836" forms; treat anything without a numeric
  // head as unknown.
  const digitsMatch = trimmed.replace(/^AS/i, '').match(/^(\d{1,10})/);
  const digits = digitsMatch && digitsMatch[1] ? digitsMatch[1] : null;
  if (!digits) return null;
  const value = Number.parseInt(digits, 10);
  return Number.isFinite(value) && value > 0 ? value : null;
}

function cleanIspBrandText(ispText: string, orgText: string, asnText = ''): string {
  const candidates = [ispText, orgText];
  for (const candidate of candidates) {
    const cleaned = candidate.replace(/\s+/g, ' ').trim();
    if (!cleaned || UNKNOWN_NETWORK_NAME_PATTERN.test(cleaned)) continue;
    return cleaned;
  }
  // Numeric ASN known but no name: `AS<number>` is honest, "Standard Network" is not.
  const asnNumber = extractAsnNumber(asnText);
  return asnNumber !== null ? `AS${asnNumber}` : 'Standard Network';
}

export function classifyIspNetwork(
  isp: string,
  org: string,
  asn: string
): IspNetworkClassification {
  const ispText = (isp || '').trim();
  const orgText = (org || '').trim();
  const keywordCorpus = `${ispText} ${orgText}`.trim();
  const asnNumber = extractAsnNumber(asn);

  const applyRule = (rule: IspNetworkRule, matchedReason: string): IspNetworkClassification => ({
    brandName: rule.brandName,
    networkType: rule.networkType,
    isConsumerBroadband: rule.isConsumer,
    isDatacenterOrHosting: !rule.isConsumer,
    matchedReason,
  });

  // Pass 1: numeric ASN evidence takes priority over any ISP / Org keyword.
  if (asnNumber !== null) {
    for (const rule of ISP_NETWORK_RULES) {
      if (rule.asns.includes(asnNumber)) {
        return applyRule(rule, `Matched AS${asnNumber} (${rule.label})`);
      }
    }
  }

  // Pass 2: keyword evidence over the ISP / Org strings (rule order matters).
  for (const rule of ISP_NETWORK_RULES) {
    if (!rule.pattern) continue;
    const keywordMatch = keywordCorpus.match(rule.pattern);
    const keyword = keywordMatch && keywordMatch[0] ? keywordMatch[0] : null;
    if (keyword) {
      return applyRule(rule, `Matched keyword '${keyword}' (${rule.label})`);
    }
  }

  // Fallback: nothing matched; keep the cleaned ISP / Org name as the brand.
  return {
    brandName: cleanIspBrandText(ispText, orgText, asn),
    networkType: RESIDENTIAL_BROADBAND,
    isConsumerBroadband: false,
    isDatacenterOrHosting: false,
    matchedReason: null,
  };
}

/**
 * Computes SHA-256 hex digest using native Web Crypto API (with pure-JS FNV-1a fallback if subtle is unavailable).
 */
async function sha256Hex(input: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      const encoded = new TextEncoder().encode(input);
      const digest = await crypto.subtle.digest('SHA-256', encoded);
      const bytes = Array.from(new Uint8Array(digest));
      return bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // Fallback below
  }

  // Deterministic 64-char hex fallback if Web Crypto is restricted
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${part1}${part2}${part1}${part2}`;
}

/**
 * Envelope-only SHA-256 helper (Phase 4).
 *
 * Unlike `sha256Hex`, this never substitutes a non-cryptographic digest: the server
 * verifies the envelope with a real SHA-256, so a fake digest would be reported as a
 * tampered request. When Web Crypto is unavailable this resolves to `''`, which the
 * server treats as "unverifiable" rather than "tampered". Never throws.
 */
async function sha256EnvelopeSignature(input: string): Promise<string> {
  try {
    if (typeof crypto === 'undefined' || !crypto.subtle || typeof TextEncoder === 'undefined') {
      return '';
    }
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return '';
  }
}

/**
 * 32 hex characters (16 cryptographically random bytes) for the envelope nonce.
 * Falls back to a Math.random-derived value when `crypto.getRandomValues` is missing.
 */
function generateEnvelopeNonce(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      return Array.from(bytes)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback below
  }
  let fallback = '';
  while (fallback.length < 32) {
    fallback += Math.random().toString(16).slice(2);
  }
  return fallback.slice(0, 32);
}

/** Stable, capability-derived GPU probe used by both device classification and the hwid seed. */
interface WebGlGpuProbe {
  gpuVendor: string;
  gpuRenderer: string;
  maxTextureSize: number;
  /**
   * Coarse GPU class derived from WebGL *capabilities* (max texture size, shader precision,
   * extension count) — NOT from the raw, spoofable vendor/renderer strings. Stable across
   * renderer spoofing (e.g. SwiftShader masquerading as an RTX 4090).
   */
  gpuClass: string;
  /** True when strings or capabilities indicate a software / masked rasteriser. */
  softwareRenderer: boolean;
  /** True ONLY when WEBGL_debug_renderer_info was actually obtained. */
  debugExtensionAvailable: boolean;
  /** Masked gl.VENDOR / gl.RENDERER strings (always telemetry, never a hardware claim). */
  maskedVendor: string;
  maskedRenderer: string;
  /** UNMASKED_* strings, present only when the debug extension was available. */
  unmaskedVendor: string | null;
  unmaskedRenderer: string | null;
  /** Capability-derived shader precision profile used by the GPU truth resolver. */
  shaderPrecisionProfile: string;
}

const SOFTWARE_GPU_RENDERER_PATTERN =
  /swiftshader|llvmpipe|softpipe|mesa offscreen|software rasterizer|software renderer|basic render driver|microsoft basic render|apple software renderer|virgl/i;
const HIGH_END_GPU_RENDERER_PATTERN =
  /\brtx\b|\bgtx\b|geforce|radeon rx|quadro|\bapple m[1-9]\b/i;

/**
 * 1. Native WebGL GPU Inspector:
 * Queries WEBGL_debug_renderer_info for UNMASKED_VENDOR_WEBGL and UNMASKED_RENDERER_WEBGL,
 * plus capability limits (MAX_TEXTURE_SIZE, shader precision, extension count). The raw
 * strings remain telemetry; `gpuClass` is the coarse, spoof-resistant seed anchor.
 */
function inspectWebGlGpu(): WebGlGpuProbe {
  const unavailable: WebGlGpuProbe = {
    gpuVendor: 'Unavailable',
    gpuRenderer: 'Unavailable',
    maxTextureSize: 0,
    gpuClass: 'na',
    softwareRenderer: false,
    debugExtensionAvailable: false,
    maskedVendor: 'Unavailable',
    maskedRenderer: 'Unavailable',
    unmaskedVendor: null,
    unmaskedRenderer: null,
    shaderPrecisionProfile: 'unknown',
  };
  if (typeof document === 'undefined') {
    return unavailable;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGLRenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    if (!gl) {
      return unavailable;
    }

    // The masked strings are ALWAYS captured separately: a spoofable getParameter value must
    // never be promoted into an "unmasked physical GPU" claim. The unmasked strings only exist
    // when the debug extension itself was obtainable.
    const readString = (value: unknown): string =>
      typeof value === 'string' && value.trim() ? value.trim() : '';
    const maskedVendor = readString(gl.getParameter(gl.VENDOR)) || 'Standard WebGL Vendor';
    const maskedRenderer = readString(gl.getParameter(gl.RENDERER)) || 'Standard WebGL Renderer';
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const debugExtensionAvailable = Boolean(debugExt);
    const unmaskedVendor = debugExt
      ? readString(gl.getParameter(debugExt.UNMASKED_VENDOR_WEBGL)) || null
      : null;
    const unmaskedRenderer = debugExt
      ? readString(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL)) || null
      : null;
    const rawVendor = unmaskedVendor ?? maskedVendor;
    const rawRenderer = unmaskedRenderer ?? maskedRenderer;
    const rawMaxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const gpuVendor = rawVendor || 'Standard WebGL Vendor';
    const gpuRenderer = rawRenderer || 'Standard WebGL Renderer';
    const maxTextureSize =
      typeof rawMaxTex === 'number' && Number.isFinite(rawMaxTex) ? rawMaxTex : 0;

    // Capability reads — these reflect the *actual* driver, not the spoofable strings.
    let fragmentPrecision = 0;
    let vertexPrecision = 0;
    let extensionCount = 0;
    try {
      fragmentPrecision =
        gl.getShaderPrecisionFormat?.(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision ?? 0;
      vertexPrecision = gl.getShaderPrecisionFormat?.(gl.VERTEX_SHADER, gl.HIGH_FLOAT)?.precision ?? 0;
      extensionCount = gl.getSupportedExtensions?.()?.length ?? 0;
    } catch {
      // Capability probe unavailable: degrade to a conservative coarse class.
    }

    const loseExt = gl.getExtension('WEBGL_lose_context');
    if (loseExt && typeof loseExt.loseContext === 'function') {
      loseExt.loseContext();
    }

    // Software detection: explicit software strings, OR a hardware-string spoof on a
    // low-capability driver (e.g. SwiftShader reporting 8192px claiming an RTX 4090).
    const softwareByString =
      SOFTWARE_GPU_RENDERER_PATTERN.test(`${gpuVendor} ${gpuRenderer}`) ||
      /^google inc\.?\s*\(\s*google\s*\)$/i.test(gpuVendor);
    const spoofedHighEnd =
      HIGH_END_GPU_RENDERER_PATTERN.test(gpuRenderer) && maxTextureSize > 0 && maxTextureSize <= 8192;
    const softwareRenderer = softwareByString || spoofedHighEnd;

    const texBucket =
      maxTextureSize >= 16384
        ? 't16'
        : maxTextureSize >= 8192
        ? 't8'
        : maxTextureSize >= 4096
        ? 't4'
        : 't0';
    const precisionBucket = fragmentPrecision > 0 && vertexPrecision > 0 ? 'h' : 'l';
    const extBucket = extensionCount >= 40 ? 'e3' : extensionCount >= 20 ? 'e2' : extensionCount >= 8 ? 'e1' : 'e0';
    const gpuClass = `${texBucket}|${precisionBucket}|${extBucket}`;
    const shaderPrecisionProfile =
      fragmentPrecision >= 20 && vertexPrecision >= 20
        ? 'high'
        : fragmentPrecision > 0 && vertexPrecision > 0
        ? `${fragmentPrecision}|${vertexPrecision}`
        : 'low';

    return {
      gpuVendor,
      gpuRenderer,
      maxTextureSize,
      gpuClass,
      softwareRenderer,
      debugExtensionAvailable,
      maskedVendor,
      maskedRenderer,
      unmaskedVendor,
      unmaskedRenderer,
      shaderPrecisionProfile,
    };
  } catch {
    return unavailable;
  }
}

/* -------------------------------------------------------------------------- */
/* P0-3 — per-surface WebGL audit (RS-C).                                      */
/*                                                                            */
/* WEBGL_debug_renderer_info is OPTIONAL PER CONTEXT. WebGL1 and WebGL2 expose  */
/* getParameter on different prototypes, and a worker / OffscreenCanvas is a   */
/* separate realm that main-thread patches cannot reach. A disagreement is     */
/* EVIDENCE OF DIVERGENCE — never a reason to pick one winning string. Every   */
/* surface is recorded with a literal state; only `reported` carries a value.  */
/* -------------------------------------------------------------------------- */

type WebGlValueState =
  | 'not_requested'
  | 'context_unavailable'
  | 'extension_unavailable'
  | 'parameter_missing'
  | 'reported'
  | 'no_value';

/** Classification of a *string*, never of an adapter. Every value is spoofable. */
type GpuStringClass = 'SOFTWARE_SIG' | 'MASKED_GENERIC' | 'HARDWARE_CLAIMING';

/** Minimal shape used from WEBGL_debug_renderer_info; cast explicitly through unknown. */
interface WebGlDebugRendererInfoExtension {
  readonly UNMASKED_VENDOR_WEBGL: number;
  readonly UNMASKED_RENDERER_WEBGL: number;
}

interface WebGlSurfaceValue {
  state: WebGlValueState;
  value: string | null;
  classification: GpuStringClass | null;
}

interface WebGlSurfaceRecord {
  surface: 'webgl1' | 'webgl2' | 'worker_offscreen' | 'webgpu';
  maskedVendor: WebGlSurfaceValue;
  maskedRenderer: WebGlSurfaceValue;
  unmaskedVendor: WebGlSurfaceValue;
  unmaskedRenderer: WebGlSurfaceValue;
  /** True when UNMASKED_* enums answered BEFORE extension enablement (a JS-hook tell). */
  rawEnumTell: boolean | null;
}

interface WebGlSurfaceAudit {
  surfaces: WebGlSurfaceRecord[];
  /** True only when two surfaces both reported a value and the values differ. */
  divergence: boolean;
  conflict: string | null;
  honestyLabels: string[];
}

/** Software signatures name a library (SwiftShader/llvmpipe/WARP), not a physical GPU. */
const GPU_SOFTWARE_SIGNATURE_PATTERN =
  /swiftshader|subzero|0x0000c0de|llvmpipe|softpipe|mesa offscreen|software rasterizer|software renderer|microsoft basic render|basic render driver|apple software renderer|virgl|goldfish|ranchu/i;
/** Brave / WebKit / Apple generic placeholders are masks, never hardware evidence. */
const GPU_MASKED_GENERIC_PATTERN =
  /^(?:webkit|mozilla|webgl|standard webgl|generic|unavailable)|webkit webgl|\bapple\s+gpu\b|intel\s*(?:\(r\))?\s*(?:iris\s+)?opengl\s+engine/i;

function classifyGpuStringValue(value: string | null): GpuStringClass | null {
  if (!value) return null;
  const text = value.trim();
  if (!text || /^(unavailable|n\/?a|none|null|undefined|unknown|err|error)$/i.test(text)) return null;
  if (GPU_SOFTWARE_SIGNATURE_PATTERN.test(text)) return 'SOFTWARE_SIG';
  if (GPU_MASKED_GENERIC_PATTERN.test(text)) return 'MASKED_GENERIC';
  return 'HARDWARE_CLAIMING';
}

function gpuSurfaceValue(state: WebGlValueState, value: string | null = null): WebGlSurfaceValue {
  return { state, value, classification: value ? classifyGpuStringValue(value) : null };
}

function makeUnobservedSurface(
  surface: WebGlSurfaceRecord['surface'],
  state: WebGlValueState
): WebGlSurfaceRecord {
  return {
    surface,
    maskedVendor: gpuSurfaceValue(state),
    maskedRenderer: gpuSurfaceValue(state),
    unmaskedVendor: gpuSurfaceValue(state),
    unmaskedRenderer: gpuSurfaceValue(state),
    rawEnumTell: null,
  };
}

function readGpuSurfaceParameter(gl: WebGLRenderingContext, enumValue: number): WebGlSurfaceValue {
  try {
    const raw = gl.getParameter(enumValue);
    const text = typeof raw === 'string' && raw.trim() ? raw.trim() : null;
    return text ? gpuSurfaceValue('reported', text) : gpuSurfaceValue('parameter_missing');
  } catch {
    return gpuSurfaceValue('parameter_missing');
  }
}

/**
 * Before WEBGL_debug_renderer_info is enabled on THIS context, 0x9245/0x9246 are invalid:
 * an honest driver returns null and raises INVALID_ENUM (1280). A non-null value, a different
 * error, or no error at all means a JS hook is answering — recorded, never trusted. Never
 * throws; an unreadable enum is inconclusive (null), not a positive tell.
 */
function probeRawUnmaskedEnumTell(gl: WebGLRenderingContext): boolean {
  try {
    const beforeRenderer = gl.getParameter(0x9246);
    const rendererError = gl.getError();
    const beforeVendor = gl.getParameter(0x9245);
    const vendorError = gl.getError();
    return !(
      beforeRenderer === null &&
      rendererError === 1280 &&
      beforeVendor === null &&
      vendorError === 1280
    );
  } catch {
    return false;
  }
}

/**
 * Records each WebGL surface independently. WebGL2 and WebGL1 get their own contexts because
 * their getParameter lives on different prototypes; a worker/OffscreenCanvas realm and WebGPU
 * are recorded as `not_requested` when this path does not probe them (absence is never Agreement).
 */
function auditWebGlSurfaces(): WebGlSurfaceAudit {
  const surfaces: WebGlSurfaceRecord[] = [];
  if (typeof document !== 'undefined') {
    for (const surface of ['webgl1', 'webgl2'] as const) {
      let gl: WebGLRenderingContext | null = null;
      try {
        const canvas = document.createElement('canvas');
        gl = (surface === 'webgl2'
          ? canvas.getContext('webgl2')
          : canvas.getContext('webgl') || canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
      } catch {
        gl = null;
      }
      if (!gl) {
        surfaces.push(makeUnobservedSurface(surface, 'context_unavailable'));
        continue;
      }
      const rawEnumTell = probeRawUnmaskedEnumTell(gl);
      const maskedVendor = readGpuSurfaceParameter(gl, gl.VENDOR);
      const maskedRenderer = readGpuSurfaceParameter(gl, gl.RENDERER);
      let debugExt: WebGlDebugRendererInfoExtension | null = null;
      try {
        debugExt = gl.getExtension('WEBGL_debug_renderer_info') as unknown as WebGlDebugRendererInfoExtension | null;
      } catch {
        debugExt = null;
      }
      surfaces.push({
        surface,
        maskedVendor,
        maskedRenderer,
        unmaskedVendor: debugExt
          ? readGpuSurfaceParameter(gl, debugExt.UNMASKED_VENDOR_WEBGL)
          : gpuSurfaceValue('extension_unavailable'),
        unmaskedRenderer: debugExt
          ? readGpuSurfaceParameter(gl, debugExt.UNMASKED_RENDERER_WEBGL)
          : gpuSurfaceValue('extension_unavailable'),
        rawEnumTell,
      });
      try {
        const lose = gl.getExtension('WEBGL_lose_context');
        if (lose && typeof lose.loseContext === 'function') lose.loseContext();
      } catch {
        // Ignore: context release is best-effort.
      }
    }
  } else {
    surfaces.push(makeUnobservedSurface('webgl1', 'context_unavailable'));
    surfaces.push(makeUnobservedSurface('webgl2', 'context_unavailable'));
  }
  surfaces.push(makeUnobservedSurface('worker_offscreen', 'not_requested'));
  surfaces.push(makeUnobservedSurface('webgpu', 'not_requested'));

  const valueKeys = ['maskedVendor', 'maskedRenderer', 'unmaskedVendor', 'unmaskedRenderer'] as const;
  const conflicts: string[] = [];
  for (const key of valueKeys) {
    const reported = surfaces.filter((s) => s[key].state === 'reported');
    if (reported.length >= 2) {
      const anchor = reported[0][key].value;
      if (reported.some((s) => s[key].value !== anchor)) {
        conflicts.push(`${key} differs across WebGL surfaces`);
      }
    }
  }
  const unmaskedStates = surfaces
    .filter((s) => s.surface === 'webgl1' || s.surface === 'webgl2')
    .map((s) =>
      s.unmaskedVendor.state === 'reported' || s.unmaskedRenderer.state === 'reported'
        ? 'reported'
        : 'unavailable'
    );
  if (unmaskedStates.includes('reported') && unmaskedStates.includes('unavailable')) {
    conflicts.push('WEBGL_debug_renderer_info availability differs across WebGL surfaces');
  }

  const honesty = new Set<string>();
  for (const surface of surfaces) {
    for (const key of valueKeys) {
      const classification = surface[key].classification;
      if (classification === 'SOFTWARE_SIG') honesty.add('software_renderer_signature');
      else if (classification === 'MASKED_GENERIC') honesty.add('masked_generic_value');
      else if (classification === 'HARDWARE_CLAIMING') honesty.add('hardware_claiming_string_unverified');
    }
  }
  const divergence = conflicts.length > 0;
  if (divergence) honesty.add('surface_divergence');
  return {
    surfaces,
    divergence,
    conflict: divergence ? 'multi-surface disagreement — true adapter unresolved' : null,
    honestyLabels: Array.from(honesty),
  };
}

/**
 * A `hardware` truth verdict is admissible ONLY when every observed surface agrees and no raw
 * UNMASKED_* enum tell or masked-generic "unmasked" value is present. Disagreement is reported,
 * never resolved by choosing the most flattering string. Software verdicts are untouched —
 * SwiftShader stays `software_renderer`, never VM proof.
 */
function applyGpuSurfaceHonestyGuard(
  verdict: ReturnType<typeof resolveGpuTruthState>,
  audit: WebGlSurfaceAudit
): ReturnType<typeof resolveGpuTruthState> {
  if (verdict.state !== 'hardware') return verdict;
  const unmaskedClasses = audit.surfaces.flatMap((s) => [
    s.unmaskedVendor.classification,
    s.unmaskedRenderer.classification,
  ]);
  const rawTell = audit.surfaces.some((s) => s.rawEnumTell === true);
  const maskedGenericUnmasked = unmaskedClasses.includes('MASKED_GENERIC');
  if (!audit.divergence && !rawTell && !maskedGenericUnmasked) return verdict;
  const reasons = [...verdict.reasons];
  if (audit.divergence) reasons.push(audit.conflict || 'multi-surface disagreement — true adapter unresolved');
  if (rawTell) reasons.push('raw UNMASKED_* enum readable before extension enablement (hook tell)');
  if (maskedGenericUnmasked) reasons.push('masked-generic unmasked string cannot anchor physical hardware');
  return { state: 'masked', answerUnreliable: true, reasons: Array.from(new Set(reasons)) };
}

/**
 * SINGLE shared WebGL verdict, carried by the device gate, the hardware-id seed and every GPU
 * truth/observation field. The per-surface audit is attached here so a disagreement between
 * WebGL1 / WebGL2 (or a raw-enum hook tell) is REPORTED instead of being hidden by picking one
 * string. The primary context is created once per page. Never throws.
 */
type SharedWebGlProbe = WebGlGpuProbe & { surfaceAudit: WebGlSurfaceAudit };
let sharedWebGlGpuProbeCache: SharedWebGlProbe | null = null;
function getSharedWebGlProbe(): SharedWebGlProbe {
  if (!sharedWebGlGpuProbeCache) {
    sharedWebGlGpuProbeCache = {
      ...inspectWebGlGpu(),
      surfaceAudit: auditWebGlSurfaces(),
    };
  }
  return sharedWebGlGpuProbeCache;
}

/** Canvas probe result: the stable SHA-256 signature plus structural/noise metadata. */
interface CanvasSignatureResult {
  signature: string;
  /** 8x8 coarse-quantized luminance digest (structural anchor, farbling-resistant). */
  coarseHash: string | null;
  /** True when two reads of the same static bitmap differ. */
  noise: boolean;
}

/**
 * 2. Native Canvas 2D Signature:
 * Renders custom geometry, gradients, and multi-font text onto an offscreen <canvas>
 * and hashes the data URL via SHA-256 into a compact 16-char hex signature.
 *
 * The bitmap is deliberately read twice: a farbling browser (Brave / Safari / Tor RFP)
 * returns different pixels on each read, which is recorded as `noise` rather than being
 * allowed to mint a new hardware id. An 8x8 quantized luminance grid gives a coarse,
 * noise-tolerant structural digest used by the LSH structural-anchor fallback.
 */
async function computeCanvas2dSignature(): Promise<CanvasSignatureResult> {
  if (typeof document === 'undefined') {
    return { signature: 'unavailable', coarseHash: null, noise: false };
  }
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 260;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { signature: 'unavailable', coarseHash: null, noise: false };

    ctx.textBaseline = 'alphabetic';
    const grad = ctx.createLinearGradient(0, 0, 260, 64);
    grad.addColorStop(0, '#f05a28');
    grad.addColorStop(0.5, '#2563eb');
    grad.addColorStop(1, '#10b981');
    ctx.fillStyle = grad;
    ctx.fillRect(4, 4, 252, 56);

    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = 'rgba(255, 210, 45, 0.82)';
    ctx.beginPath();
    ctx.arc(68, 32, 22, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.fill();

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#0f172a';
    ctx.font = '600 15px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('IntelSystem-HWID:2026 #[0x7F]', 12, 26);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '13px "JetBrains Mono", monospace';
    ctx.fillText('Canvas2D::Subpixel_AA(3.14159)', 14, 48);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(12, 54);
    ctx.bezierCurveTo(75, 12, 165, 58, 244, 18);
    ctx.stroke();

    // Dual read of the SAME static bitmap — no repaint between reads.
    const first = canvas.toDataURL('image/png');
    const second = canvas.toDataURL('image/png');
    const noise = first !== second;

    // 8x8 coarse quantized digest: average luminance per cell, bucketed to 4 bits.
    let coarseHash: string | null = null;
    try {
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const cells: string[] = [];
      for (let gy = 0; gy < 8; gy += 1) {
        const y0 = Math.floor((gy * height) / 8);
        const y1 = Math.floor(((gy + 1) * height) / 8);
        for (let gx = 0; gx < 8; gx += 1) {
          const x0 = Math.floor((gx * width) / 8);
          const x1 = Math.floor(((gx + 1) * width) / 8);
          let sum = 0;
          let count = 0;
          for (let y = y0; y < y1; y += 1) {
            for (let x = x0; x < x1; x += 1) {
              const i = (y * width + x) * 4;
              // Integer luminance (Rec. 601), alpha-weighted so transparent cells stay dark.
              const alpha = data[i + 3] / 255;
              sum += Math.round((data[i] * 77 + data[i + 1] * 150 + data[i + 2] * 29) / 256) * alpha;
              count += 1;
            }
          }
          const avg = count > 0 ? Math.round(sum / count) : 0;
          cells.push(Math.max(0, Math.min(15, avg >> 4)).toString(16));
        }
      }
      coarseHash = (await sha256Hex(cells.join(''))).slice(0, 16);
    } catch {
      coarseHash = null;
    }

    const fullHex = await sha256Hex(first);
    return { signature: fullHex.slice(0, 16), coarseHash, noise };
  } catch {
    return { signature: 'restricted', coarseHash: null, noise: false };
  }
}

/** Audio probe result: stable SHA-256 signature plus evidence-based stability telemetry. */
interface AudioSignatureResult {
  signature: string;
  noise: boolean;
  /** Exact, unrounded render sum — `audioAnchorValue` pass-through (no toFixed requantization). */
  sum: number | null;
  renderSums: number[];
  getChannelDataWrapped: boolean;
  copyFromChannelMatches: boolean;
  silentBufferNonZero: boolean;
  stability: 'stable' | 'noisy' | 'unavailable';
  usableForIdentity: boolean;
  tamperingInconclusive: boolean;
  noiseReasons: string[];
}

/**
 * Coarse, farbling-resistant audio stability class. Noise removes the audio identity anchor;
 * it never rotates an id and never changes a confidence/risk tier. The exact rendered float is
 * preserved via `audioAnchorValue` and is only mirrored while the probe is stable.
 */
function audioStabilityClass(audio: AudioSignatureResult): 'stable' | 'noisy' | 'unavailable' {
  return audio.stability;
}

/**
 * 3. Native Web Audio Signature:
 * Uses OfflineAudioContext with a triangle OscillatorNode and DynamicsCompressorNode
 * to render a short in-memory buffer, sums channel data samples, and hashes via SHA-256.
 *
 * The graph is rendered twice with identical parameters. A farbling browser injects
 * different noise into each render, recorded as `noise` instead of minting a new id.
 */
async function computeWebAudioSignature(): Promise<AudioSignatureResult> {
  const empty = (signature: string): AudioSignatureResult => ({
    signature,
    noise: false,
    sum: null,
    renderSums: [],
    getChannelDataWrapped: false,
    copyFromChannelMatches: true,
    silentBufferNonZero: false,
    stability: 'unavailable',
    usableForIdentity: false,
    tamperingInconclusive: false,
    noiseReasons: [],
  });
  if (typeof window === 'undefined') return empty('unavailable');
  try {
    const OfflineCtx =
      window.OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
        .webkitOfflineAudioContext;
    if (!OfflineCtx) return empty('unsupported');

    // Instrumented getChannelData is a noise signature on its own. A source-string check is
    // engine-independent and never mutates the prototype.
    let getChannelDataWrapped = false;
    try {
      const descriptor = Object.getOwnPropertyDescriptor(AudioBuffer.prototype, 'getChannelData');
      const source =
        descriptor && typeof descriptor.value === 'function'
          ? Function.prototype.toString.call(descriptor.value)
          : '';
      getChannelDataWrapped = source.length > 0 && !/\[native code\]/.test(source);
    } catch {
      // Unreadable descriptor is inconclusive, not a noise claim.
    }

    interface RenderRead {
      sum: number;
      fingerprint: string;
      copyMatches: boolean;
    }
    const renderOnce = async (): Promise<RenderRead | null> => {
      try {
        const context = new OfflineCtx(1, 4500, 44100);
        const oscillator = context.createOscillator();
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(10000, context.currentTime);

        const compressor = context.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-50, context.currentTime);
        compressor.knee.setValueAtTime(40, context.currentTime);
        compressor.ratio.setValueAtTime(12, context.currentTime);
        compressor.attack.setValueAtTime(0, context.currentTime);
        compressor.release.setValueAtTime(0.25, context.currentTime);

        oscillator.connect(compressor);
        compressor.connect(context.destination);
        oscillator.start(0);

        const renderedBuffer = await Promise.race([
          context.startRendering(),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 500)),
        ]);
        if (!renderedBuffer) return null;

        const channelData = renderedBuffer.getChannelData(0);
        // Exact IEEE754 pass-through — never toFixed/quantize a stable anchor.
        const sum = audioAnchorValue(
          channelData.reduce((total, value, index) => (index >= 450 ? total + Math.abs(value) : total), 0)
        );
        if (!Number.isFinite(sum)) return null;
        const quantizedSamples: string[] = [];
        for (let i = 450; i < channelData.length; i += 50) {
          quantizedSamples.push(channelData[i].toFixed(6));
        }

        // Independent read path: copyFromChannel must agree with getChannelData.
        let copyMatches = true;
        try {
          const copied = new Float32Array(Math.min(16, channelData.length));
          renderedBuffer.copyFromChannel(copied, 0, Math.max(0, channelData.length - copied.length));
          for (let i = 0; i < copied.length; i += 1) {
            if (copied[i] !== channelData[channelData.length - copied.length + i]) {
              copyMatches = false;
              break;
            }
          }
        } catch {
          copyMatches = false;
        }
        return { sum, fingerprint: quantizedSamples.join(','), copyMatches };
      } catch {
        return null;
      }
    };

    const first = await renderOnce();
    if (first === null) return empty('timeout');
    const second = await renderOnce();
    const renderSums = [first.sum, ...(second ? [second.sum] : [])];
    // Resolved privacy context is telemetry only: it changes `tamperingInconclusive`,
    // never stability/noise, the audio signature or any hardware-id seed input.
    let audioUa = '';
    try {
      audioUa = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
    } catch {
      audioUa = '';
    }
    const verdict = classifyAudioStability({
      renderSums,
      getChannelDataWrapped,
      copyFromChannelMatches: first.copyMatches && (second ? second.copyMatches : true),
      silentBufferNonZero: false,
      privacyHardened: isPrivacyHardenedRuntime(audioUa, false),
    });
    const noise = verdict.stability === 'noisy';
    const fullHex = await sha256Hex(`${String(first.sum)}|${first.fingerprint}`);
    return {
      signature: fullHex.slice(0, 16),
      noise,
      sum: first.sum,
      renderSums,
      getChannelDataWrapped,
      copyFromChannelMatches: first.copyMatches && (second ? second.copyMatches : true),
      silentBufferNonZero: false,
      stability: verdict.stability,
      usableForIdentity: verdict.usableForIdentity,
      tamperingInconclusive: verdict.tamperingInconclusive,
      noiseReasons: verdict.noiseReasons,
    };
  } catch {
    return empty('restricted');
  }
}

/* -------------------------------------------------------------------------- */
/* FP_SHARED_PROBES — opt-in bridge to the single shared probe implementations. */
/*                                                                            */
/* The legacy probes above remain the default and are byte-for-byte unchanged  */
/* while the flag is off. The bridge below is retained for future unification,   */
/* but `src/client/signals` and its loader do NOT export any of the probed      */
/* names today, so routing never happens. Telemetry is therefore deliberately   */
/* honest: `source: 'legacy'`, `available: false`, and `routed` all false.       */
/* No score, verdict, threshold or identity hash reads any of this metadata.    */
/* -------------------------------------------------------------------------- */

export interface SharedProbeTelemetry {
  /** FP_SHARED_PROBES state at resolution time. */
  enabled: boolean;
  /** True when at least one usable shared implementation was exported (false today). */
  available: boolean;
  /**
   * Which probes were actually served by a shared implementation. Reserved for a future
   * unified probe set; no shared implementation is exported today, so this stays all-false.
   */
  routed: { webgl: boolean; canvas: boolean; audio: boolean };
  /** Where the shared implementations came from, or 'legacy' (always today). */
  source: string;
  /** Non-decision diagnostics explaining any fallback (never a verdict input). */
  reasons: string[];
}

const SHARED_PROBE_TELEMETRY_DEFAULT: SharedProbeTelemetry = {
  enabled: false,
  available: false,
  routed: { webgl: false, canvas: false, audio: false },
  source: 'legacy',
  reasons: [],
};

let lastSharedProbeTelemetry: SharedProbeTelemetry = {
  ...SHARED_PROBE_TELEMETRY_DEFAULT,
  routed: { ...SHARED_PROBE_TELEMETRY_DEFAULT.routed },
  reasons: [],
};

/**
 * Read-only copy of the additive shared-probe routing telemetry. Never throws.
 * `enabled` is taken from the caller's per-identify snapshot (when supplied), never
 * latched from a probe side effect, so it matches the flag value used for that call.
 */
export function getSharedProbeTelemetry(enabledSnapshot?: boolean): SharedProbeTelemetry {
  return {
    enabled: enabledSnapshot ?? lastSharedProbeTelemetry.enabled,
    available: lastSharedProbeTelemetry.available,
    routed: { ...lastSharedProbeTelemetry.routed },
    source: lastSharedProbeTelemetry.source,
    reasons: [...lastSharedProbeTelemetry.reasons],
  };
}

/**
 * Starts a fresh per-identify telemetry record. The flag is snapshotted once by the
 * caller and applied here; reasons are cleared for every call instead of latching.
 */
function beginSharedProbeTelemetry(enabledSnapshot: boolean): void {
  lastSharedProbeTelemetry = {
    enabled: enabledSnapshot,
    available: false,
    routed: { webgl: false, canvas: false, audio: false },
    source: 'legacy',
    reasons: [],
  };
  if (enabledSnapshot) {
    // Resolution is cached per page, so restate the deterministic fallback reason on
    // every call after clearing; telemetry stays honest without re-running the resolver.
    recordSharedProbeReason('no shared probe implementations are exported; legacy probes in use');
  }
}

type SharedProbeFn = () => unknown;
type UnknownRecord = Record<string, unknown>;

/**
 * FP_SHARED_PROBES — default OFF, and configurable ONLY at build/import time:
 * a `globalThis.FP_SHARED_PROBES` value or a `process.env.FP_SHARED_PROBES`
 * value in Node. The URL (including a bare `?FP_SHARED_PROBES`) and
 * sessionStorage are visitor-controlled and are NEVER consulted. Any
 * hostile/inaccessible scope means "off" — the default everywhere. Never throws.
 */
export function isSharedProbesEnabled(): boolean {
  const truthy = (value: unknown): boolean =>
    value === true || value === 1 || value === '1' || value === 'true';
  try {
    const scope = globalThis as unknown as {
      FP_SHARED_PROBES?: unknown;
      process?: { env?: Record<string, unknown> };
    };
    if (truthy(scope.FP_SHARED_PROBES)) return true;
    if (truthy(scope.process?.env?.FP_SHARED_PROBES)) return true;
  } catch {
    // Hostile global scope — stay off.
  }
  return false;
}

function recordSharedProbeReason(reason: string): void {
  if (!lastSharedProbeTelemetry.reasons.includes(reason)) {
    lastSharedProbeTelemetry.reasons.push(reason);
  }
}

function asUnknownRecord(value: unknown): UnknownRecord | null {
  return value && typeof value === 'object' ? (value as UnknownRecord) : null;
}

/** Export-name candidates for each shared probe; exact collector names come first. */
const SHARED_PROBE_NAMES = {
  webgl: ['getSharedWebGlProbe', 'sharedGetWebGlProbe', 'getSharedWebglProbe'],
  canvas: ['computeCanvas2dSignature', 'sharedComputeCanvas2dSignature', 'computeCanvasSignature'],
  audio: ['computeWebAudioSignature', 'sharedComputeWebAudioSignature', 'computeAudioSignature'],
  inspectGpu: ['inspectWebGlGpu', 'sharedInspectWebGlGpu'],
  auditSurfaces: ['auditWebGlSurfaces', 'sharedAuditWebGlSurfaces'],
  bundleLoader: ['loadSharedProbes', 'getSharedProbeBundle'],
} as const;

/**
 * Finds a shared implementation on the signals namespace, including a small set of
 * documented nested barrels so the other agent may export from `loader` directly.
 */
function findSharedFn(root: unknown, names: readonly string[]): SharedProbeFn | null {
  const modules: unknown[] = [root];
  const rootRecord = asUnknownRecord(root);
  if (rootRecord) {
    for (const key of ['sharedProbes', 'sharedProbeLoader', 'probes', 'loader']) {
      const nested = asUnknownRecord(rootRecord[key]);
      if (nested) modules.push(nested);
    }
  }
  for (const mod of modules) {
    const record = asUnknownRecord(mod);
    if (!record) continue;
    for (const name of names) {
      const candidate = record[name];
      if (typeof candidate === 'function') return candidate as SharedProbeFn;
    }
  }
  return null;
}

interface ResolvedSharedProbes {
  webgl: SharedProbeFn | null;
  canvas: SharedProbeFn | null;
  audio: SharedProbeFn | null;
  source: string;
}

let resolvedSharedProbesPromise: Promise<ResolvedSharedProbes> | null = null;

/**
 * Resolves the shared implementations once per page. `getSharedWebGlProbe` is preferred;
 * when only the two lower-level probes are exported they are composed locally with the
 * same shape. A `loadSharedProbes()` bundle export is honoured as a third fallback.
 */
async function resolveSharedProbes(): Promise<ResolvedSharedProbes> {
  if (!resolvedSharedProbesPromise) {
    resolvedSharedProbesPromise = (async (): Promise<ResolvedSharedProbes> => {
      // The shared implementations may live in the public signals barrel or directly in
      // its loader module. Both are static imports (no runtime path resolution), so the
      // default-off path has no extra I/O and nothing can throw at module load.
      const find = (names: readonly string[]): SharedProbeFn | null =>
        findSharedFn(sharedSignalModule, names) ?? findSharedFn(sharedLoaderModule, names);
      let webgl = find(SHARED_PROBE_NAMES.webgl);
      let canvas = find(SHARED_PROBE_NAMES.canvas);
      let audio = find(SHARED_PROBE_NAMES.audio);
      const inspectGpu = find(SHARED_PROBE_NAMES.inspectGpu);
      const auditSurfaces = find(SHARED_PROBE_NAMES.auditSurfaces);

      if (!webgl && inspectGpu && auditSurfaces) {
        webgl = (): unknown => ({
          ...(asUnknownRecord(inspectGpu()) ?? {}),
          surfaceAudit: auditSurfaces(),
        });
      }

      if (!webgl || !canvas || !audio) {
        const loadBundle = find(SHARED_PROBE_NAMES.bundleLoader);
        if (loadBundle) {
          try {
            const bundle = asUnknownRecord(await loadBundle());
            if (bundle) {
              if (!webgl) webgl = findSharedFn(bundle, SHARED_PROBE_NAMES.webgl);
              if (!canvas) canvas = findSharedFn(bundle, SHARED_PROBE_NAMES.canvas);
              if (!audio) audio = findSharedFn(bundle, SHARED_PROBE_NAMES.audio);
            }
          } catch {
            recordSharedProbeReason('shared probe bundle loader threw; using legacy probes');
          }
        }
      }

      const resolved: ResolvedSharedProbes = {
        webgl,
        canvas,
        audio,
        source: webgl || canvas || audio ? 'client/signals' : 'legacy',
      };
      // No shared probe names are exported today: report legacy/available:false explicitly.
      // `enabled` is NEVER latched here — it belongs to the caller's per-identify snapshot.
      lastSharedProbeTelemetry.source = resolved.source;
      lastSharedProbeTelemetry.available = Boolean(webgl || canvas || audio);
      if (!webgl) recordSharedProbeReason('webgl: no shared implementation exported; using legacy probe');
      if (!canvas) recordSharedProbeReason('canvas: no shared implementation exported; using legacy probe');
      if (!audio) recordSharedProbeReason('audio: no shared implementation exported; using legacy probe');
      if (!webgl && !canvas && !audio) {
        recordSharedProbeReason('no shared probe implementations are exported; legacy probes in use');
      }
      return resolved;
    })();
  }
  return resolvedSharedProbesPromise;
}

/** Validates + normalises a shared WebGL probe into the exact legacy contract. */
function coerceSharedWebGlProbe(value: unknown): SharedWebGlProbe | null {
  const record = asUnknownRecord(value);
  const audit = record ? asUnknownRecord(record.surfaceAudit) : null;
  if (
    !record ||
    typeof record.gpuVendor !== 'string' ||
    typeof record.gpuRenderer !== 'string' ||
    typeof record.gpuClass !== 'string' ||
    !audit ||
    !Array.isArray(audit.surfaces)
  ) {
    return null;
  }
  return {
    gpuVendor: record.gpuVendor,
    gpuRenderer: record.gpuRenderer,
    maxTextureSize:
      typeof record.maxTextureSize === 'number' && Number.isFinite(record.maxTextureSize)
        ? record.maxTextureSize
        : 0,
    gpuClass: record.gpuClass,
    softwareRenderer: Boolean(record.softwareRenderer),
    debugExtensionAvailable: Boolean(record.debugExtensionAvailable),
    maskedVendor: typeof record.maskedVendor === 'string' ? record.maskedVendor : 'Unavailable',
    maskedRenderer: typeof record.maskedRenderer === 'string' ? record.maskedRenderer : 'Unavailable',
    unmaskedVendor: typeof record.unmaskedVendor === 'string' ? record.unmaskedVendor : null,
    unmaskedRenderer: typeof record.unmaskedRenderer === 'string' ? record.unmaskedRenderer : null,
    shaderPrecisionProfile:
      typeof record.shaderPrecisionProfile === 'string' ? record.shaderPrecisionProfile : 'unknown',
    surfaceAudit: record.surfaceAudit as WebGlSurfaceAudit,
  };
}

/** Validates + normalises a shared canvas probe into the exact legacy contract. */
function coerceSharedCanvas(value: unknown): CanvasSignatureResult | null {
  const record = asUnknownRecord(value);
  if (!record || typeof record.signature !== 'string') return null;
  return {
    signature: record.signature,
    coarseHash: typeof record.coarseHash === 'string' ? record.coarseHash : null,
    noise: Boolean(record.noise),
  };
}

/** Validates + normalises a shared audio probe. The exact float is passed through verbatim. */
function coerceSharedAudio(value: unknown): AudioSignatureResult | null {
  const record = asUnknownRecord(value);
  if (!record || typeof record.signature !== 'string') return null;
  const stability =
    record.stability === 'stable' || record.stability === 'noisy' || record.stability === 'unavailable'
      ? record.stability
      : 'unavailable';
  return {
    signature: record.signature,
    noise: Boolean(record.noise),
    sum: typeof record.sum === 'number' && Number.isFinite(record.sum) ? record.sum : null,
    renderSums: Array.isArray(record.renderSums) ? (record.renderSums as number[]) : [],
    getChannelDataWrapped: Boolean(record.getChannelDataWrapped),
    copyFromChannelMatches:
      typeof record.copyFromChannelMatches === 'boolean' ? record.copyFromChannelMatches : true,
    silentBufferNonZero: Boolean(record.silentBufferNonZero),
    stability,
    usableForIdentity: Boolean(record.usableForIdentity),
    tamperingInconclusive: Boolean(record.tamperingInconclusive),
    noiseReasons: Array.isArray(record.noiseReasons) ? (record.noiseReasons as string[]) : [],
  };
}

let effectiveWebGlProbePromise: Promise<SharedWebGlProbe> | null = null;

/**
 * Drops the cached WebGL probe result. Canvas/audio re-run on every identify, so a manual
 * refresh must see current WebGL output too instead of the first result frozen for the page.
 */
function invalidateSharedProbeCache(): void {
  effectiveWebGlProbePromise = null;
}

/** Legacy probe when the flag is off; shared probe (cached until a manual refresh) when opted in. */
async function effectiveWebGlProbe(
  enabledSnapshot: boolean = isSharedProbesEnabled()
): Promise<SharedWebGlProbe> {
  if (!enabledSnapshot) return getSharedWebGlProbe();
  const shared = await resolveSharedProbes();
  if (!effectiveWebGlProbePromise) {
    if (!shared.webgl) {
      effectiveWebGlProbePromise = Promise.resolve(getSharedWebGlProbe());
    } else {
      const fn = shared.webgl;
      effectiveWebGlProbePromise = Promise.resolve()
        .then(() => fn())
        .then((value) => {
          const valid = coerceSharedWebGlProbe(value);
          if (!valid) {
            recordSharedProbeReason('webgl: shared payload failed contract validation; using legacy probe');
            return getSharedWebGlProbe();
          }
          return valid;
        })
        .catch(() => {
          recordSharedProbeReason('webgl: shared probe threw; using legacy probe');
          return getSharedWebGlProbe();
        });
    }
  }
  return effectiveWebGlProbePromise;
}

/** Legacy canvas probe when the flag is off; shared probe when opted in and valid. */
async function effectiveCanvas2dSignature(
  enabledSnapshot: boolean = isSharedProbesEnabled()
): Promise<CanvasSignatureResult> {
  if (!enabledSnapshot) return computeCanvas2dSignature();
  const shared = await resolveSharedProbes();
  if (!shared.canvas) return computeCanvas2dSignature();
  try {
    const valid = coerceSharedCanvas(await shared.canvas());
    if (!valid) {
      recordSharedProbeReason('canvas: shared payload failed contract validation; using legacy probe');
      return computeCanvas2dSignature();
    }
    return valid;
  } catch {
    recordSharedProbeReason('canvas: shared probe threw; using legacy probe');
    return computeCanvas2dSignature();
  }
}

/** Legacy audio probe when the flag is off; shared probe when opted in and valid. */
async function effectiveWebAudioSignature(
  enabledSnapshot: boolean = isSharedProbesEnabled()
): Promise<AudioSignatureResult> {
  if (!enabledSnapshot) return computeWebAudioSignature();
  const shared = await resolveSharedProbes();
  if (!shared.audio) return computeWebAudioSignature();
  try {
    const valid = coerceSharedAudio(await shared.audio());
    if (!valid) {
      recordSharedProbeReason('audio: shared payload failed contract validation; using legacy probe');
      return computeWebAudioSignature();
    }
    return valid;
  } catch {
    recordSharedProbeReason('audio: shared probe threw; using legacy probe');
    return computeWebAudioSignature();
  }
}

/**
 * Permission-gated browser geolocation bridge. Reads `navigator.permissions.geolocation`
 * and calls `getCurrentPosition` ONLY when the permission is exactly `granted`. The emitted
 * fix is exclusively browser-derived — an IP/city coordinate is never substituted, and no
 * IP-derived field is ever handed to the proximity resolver.
 */
export interface GrantedGeolocationResult {
  geolocationPermission: string | null;
  grantedGeolocation: GrantedGeolocation | null;
  geolocationAccuracyM: number | null;
  hexProximity: ReturnType<typeof resolveProximity>['proximity'];
}

async function collectGrantedGeolocation(): Promise<GrantedGeolocationResult> {
  const empty: GrantedGeolocationResult = {
    geolocationPermission: null,
    grantedGeolocation: null,
    geolocationAccuracyM: null,
    hexProximity: null,
  };
  try {
    const nav = typeof navigator !== 'undefined' ? navigator : undefined;
    if (!nav) return empty;
    const permissions = (nav as unknown as {
      permissions?: {
        query?: (descriptor: { name: string }) => Promise<{ state?: string }>;
      };
    }).permissions;
    if (!permissions || typeof permissions.query !== 'function') return empty;
    const status = await Promise.race([
      permissions.query({ name: 'geolocation' }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 800)),
    ]);
    const permission = typeof status?.state === 'string' ? status.state : null;
    if (permission !== 'granted' || !nav.geolocation || typeof nav.geolocation.getCurrentPosition !== 'function') {
      return { ...empty, geolocationPermission: permission };
    }
    const position = await Promise.race([
      new Promise<GeolocationPosition>((resolve, reject) => {
        nav.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 2500,
          maximumAge: 30000,
        });
      }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000)),
    ]);
    if (!position) return { ...empty, geolocationPermission: permission };
    const coords = position.coords;
    const lat = typeof coords?.latitude === 'number' && Number.isFinite(coords.latitude) ? coords.latitude : null;
    const lon = typeof coords?.longitude === 'number' && Number.isFinite(coords.longitude) ? coords.longitude : null;
    const accuracyM =
      typeof coords?.accuracy === 'number' && Number.isFinite(coords.accuracy) && coords.accuracy > 0
        ? coords.accuracy
        : null;
    if (lat === null || lon === null) return { ...empty, geolocationPermission: permission };
    const granted: GrantedGeolocation = { lat, lon, accuracyM };
    // The bridge receives NO IP city: proximity can only come from this granted fix.
    const resolved = resolveProximity({ permission, lat, lon, accuracyM });
    return {
      geolocationPermission: permission,
      grantedGeolocation: granted,
      geolocationAccuracyM: accuracyM,
      hexProximity: resolved.proximity,
    };
  } catch {
    return empty;
  }
}

/**
 * Queries public IP, network ISP, and IP timezone directly from the visitor's browser
 * as a fallback/reinforcement hint.
 */
async function collectClientGeoHint(): Promise<ClientGeoHint | null> {
  // 1. Primary: ipwho.is
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2200);
    const res = await fetch('https://ipwho.is/', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as Record<string, unknown>;
      if (data && data.success !== false && typeof data.ip === 'string' && data.ip) {
        const conn = (data.connection as Record<string, unknown>) || {};
        const sec = (data.security as Record<string, unknown>) || {};
        const tzObj = (data.timezone as Record<string, unknown>) || {};
        const rawAsn = conn.asn ? `AS${String(conn.asn).replace(/^AS/i, '')}` : 'Unknown';
        const lat = typeof data.latitude === 'number' && Number.isFinite(data.latitude) ? data.latitude : null;
        const lon = typeof data.longitude === 'number' && Number.isFinite(data.longitude) ? data.longitude : null;
        const ipTz =
          typeof tzObj.id === 'string' && tzObj.id.trim() ? tzObj.id.trim() : 'Unknown';
        return {
          ip: data.ip.trim(),
          city: typeof data.city === 'string' && data.city.trim() ? data.city.trim() : 'Unknown',
          region: typeof data.region === 'string' && data.region.trim() ? data.region.trim() : 'Unknown',
          country: typeof data.country === 'string' && data.country.trim() ? data.country.trim() : 'Unknown',
          countryCode: typeof data.country_code === 'string' ? data.country_code.trim() : '',
          latitude: lat,
          longitude: lon,
          isp: typeof conn.isp === 'string' && conn.isp.trim() ? conn.isp.trim() : 'Unknown',
          org: typeof conn.org === 'string' && conn.org.trim() ? conn.org.trim() : 'Unknown',
          asn: rawAsn,
          timezone: ipTz,
          isVpnOrHosting: Boolean(sec.vpn || sec.proxy || sec.tor || sec.hosting),
        };
      }
    }
  } catch {
    // Fallback to secondary provider
  }

  // 2. Secondary: ipapi.co/json/
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2200);
    const res = await fetch('https://ipapi.co/json/', {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as Record<string, unknown>;
      if (data && !data.error && typeof data.ip === 'string' && data.ip) {
        const orgStr = typeof data.org === 'string' && data.org.trim() ? data.org.trim() : 'Unknown';
        const asnStr = typeof data.asn === 'string' && data.asn.trim() ? data.asn.trim() : 'Unknown';
        const lat = typeof data.latitude === 'number' && Number.isFinite(data.latitude) ? data.latitude : null;
        const lon = typeof data.longitude === 'number' && Number.isFinite(data.longitude) ? data.longitude : null;
        const ipTz =
          typeof data.timezone === 'string' && data.timezone.trim() ? data.timezone.trim() : 'Unknown';
        return {
          ip: data.ip.trim(),
          city: typeof data.city === 'string' && data.city.trim() ? data.city.trim() : 'Unknown',
          region: typeof data.region === 'string' && data.region.trim() ? data.region.trim() : 'Unknown',
          country:
            typeof data.country_name === 'string' && data.country_name.trim()
              ? data.country_name.trim()
              : 'Unknown',
          countryCode: typeof data.country_code === 'string' ? data.country_code.trim() : '',
          latitude: lat,
          longitude: lon,
          isp: orgStr,
          org: orgStr,
          asn: asnStr,
          timezone: ipTz,
          isVpnOrHosting: false,
        };
      }
    }
  } catch {
    // Fallback to tertiary provider
  }

  // 3. Tertiary: freeipapi.com
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2200);
    const res = await fetch('https://freeipapi.com/api/json', {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (res.ok) {
      const data = (await res.json()) as Record<string, unknown>;
      if (data && typeof data.ipAddress === 'string' && data.ipAddress) {
        const orgStr =
          typeof data.asnOrganization === 'string' && data.asnOrganization.trim()
            ? data.asnOrganization.trim()
            : 'Unknown';
        const rawAsn = data.asn ? `AS${String(data.asn).replace(/^AS/i, '')}` : 'Unknown';
        const lat = typeof data.latitude === 'number' && Number.isFinite(data.latitude) ? data.latitude : null;
        const lon = typeof data.longitude === 'number' && Number.isFinite(data.longitude) ? data.longitude : null;
        const tzList = Array.isArray(data.timeZones) ? data.timeZones : [];
        const ipTz =
          typeof tzList[0] === 'string' && tzList[0].trim() ? tzList[0].trim() : 'Unknown';
        return {
          ip: data.ipAddress.trim(),
          city: typeof data.cityName === 'string' && data.cityName.trim() ? data.cityName.trim() : 'Unknown',
          region: typeof data.regionName === 'string' && data.regionName.trim() ? data.regionName.trim() : 'Unknown',
          country: typeof data.countryName === 'string' && data.countryName.trim() ? data.countryName.trim() : 'Unknown',
          countryCode: typeof data.countryCode === 'string' ? data.countryCode.trim() : '',
          latitude: lat,
          longitude: lon,
          isp: orgStr,
          org: orgStr,
          asn: rawAsn,
          timezone: ipTz,
          isVpnOrHosting: Boolean(data.isProxy),
        };
      }
    }
  } catch {
    // Ignore
  }

  return null;
}

/**
 * Touch-capability coherence. A host with no `touchstart` event and no coarse/hover-less
 * pointer cannot honestly report a 10-point multi-touch digitizer: that combination is the
 * signature of an injected `navigator.maxTouchPoints` override or a DevTools device-emulation
 * preset. Genuine touch hosts (including Windows touch laptops, which expose `ontouchstart`
 * even with a fine pointer) keep their reported value. Only multi-touch claims (>= 5) are
 * corrected, so a real single-touch device is never rewritten. Hostile scopes keep the raw
 * value — absence of corroboration is not evidence of a spoof. Never throws.
 */
function coherentMaxTouchPoints(raw: number | null | undefined): number {
  const value = typeof raw === 'number' && Number.isFinite(raw) ? Math.max(0, Math.floor(raw)) : 0;
  if (value === 0 || value < 5) return value;
  try {
    if (typeof window !== 'undefined') {
      const hasTouchEvent = 'ontouchstart' in window;
      const coarsePointer =
        typeof window.matchMedia === 'function'
          ? window.matchMedia('(pointer: coarse)').matches
          : false;
      const hoverNone =
        typeof window.matchMedia === 'function'
          ? window.matchMedia('(hover: none)').matches
          : false;
      if (!hasTouchEvent && !coarsePointer && !hoverNone) return 0;
    }
  } catch {
    // Hostile window proxy: keep the reported value rather than invent evidence.
  }
  return value;
}

export async function collectBrowserDeviceInfo(
  sharedProbesEnabled?: boolean,
  uaChSnapshot: UaChContradiction = activeUaChContradiction
): Promise<BrowserDeviceInfo & ClientRuntimeSignals> {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const runtimeFacts = detectRuntimeFacts(ua);
  // The `(-1).toFixed(-1)` RangeError length is the deterministic engine oracle (51 = V8).
  // A Safari label on a V8 runtime is a spoofed UA claim, never a real Safari browser.
  let jsEngineLength = 0;
  try {
    jsEngineLength = getEngineErrorLength();
  } catch {
    jsEngineLength = 0;
  }
  const v8EnginePresent = jsEngineLength === 51;
  const uaData =
    typeof navigator !== 'undefined'
      ? ((navigator as unknown as { userAgentData?: NavigatorUAData }).userAgentData ?? null)
      : null;

  let highEntropy: {
    fullVersionList?: NavigatorUABrand[];
    platform?: string;
    platformVersion?: string;
    architecture?: string;
    bitness?: string;
    mobile?: boolean;
    model?: string;
    formFactors?: string[];
  } | null = null;

  if (uaData && typeof uaData.getHighEntropyValues === 'function') {
    try {
      highEntropy = await Promise.race([
        uaData.getHighEntropyValues([
          'fullVersionList',
          'platform',
          'platformVersion',
          'architecture',
          'bitness',
          'mobile',
          'model',
          'formFactors',
        ]),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 2000)),
      ]);
    } catch {
      highEntropy = null;
    }
  }

  let browser = 'Unknown';
  // The same forged-major filter used for the published UA-CH mirror runs here, so an
  // implausible brand version can never become the human-readable browser label either.
  const versionList =
    sanitizeUaChBrands(
      highEntropy?.fullVersionList || uaData?.brands || [],
      ua,
      'browserDevice',
      uaChSnapshot
    ) || [];

  let isBrave = false;
  try {
    const navBrave = navigator as unknown as { brave?: { isBrave?: () => Promise<boolean> } };
    if (navBrave.brave && typeof navBrave.brave.isBrave === 'function') {
      isBrave = Boolean(await navBrave.brave.isBrave());
    }
  } catch {
    isBrave = false;
  }

  const findBrand = (pattern: RegExp) => versionList.find((b) => pattern.test(b.brand));

  const edgeBrand = findBrand(/Microsoft Edge|Edge/i);
  const operaBrand = findBrand(/Opera|OPR/i);
  const vivaldiBrand = findBrand(/Vivaldi/i);
  const braveBrand = findBrand(/Brave/i);
  const samsungBrand = findBrand(/Samsung/i);
  const chromeBrand = findBrand(/Chrome|Chromium/i);

  const edgUa = ua.match(/Edg(?:e|A|iOS)?\/([\d.]+)/);
  const oprUa = ua.match(/(?:OPR|Opera)\/([\d.]+)/);
  const vivaldiUa = ua.match(/Vivaldi\/([\d.]+)/);
  const samsungUa = ua.match(/SamsungBrowser\/([\d.]+)/);
  const firefoxUa = ua.match(/(?:Firefox|FxiOS)\/([\d.]+)/);
  const criosUa = ua.match(/CriOS\/([\d.]+)/);
  const chromeUa = ua.match(/Chrome\/([\d.]+)/);
  const safariUa = ua.match(/Version\/([\d.]+).*Safari/);

  if (runtimeFacts.electron) {
    // Electron's UA contains a `Chrome/<ver>` token for the embedded engine. The Electron
    // token (or process.versions.electron) is authoritative: label the runtime, not Chromium.
    const ver = ua.match(/Electron\/([\d.]+)/i)?.[1] || runtimeFacts.electronVersion;
    browser = ver ? `Electron ${ver}` : 'Electron';
  } else if (isBrave || braveBrand) {
    const ver = braveBrand?.version || (chromeUa ? chromeUa[1] : '');
    browser = ver ? `Brave ${ver}` : 'Brave';
  } else if (detectInAppBrowser(ua)) {
    browser = detectInAppBrowser(ua) as string;
  } else if (edgeBrand || edgUa) {
    const ver = edgUa ? edgUa[1] : edgeBrand?.version || '';
    browser = ver ? `Microsoft Edge ${ver}` : 'Microsoft Edge';
  } else if (operaBrand || oprUa) {
    const ver = oprUa ? oprUa[1] : operaBrand?.version || '';
    browser = ver ? `Opera ${ver}` : 'Opera';
  } else if (vivaldiBrand || vivaldiUa) {
    const ver = vivaldiUa ? vivaldiUa[1] : vivaldiBrand?.version || '';
    browser = ver ? `Vivaldi ${ver}` : 'Vivaldi';
  } else if (samsungBrand || samsungUa) {
    const ver = samsungUa ? samsungUa[1] : samsungBrand?.version || '';
    browser = ver ? `Samsung Internet ${ver}` : 'Samsung Internet';
  } else if (firefoxUa) {
    browser = `Firefox ${firefoxUa[1]}`;
  } else if (criosUa) {
    browser = `Chrome ${criosUa[1]}`;
  } else if (chromeBrand || chromeUa) {
    const ver = chromeUa ? chromeUa[1] : chromeBrand?.version || '';
    browser = ver ? `Chrome ${ver}` : 'Chrome';
  } else if (safariUa && !/Chrome|Chromium|Edg|OPR/i.test(ua) && !v8EnginePresent) {
    // A Safari/Version UA token on a V8 runtime is a spoofed claim, not a Safari browser.
    // The engine oracle (toFixed RangeError length) is independent of the forgeable UA.
    browser = `Safari ${safariUa[1]}`;
  }

  let os = 'Unknown';
  // iOS 26 froze the legacy `CPU iPhone OS 18_7 like Mac OS X` token while
  // `Version/26.x` carries the real OS, so compare majors and keep the most
  // precise candidate instead of trusting the frozen token.
  const resolveIosVersion = (): string => {
    const candidates: string[] = [];
    const fromUa = ua.match(/(?:CPU (?:iPhone |iPad )?OS|OS) ([\d_]+) like Mac OS X/)?.[1];
    if (fromUa) candidates.push(fromUa.replace(/_/g, '.'));
    const fromVersion = ua.match(/Version\/([\d.]+)/)?.[1];
    if (fromVersion) candidates.push(fromVersion);
    if (/^\d+/.test(hintPlatformVersion)) {
      const hinted = hintPlatformVersion.split('.').slice(0, 3).join('.');
      if (hinted) candidates.push(hinted);
    }
    if (!candidates.length) return '';
    return candidates
      .map((value) => {
        const parts = value.split('.').map((part) => parseInt(part, 10));
        return { value, parts, major: Number.isNaN(parts[0]) ? 0 : parts[0] };
      })
      .sort((a, b) => b.major - a.major || b.parts.length - a.parts.length)
      .map((entry) => entry.value.replace(/\.$/, ''))[0];
  };
  // Coherence: a no-touch host cannot honestly report a 10-point digitizer. This prevents a
  // forged multi-touch claim from manufacturing an iPadOS label or a fake device-gate input.
  const maxTouchPoints = coherentMaxTouchPoints(
    typeof navigator !== 'undefined' ? Number(navigator.maxTouchPoints ?? 0) : 0
  );
  const hintPlatform = highEntropy?.platform || uaData?.platform || '';
  const hintPlatformVersion = highEntropy?.platformVersion || '';

  if (/Windows/i.test(hintPlatform) || /Windows NT/i.test(ua)) {
    os = 'Windows';
    if (hintPlatformVersion) {
      const majorBuild = parseInt(hintPlatformVersion.split('.')[0], 10);
      if (!Number.isNaN(majorBuild) && majorBuild > 0) {
        os = majorBuild >= 13 ? 'Windows 11' : 'Windows 10';
      }
    }
  } else if (/CrOS/i.test(ua) || /Chrome OS|ChromeOS/i.test(hintPlatform)) {
    os = 'ChromeOS';
  } else if (/Android/i.test(hintPlatform) || /Android/i.test(ua)) {
    const androidVersion =
      hintPlatformVersion && /^\d+/.test(hintPlatformVersion)
        ? hintPlatformVersion.split('.')[0]
        : (ua.match(/Android ([\d.]+)/)?.[1] ?? '');
    os = androidVersion ? `Android ${androidVersion}` : 'Android';
  } else if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && maxTouchPoints > 2)) {
    const iosVersion = resolveIosVersion();
    os = iosVersion ? `iPadOS ${iosVersion}` : 'iPadOS';
  } else if (/iPhone|iPod/i.test(ua) || /iOS/i.test(hintPlatform)) {
    const iosVersion = resolveIosVersion();
    os = iosVersion ? `iOS ${iosVersion}` : 'iOS';
  } else if (/macOS|Mac OS/i.test(hintPlatform) || /Macintosh|Mac OS X/i.test(ua)) {
    if (hintPlatformVersion) {
      const parts = hintPlatformVersion.split('.');
      const major = parseInt(parts[0], 10);
      if (!Number.isNaN(major) && major >= 11) {
        os = `macOS ${parts.slice(0, 2).join('.')}`;
      } else {
        os = 'macOS';
      }
    } else {
      os = 'macOS';
    }
  } else if (/Linux/i.test(hintPlatform) || /Linux/i.test(ua)) {
    os = 'Linux';
  }

  const rawPlatform = hintPlatform || (typeof navigator !== 'undefined' ? navigator.platform : '');
  const platform = rawPlatform && rawPlatform.trim() ? rawPlatform.trim() : 'Unavailable';

  // --- Genuine physical-device gate -------------------------------------------------
  // Viewport width alone is never a signal. The gate requires the platform, CPU
  // architecture, GPU silicon and finger input to agree with the User-Agent, so a
  // resized window or a DevTools device preset can never turn a desktop into a phone.
  const navPlatform =
    typeof navigator !== 'undefined' && typeof navigator.platform === 'string'
      ? navigator.platform
      : '';
  const gateTouchPoints = coherentMaxTouchPoints(
    typeof navigator !== 'undefined' ? Number(navigator.maxTouchPoints ?? 0) : 0
  );
  const pointerCoarse =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false;
  const hoverNone =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(hover: none)').matches
      : false;
  const hasTouchEvent =
    typeof window !== 'undefined' && 'ontouchstart' in window;
  const viewportWidth =
    typeof window !== 'undefined' ? Number(window.innerWidth) || 0 : 0;
  // FP_SHARED_PROBES off (default) calls the exact legacy probe; opt-in routes through
  // the single shared implementation. The gate reads the same shape either way, using
  // the flag snapshot taken once by the caller for this identify.
  const gpuProbe = await effectiveWebGlProbe(sharedProbesEnabled);
  const pcLock = getPcLock();

  const deviceGate: DeviceGateResult = classifyGenuineDevice({
    ua,
    platform: navPlatform,
    architecture: highEntropy?.architecture,
    mobileHint: highEntropy?.mobile ?? uaData?.mobile,
    formFactors: highEntropy?.formFactors,
    gpuVendor: gpuProbe.gpuVendor,
    gpuRenderer: gpuProbe.gpuRenderer,
    maxTouchPoints: gateTouchPoints,
    pointerCoarse,
    hoverNone,
    hasTouchEvent,
    viewportWidth,
    pcLocked: pcLock !== null,
  });

  const deviceType: BrowserDeviceInfo['deviceType'] =
    typeof navigator === 'undefined'
      ? 'Unknown'
      : deviceGate.kind === 'mobile'
      ? 'Mobile'
      : deviceGate.kind === 'tablet'
      ? 'Tablet'
      : 'Desktop';

  // Persist the desktop lock on genuinely desktop hardware; flush stale snapshots
  // on a genuine handheld. A valid PC lock survives DevTools emulation.
  try {
    if (typeof window !== 'undefined') {
      if (deviceGate.kind === 'pc') {
        savePcLock({ deviceLabel: os, browserName: browser }, false);
      } else if (deviceGate.genuineMobile) {
        releaseNonPcLock();
      }
    }
  } catch {
    // Storage blocked: classification still stands for this visit.
  }

  // --- Exact phone-model resolution (mobile only) -----------------------------------
  // High-entropy `model` first; Android UA Build token as the fallback for browsers
  // that do not expose Client Hints (Firefox Android, in-app WebViews, Samsung Internet).
  let reportedModel = '';
  if (deviceGate.kind === 'mobile') {
    const hintModel =
      typeof highEntropy?.model === 'string' ? highEntropy.model.trim() : '';
    if (hintModel && !/^(k|unknown)$/i.test(hintModel)) {
      reportedModel = hintModel;
    } else if (/Android/i.test(ua)) {
      reportedModel = extractAndroidModelFromUA(ua);
    }
  }

  let phoneBrand = '';
  let phoneModel = '';
  let phoneModelCode = '';
  let phoneDeviceCode = '';
  let phoneDisplayLabel = '';

  if (deviceGate.kind === 'mobile') {
    if (/iPhone|iPod/i.test(ua)) {
      phoneBrand = 'Apple';
      phoneModel = 'Apple iPhone';
      phoneDisplayLabel = 'Apple iPhone';
    } else if (reportedModel) {
      try {
        // Lazy chunk: desktop visitors never download the 37k-entry catalog.
        const { resolvePhoneModel, formatPhoneLabel, formatPhoneDisplayLabel } =
          await import('./phoneModel');
        const entry = resolvePhoneModel(reportedModel);
        if (entry) {
          phoneBrand = entry.retailBrand;
          phoneModel = formatPhoneLabel(entry);
          phoneModelCode = entry.modelCode;
          phoneDeviceCode = entry.deviceCode;
          phoneDisplayLabel = formatPhoneDisplayLabel(entry);
        } else {
          phoneModel = reportedModel;
          phoneModelCode = reportedModel;
          phoneDisplayLabel = reportedModel;
        }
      } catch {
        phoneModel = reportedModel;
        phoneModelCode = reportedModel;
        phoneDisplayLabel = reportedModel;
      }
    } else {
      // No model is exposed at all (Tor Browser strips it from the reduced UA and
      // Firefox has no UA-CH). Show the honest OS-level label instead of inventing
      // a handset name: "Android 14 Smartphone" is still more useful than "Mobile".
      phoneModel = `${os} Smartphone`;
      phoneDisplayLabel = `${os} Smartphone`;
    }
  }

  const sw = typeof window !== 'undefined' && window.screen ? Number(window.screen.width) : 0;
  const sh = typeof window !== 'undefined' && window.screen ? Number(window.screen.height) : 0;
  const viewportHeight = typeof window !== 'undefined' ? Number(window.innerHeight) || 0 : 0;
  // Mobile emulation presets sometimes expose the screen axes in device-height order while the
  // viewport is unambiguously portrait. Normalize ONLY that disagreement to width x height;
  // a genuine landscape or portrait screen is published verbatim.
  const mobileAxesSwapped =
    deviceGate.kind === 'mobile' &&
    sw > sh &&
    viewportWidth > 0 &&
    viewportHeight > 0 &&
    viewportWidth < viewportHeight;
  const screenResolution =
    sw > 0 && sh > 0
      ? `${mobileAxesSwapped ? sh : sw} x ${mobileAxesSwapped ? sw : sh}`
      : 'Unavailable';

  const dpr = typeof window !== 'undefined' ? Number(window.devicePixelRatio) : NaN;
  const pixelRatio = !Number.isNaN(dpr) && dpr > 0 ? `${Number(dpr.toFixed(2))}x` : 'Unavailable';

  const language =
    typeof navigator !== 'undefined' && navigator.language && navigator.language.trim()
      ? navigator.language.trim()
      : 'Unavailable';

  let timezone = 'Unavailable';
  try {
    const resolvedTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (resolvedTz && resolvedTz.trim()) {
      timezone = resolvedTz.trim();
    }
  } catch {
    timezone = 'Unavailable';
  }

  // Attach the storage-physics verdict to the device-info object as well, so any
  // consumer that only reads browserDevice still sees the incognito aliases.
  const incognitoVerdict = await detectIncognitoMode();
  const emittedIncognitoDiagnostics = diagnosticsForEmission(incognitoVerdict);

  return {
    browser,
    os,
    deviceType,
    platform,
    screenResolution,
    pixelRatio,
    language,
    timezone,
    /* Additive runtime provenance — Electron is never labelled Chromium. */
    runtime: runtimeFacts.runtime,
    host_app: runtimeFacts.host_app,
    client_type: runtimeFacts.client_type,
    deviceKind: deviceGate.kind,
    genuineMobile: deviceGate.genuineMobile,
    devtoolsDeviceEmulation: deviceGate.devtoolsDeviceEmulation,
    reportedModel: reportedModel || undefined,
    phoneBrand: phoneBrand || undefined,
    phoneModel: phoneModel || undefined,
    phoneModelCode: phoneModelCode || undefined,
    phoneDeviceCode: phoneDeviceCode || undefined,
    phoneDisplayLabel: phoneDisplayLabel || undefined,
    incognito: incognitoVerdict.isPrivate,
    isIncognito: incognitoVerdict.isPrivate,
    privateMode: incognitoVerdict.isPrivate,
    incognitoMethod: incognitoVerdict.method,
    idbDurabilityRatio: incognitoVerdict.idbDurabilityRatio,
    opfsFlushMs: incognitoVerdict.opfsFlushMs,
    ...(emittedIncognitoDiagnostics ? { diagnostics: emittedIncognitoDiagnostics } : {}),
  };
}

/**
 * UA-CH values posted alongside the identify payload.
 *
 * Low-entropy values (`brands`, `mobile`, `platform`) are always available from
 * `navigator.userAgentData`. High-entropy values are requested per identify and raced
 * against a 1.5 s budget: a browser that never answers must not hold up the request,
 * so the caller always receives whatever the low-entropy layer already knew.
 * Never throws.
 */
export interface ClientHintsPayload {
  brands?: Array<{ brand: string; version: string }>;
  fullVersionList?: Array<{ brand: string; version: string }>;
  platform?: string;
  platformVersion?: string;
  architecture?: string;
  bitness?: string;
  model?: string;
  mobile?: boolean;
}

let clientHintsInFlight: Promise<ClientHintsPayload | null> | null = null;
/** Snapshot that produced the cached hints, carried forward on a manual refresh. */
let clientHintsContradiction: UaChContradiction | null = null;

async function collectClientHintsUncached(
  uaChSnapshot: UaChContradiction
): Promise<ClientHintsPayload | null> {
  if (typeof navigator === 'undefined') return null;
  const uaData = (navigator as unknown as { userAgentData?: NavigatorUAData }).userAgentData;
  if (!uaData) return null;
  let jsUa = '';
  try {
    jsUa = navigator.userAgent || '';
  } catch {
    jsUa = '';
  }

  const lowEntropy: ClientHintsPayload = {
    brands: sanitizeUaChBrands(
      Array.isArray(uaData.brands)
        ? uaData.brands.map((entry) => ({ brand: entry.brand, version: entry.version }))
        : undefined,
      jsUa,
      'brands',
      uaChSnapshot
    ),
    mobile: typeof uaData.mobile === 'boolean' ? uaData.mobile : undefined,
    platform: typeof uaData.platform === 'string' ? uaData.platform : undefined,
  };

  if (typeof uaData.getHighEntropyValues !== 'function') return lowEntropy;

  try {
    const highEntropy = await Promise.race([
      uaData.getHighEntropyValues([
        'fullVersionList',
        'platform',
        'platformVersion',
        'architecture',
        'bitness',
        'model',
        'uaFullVersion',
      ]),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500)),
    ]);
    if (!highEntropy) return lowEntropy;
    return {
      ...lowEntropy,
      // A forged major (e.g. Chrome/999.0.0.0) is dropped here so the server can never
      // publish it as a trusted browser version. The claim is recorded as contradiction
      // evidence by `sanitizeUaChBrands` and surfaced through the tampering state.
      fullVersionList: sanitizeUaChBrands(
        Array.isArray(highEntropy.fullVersionList)
          ? highEntropy.fullVersionList.map((entry) => ({
              brand: entry.brand,
              version: entry.version,
            }))
          : undefined,
        jsUa,
        'fullVersionList',
        uaChSnapshot
      ),
      platform: highEntropy.platform || lowEntropy.platform,
      platformVersion: highEntropy.platformVersion || undefined,
      architecture: highEntropy.architecture || undefined,
      bitness: highEntropy.bitness || undefined,
      model: highEntropy.model || undefined,
    };
  } catch {
    return lowEntropy;
  }
}

/**
 * Shared, cached UA-CH probe. The same promise backs the identify payload and any
 * later caller, so a single identify never asks the browser twice.
 */
export function collectClientHints(
  uaChSnapshot: UaChContradiction = activeUaChContradiction
): Promise<ClientHintsPayload | null> {
  if (!clientHintsInFlight) {
    clientHintsContradiction = uaChSnapshot;
    clientHintsInFlight = collectClientHintsUncached(uaChSnapshot).catch(() => null);
  } else if (clientHintsContradiction && clientHintsContradiction !== uaChSnapshot) {
    // The cached hint values are reused by this identify, so their observation belongs
    // to this call's snapshot. No stale state survives into a later, different snapshot.
    for (const reason of clientHintsContradiction.reasons) {
      if (!uaChSnapshot.reasons.includes(reason)) uaChSnapshot.reasons.push(reason);
    }
    if (clientHintsContradiction.detected) uaChSnapshot.detected = true;
  }
  return clientHintsInFlight;
}

/* -------------------------------------------------------------------------- */
/* UA-CH claim sanity — a forged brand major is contradiction evidence, never   */
/* a trusted browser version.                                                   */
/* -------------------------------------------------------------------------- */

/** Chrome's major advances a handful of times per year: 999 can never be genuine. */
const MAX_PLAUSIBLE_BROWSER_MAJOR = 300;
/** Even a fast-forwarded UA is never twenty majors behind its own JS navigator. */
const UA_MAJOR_TOLERANCE = 20;

/** Browser major declared by the page's own `navigator.userAgent` (the JS side of the pair). */
function jsBrowserMajor(ua: string): number | null {
  const match = ua.match(
    /\b(?:Chrome|CriOS|Chromium|Edg(?:e|A|iOS)?|OPR|Firefox|FxiOS|Version)\/([\d]+)/i
  );
  if (!match) return null;
  const major = Number.parseInt(match[1], 10);
  return Number.isFinite(major) && major > 0 ? major : null;
}

function uaChBrandIsForged(brand: string, version: string, ua: string): boolean {
  const major = Number.parseInt(String(version).split('.')[0], 10);
  if (!Number.isFinite(major) || major <= 0) return false;
  if (major > MAX_PLAUSIBLE_BROWSER_MAJOR) return true;
  const uaMajor = jsBrowserMajor(ua);
  return uaMajor !== null && major > uaMajor + UA_MAJOR_TOLERANCE;
}

/** Per-identify contradiction snapshot — never carried over into a manual refresh. */
interface UaChContradiction {
  detected: boolean;
  reasons: string[];
}

function newUaChContradictionSnapshot(): UaChContradiction {
  return { detected: false, reasons: [] };
}

/** The snapshot belonging to the current identify call (read-only mirror consumers). */
let activeUaChContradiction: UaChContradiction = newUaChContradictionSnapshot();

export function getUaChContradiction(): { detected: boolean; reasons: string[] } {
  return { detected: activeUaChContradiction.detected, reasons: [...activeUaChContradiction.reasons] };
}

/**
 * Drops implausible UA-CH brand entries before they can be published as a trusted
 * `browser_details` version. The dropped claim is recorded as an existing tampering /
 * contradiction reason instead. Never throws; an empty list becomes `undefined`.
 * The snapshot argument scopes observations to ONE identify call.
 */
function sanitizeUaChBrands<T extends { brand: string; version: string }>(
  list: T[] | undefined | null,
  ua: string,
  source: string,
  snapshot: UaChContradiction = activeUaChContradiction
): T[] | undefined {
  if (!Array.isArray(list)) return undefined;
  const kept: T[] = [];
  for (const entry of list) {
    if (!entry || typeof entry.brand !== 'string' || typeof entry.version !== 'string') continue;
    if (uaChBrandIsForged(entry.brand, entry.version, ua)) {
      const reason = `UA-CH ${entry.brand}/${entry.version} contradicts the JS User-Agent (${source})`;
      if (!snapshot.reasons.includes(reason)) {
        snapshot.reasons.push(reason);
      }
      snapshot.detected = true;
      continue;
    }
    kept.push(entry);
  }
  return kept.length > 0 ? kept : undefined;
}

/**
 * Low-volatility structural anchors for the hardware id seed. Font metrics are measured
 * in the same isolated 16px iframe contract used by the rest of the app, and the math
 * anchor is a fixed transcendentals vector. Neither drifts under canvas farbling, GPU
 * renderer spoofing, resize, touch toggles or UA swaps. Never throws.
 */
function stableStructuralAnchors(): { fontMetric: string; mathAnchor: string } {
  let fontMetric = 'na';
  try {
    const measurer = createIsolatedFontMeasurer();
    if (measurer) {
      const widths = [
        measurer.width(FONT_MEASURE_TEST_STRING, 'sans-serif'),
        measurer.width(FONT_MEASURE_TEST_STRING, 'serif'),
        measurer.width(FONT_MEASURE_TEST_STRING, 'monospace'),
      ];
      measurer.dispose();
      if (widths.every((value) => Number.isFinite(value))) {
        fontMetric = widths.map((value) => Math.round(value)).join('/');
      }
    }
  } catch {
    // Keep the neutral fallback; a blocked iframe must not split a visitor.
  }
  let mathAnchor = 'na';
  try {
    mathAnchor = [Math.tanh(0.8), Math.sin(1.2345), Math.log(123.456)]
      .map((value) => value.toFixed(12))
      .join('/');
  } catch {
    // Keep the neutral fallback.
  }
  return { fontMetric, mathAnchor };
}

/**
 * Collects native Hardware & Rendering Entropy and computes a deterministic Stateless
 * Hardware ID (`hwid_<20_hex_chars>`) using SHA-256.
 */
export async function collectHardwareSignals(
  browserDevice: BrowserDeviceInfo,
  sharedProbesEnabledSnapshot?: boolean
): Promise<
  HardwareSignals & {
    gpuClass: string;
    gpuObservation: GpuObservation;
    shaderPrecisionProfile: string;
    renderer_reported_unverified?: string | null;
    gpuSurfaceAudit?: WebGlSurfaceAudit;
    /** Additive, flag-gated routing telemetry. Absolutely no decision path reads this. */
    sharedProbeTelemetry?: SharedProbeTelemetry;
  }
> {
  // Snapshot the flag ONCE for this call: probes, telemetry `enabled` and the emission gate
  // all use the same value. Reasons start empty for every identify (no latching).
  const sharedProbesEnabled =
    sharedProbesEnabledSnapshot ?? isSharedProbesEnabled();
  beginSharedProbeTelemetry(sharedProbesEnabled);
  const [
    {
      gpuVendor,
      gpuRenderer,
      maxTextureSize,
      gpuClass,
      softwareRenderer,
      debugExtensionAvailable,
      maskedVendor,
      maskedRenderer,
      unmaskedVendor,
      unmaskedRenderer,
      shaderPrecisionProfile,
      surfaceAudit,
    },
    canvas,
    audio,
  ] =
    await Promise.all([
      effectiveWebGlProbe(sharedProbesEnabled),
      effectiveCanvas2dSignature(sharedProbesEnabled),
      effectiveWebAudioSignature(sharedProbesEnabled),
    ]);
  const canvasHash = canvas.signature;
  const audioHash = audio.signature;

  const nav = typeof navigator !== 'undefined' ? navigator : undefined;
  const rawCores = nav && typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : null;
  const cpuCores = rawCores && rawCores > 0 ? rawCores : null;

  const rawMem =
    nav && typeof (nav as unknown as { deviceMemory?: number }).deviceMemory === 'number'
      ? (nav as unknown as { deviceMemory: number }).deviceMemory
      : null;
  const deviceMemoryGb = rawMem && rawMem > 0 ? rawMem : null;

  const colorDepth =
    typeof window !== 'undefined' && window.screen && typeof window.screen.colorDepth === 'number'
      ? window.screen.colorDepth
      : 24;

  const maxTouchPoints = coherentMaxTouchPoints(
    nav && typeof nav.maxTouchPoints === 'number' ? nav.maxTouchPoints : 0
  );

  let hdrSupported = false;
  let colorGamut: HardwareSignals['colorGamut'] = 'sRGB';
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    try {
      hdrSupported = Boolean(window.matchMedia('(dynamic-range: high)').matches);
      if (window.matchMedia('(color-gamut: rec2020)').matches) {
        colorGamut = 'Rec2020';
      } else if (window.matchMedia('(color-gamut: p3)').matches) {
        colorGamut = 'P3';
      }
    } catch {
      // Ignore matchMedia error
    }
  }

  // UA-CH is a *claim* now. It is kept beside the silicon truth for the mismatch flag,
  // but it no longer anchors the hardware id (a device preset can rewrite it freely).
  let claimedArchitecture = '';
  let claimedBitness = '';
  const uaData =
    nav ? ((nav as unknown as { userAgentData?: NavigatorUAData }).userAgentData ?? null) : null;
  if (uaData && typeof uaData.getHighEntropyValues === 'function') {
    try {
      const entropy = await Promise.race([
        uaData.getHighEntropyValues(['architecture', 'bitness']),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 120)),
      ]);
      if (entropy?.architecture) {
        claimedBitness = entropy.bitness || '';
        claimedArchitecture = entropy.bitness
          ? `${entropy.architecture} (${entropy.bitness}-bit)`
          : entropy.architecture;
      }
    } catch {
      // Keep the empty claim; silicon truth still resolves.
    }
  }

  // Silicon-grounded truth: WebGL silicon family or UA-CH/platform consensus. The NaN
  // sign-bit probe is telemetry only and can never anchor architecture or create a mismatch.
  const truth = resolveHardwareTruth({
    gpuVendor,
    gpuRenderer,
    claimedArchitecture,
    claimedBitness,
    claimedPlatform: browserDevice.platform,
    softwareRenderer,
    claimedOs: browserDevice.os,
    userAgent: (() => {
      try {
        return typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
      } catch {
        return '';
      }
    })(),
  });
  const architecture = truth.architecture;

  // Hardware-id seed — RE-BASIS v2 (S15/S04/S05), anchored ONLY on non-volatile structural
  // entropy that phone-emulation spoofed getters cannot move:
  //  - coarse GPU capability class (texture size / shader precision / extension count),
  //    NOT the spoofable vendor/renderer strings
  //  - colour depth / gamut / HDR (display capability, not window geometry)
  //  - 8x8 quantized canvas digest (farbling-tolerant), isolated font metrics and a fixed
  //    transcendental math anchor
  // REMOVED in the v2 re-basis (one-time hardware_id rotation is approved and intended):
  //  navigator.hardwareConcurrency (cpuCores) and the deviceMemory bucket — trivially
  //  spoofable navigator getters that polluted the hash under emulation. The un-farbled
  //  audio anchor, WebGL shaderPrecisionProfile + invariant limits and math/engine-bound
  //  signals stay anchored in their own digest families, not here.
  // Still EXCLUDED: raw canvas SHA-256, ANY audio-derived value (float, hash or stability
  // class — a per-render noise flip must never rotate the hardware id), raw GPU strings,
  // the resolved architecture (a UA-CH/platform claim), screen size, DPR, UA and touch.
  // An unseen post-rotation hardware hash resolves as an honest cold start downstream.
  const { fontMetric, mathAnchor } = stableStructuralAnchors();
  // Coarse digest is ALWAYS preferred over the exact canvas SHA-256 for the seed/matching;
  // this is the farbling-tolerant anchor used when canvasNoise/audioNoise flags are set.
  const coarseCanvas = canvas.coarseHash ?? 'na';
  const audioClass = audioStabilityClass(audio); // telemetry only — never a seed input
  const fingerprintSeed = [
    gpuClass,
    String(colorDepth),
    colorGamut,
    hdrSupported ? 'hdr' : 'sdr',
    coarseCanvas,
    fontMetric,
    mathAnchor,
  ].join('||');

  const fullDigest = await sha256Hex(fingerprintSeed);
  const hardwareId = `hwid_${fullDigest.slice(0, 20)}`;

  try {
    localStorage.setItem(STORAGE_KEYS.HARDWARE_ID, hardwareId);
  } catch {
    // Ignore storage block
  }

  // The GPU truth resolver is the ONLY place allowed to say "hardware". It requires an
  // actual unmasked manufacturer identifier and rejects stealth templates / masking. The
  // per-surface honesty guard additionally refuses a hardware verdict when surfaces disagree,
  // a raw UNMASKED_* enum answered before enablement, or the "unmasked" value is a generic mask.
  const uaForGpuTruth =
    typeof navigator !== 'undefined' && typeof navigator.userAgent === 'string'
      ? navigator.userAgent
      : '';
  // Platform persona for the GPU-truth claimed-vs-observed contradiction rules (a renderer
  // family that cannot exist on the claimed OS is a spoofed_suspect, never taken as fact).
  const gpuPlatformPersona = /Windows/i.test(uaForGpuTruth)
    ? 'windows'
    : /iPhone|iPad/i.test(uaForGpuTruth)
    ? 'ios'
    : /Macintosh|Mac OS X/i.test(uaForGpuTruth)
    ? 'macos'
    : /Android/i.test(uaForGpuTruth)
    ? 'android'
    : /Linux|X11/i.test(uaForGpuTruth)
    ? 'linux'
    : '';
  const gpuTruthEvaluated = resolveGpuTruthState({
    vendor: maskedVendor,
    renderer: maskedRenderer,
    unmaskedVendor,
    unmaskedRenderer,
    debugExtensionAvailable,
    shaderPrecisionProfile,
    claimedPlatformOs: gpuPlatformPersona || undefined,
    privacyHardened: isPrivacyHardenedRuntime(uaForGpuTruth, false),
  });
  const gpuTruth = applyGpuSurfaceHonestyGuard(gpuTruthEvaluated, surfaceAudit);

  // Four-state GPU observation from explicit identifiers only (canonical resolver in
  // specInvariants.ts). A masked/unavailable extension is NEVER promoted to VM/software proof,
  // and SwiftShader maps to `software_or_virtual` without setting any VM verdict. If the truth
  // verdict is unreliable, a `hardware_visible` string claim is demoted so observation and truth
  // can never contradict each other — the shared probe guarantees both read the same surfaces.
  const observedGpu = resolveGpuObservation(gpuVendor, gpuRenderer, gpuClass);
  const gpuObservation: GpuObservation =
    observedGpu === 'hardware_visible' && gpuTruth.answerUnreliable
      ? gpuClass && gpuClass !== 'na'
        ? 'masked_by_privacy'
        : 'observation_unavailable'
      : observedGpu;

  // P0-3/1-2: when no surface yielded a verified, unmasked hardware identity, the only renderer
  // we have is a spoofable WebGL getParameter string. Expose it under an explicitly UNVERIFIED
  // name so no consumer can mistake it for a physical-GPU claim. Telemetry only: this field is
  // never a hardware-id seed input and never touches a digest or the 0-10 headline.
  const verifiedUnmaskedIdentity =
    debugExtensionAvailable &&
    !surfaceAudit.divergence &&
    !surfaceAudit.surfaces.some((s) => s.rawEnumTell === true) &&
    [unmaskedVendor, unmaskedRenderer].some(
      (value) => classifyGpuStringValue(value ?? null) === 'HARDWARE_CLAIMING'
    );
  const rendererReportedUnverified =
    !verifiedUnmaskedIdentity && typeof gpuRenderer === 'string' && gpuRenderer.trim()
      ? gpuRenderer.trim()
      : null;

  return {
    hardwareId,
    gpuVendor,
    gpuRenderer,
    maxTextureSize,
    gpuClass,
    gpuObservation,
    gpuTruth,
    // Capability-derived profile (additive) — forwarded to the shadow tampering-lies resolver.
    shaderPrecisionProfile,
    // Additive per-surface audit: literal states, string classes and any divergence.
    gpuSurfaceAudit: surfaceAudit,
    ...(rendererReportedUnverified
      ? { renderer_reported_unverified: rendererReportedUnverified }
      : {}),
    debugExtensionAvailable,
    maskedVendor: maskedVendor ?? undefined,
    maskedRenderer: maskedRenderer ?? undefined,
    unmaskedVendor: unmaskedVendor ?? undefined,
    unmaskedRenderer: unmaskedRenderer ?? undefined,
    canvasHash,
    audioHash,
    cpuCores,
    deviceMemoryGb,
    colorDepth,
    maxTouchPoints,
    hdrSupported,
    colorGamut,
    architecture,
    architectureSource: truth.architectureSource,
    claimedArchitecture: truth.claimedArchitecture,
    archUaMismatch: truth.archUaMismatch,
    osUaMismatch: truth.osUaMismatch,
    hostOs: truth.hostOs,
    engine: truth.engine,
    engineErrorLength: truth.engineErrorLength,
    gpuArchFamily: truth.gpuArchFamily,
    canvasNoise: canvas.noise,
    audioNoise: audio.noise,
    canvasCoarseHash: canvas.coarseHash,
    audioSum: audio.sum,
    audioStabilityClass: audioClass,
    audioUsableForIdentity: audio.usableForIdentity,
    audioNoiseReasons: audio.noiseReasons,
    audioTamperingInconclusive: audio.tamperingInconclusive,
    // Additive telemetry ONLY, keyed off the snapshot taken at the start of this call, so
    // the default-off payload (keys, digests, scores, verdicts) remains byte-identical and
    // `enabled` can never latch true or be re-read after the probes ran.
    ...(sharedProbesEnabled
      ? { sharedProbeTelemetry: getSharedProbeTelemetry(sharedProbesEnabled) }
      : {}),
  };
}

/**
 * Virtual machine & OS integrity verdict.
 */
export interface VmAndIntegritySignals {
  isVirtualMachine: boolean;
  isOsTampered: boolean;
  vmReason: string;
  /** Phase 3 — mobile emulator / simulator verdict. */
  emulatorDetected: boolean;
  /** Phase 3 — evidence for the emulator verdict ('' when none). */
  emulatorReason: string;
  gpuVendor: string;
  gpuRenderer: string;
}

/**
 * Extra context for the Phase 3 emulator / cloud-container rules.
 * Optional so the existing two-argument call sites keep working.
 */
export interface VmDetectionContext {
  /** `BrowserDeviceInfo.screenResolution`, e.g. `1920 x 1080`. */
  screenResolution?: string;
  /** Result of the ISP classification in `evaluateSecuritySignals`. */
  datacenterAsn?: boolean;
}

/**
 * Runtime host of the page. This is an environment label, never a bot verdict.
 * Fingerprint Pro makes the same split between `developer_tools` and `bot`.
 */
export type AutomationEnvironment = 'none' | 'electron' | 'ide_webview' | 'headless_shell' | 'vm';

/**
 * Bot & automation verdict.
 *
 * Three independent axes, exactly like Fingerprint Pro's server response:
 *   bot                   → is the traffic automated? (`isBot`)
 *   developerTools        → is a CDP / DevTools bridge attached? (informational)
 *   automationEnvironment → which host is the page running inside?
 *
 * A CDP bridge alone is NOT proof of a bot: Electron apps, IDE webviews (VS Code,
 * Cursor, OpenCode) and anyone with DevTools open expose it while a real person is
 * driving the session. Only an automation UA, the WebDriver handshake, a spinning
 * runtime binding, or stealth-plugin artifacts prove automation on their own.
 */
export interface BotAutomationSignals {
  isBot: boolean;
  isHeadless: boolean;
  botReason: string;
  webdriver: boolean;
  cdpDetected: boolean;
  botSignals?: string[];
  /** True when only ambiguous environment quirks were found. Never a bot verdict. */
  botSuspicion?: boolean;
  /** CDP Runtime domain serialization leak: developer-tools evidence, not a verdict. */
  cdpRuntimeLeak?: boolean;
  /** Stealth plugin (puppeteer-extra / playwright-stealth) artifacts detected. */
  stealthPluginDetected?: boolean;
  /** A CDP / DevTools bridge is attached to this page (informational, not a threat). */
  developerTools?: boolean;
  /** Host runtime: `none`, `electron`, `ide_webview`, `headless_shell` or `vm`. */
  automationEnvironment?: AutomationEnvironment;
  /**
   * 0–1 confidence that a real person is driving this runtime. Recomputed on EVERY call
   * after the dwell window — static geometry alone can never reach the human tier; only
   * genuine, trusted pointer/keyboard/scroll/touch evidence can.
   */
  humanCorroboration?: number;
  /** Passive isTrusted physical-interaction evidence (pointer/touch/scroll/keyboard). */
  interactionEvidence?: string[];
  /** True when a CDP bridge was escalated to a bot because no trusted human input arrived. */
  corroboratedCdpEscalation?: boolean;
  /** The bridge artifacts that fed the corroborated escalation (telemetry/attribution). */
  cdpBridgeEvidence?: string[];
  /** Passive inspector probe results — informational input for `inspector_state`. */
  inspectorProbes?: InspectorProbes;
}

/**
 * Stable confidence label for the incognito verdict.
 *
 * 'high'   — the verdict came from a deterministic probe or from two corroborating
 *            physics probes, so it may be reported as incognito.
 * 'low'    — inconclusive / deadband / fail-open / probe-error. Such a result is
 *            ALWAYS mapped to `incognito === false` by every consumer.
 */
export type IncognitoConfidence = 'high' | 'low';

/**
 * Incognito / private-browsing verdict produced by the multi-engine physics probe.
 *
 * This is the one authoritative, per-tab-session verdict. It is cached in
 * sessionStorage (versioned key) and returned verbatim on later loads of the same
 * tab, so no ephemeral context — touch, geometry, language, a first identify write —
 * can ever re-derive or flip it.
 */
/** Jargon-free method labels — storage APIs, probe internals and ratios never leak. */
const METHOD_PRIVATE_STORAGE = 'private-storage-detected';
const METHOD_STANDARD_STORAGE = 'standard-storage';
const METHOD_INCONCLUSIVE = 'storage-check-inconclusive';

/**
 * Additive, flag-gated incognito probe diagnostics. Every field beyond `enabled` is
 * nullable so a partially observed probe still yields a valid record. This is a
 * READ-ONLY mirror of values the probe already computes — it never feeds the verdict,
 * the risk score or any downstream decision.
 */
/**
 * Additive, read-only raw evidence captured per incognito evaluation (RS-J). Every field is
 * optional: an unavailable probe is OMITTED, never filled with a fabricated value. This record
 * is solely for drift monitoring — no field (and no detector verdict) is ever used to derive a
 * ground-truth label, a threshold, the incognito verdict, the score or the 0-10 headline.
 */
export interface IncognitoEvidence {
  /** Raw `(-1).toFixed(-1)` RangeError length. */
  engineId?: number;
  quota?: number | null;
  headroom?: number | null;
  /** Observed quota shape, derived only from quota + usage when both are known. */
  reportedQuotaPattern?: string;
  opfs?: {
    status?: string;
    /** Verbatim error.name / error.message — exact strings, never normalised into a verdict. */
    errorName?: string;
    errorMessage?: string;
    workerAvailable?: boolean;
    cspBlocked?: boolean;
  };
  idb?: Partial<IdbDurabilityProbe> & {
    threshold?: string;
    margin?: number;
    idbError?: string | null;
  };
  confounders?: {
    webviewTokens?: boolean;
    uaChMismatch?: boolean;
    guestConditionalMediationAvailable?: boolean;
  };
  verdict?: { isPrivate: boolean; confidence: IncognitoConfidence; method: string };
  abstainReason?: string;
  thresholds?: Readonly<Record<string, number | string>>;
  configHash?: string;
}

/** Frozen evidence thresholds (mirrors the shared resolver constants; no decision reads these). */
const INCOGNITO_THRESHOLD_CONFIG = Object.freeze({
  idbPrivateRatioMax: IDB_PRIVATE_RATIO_MAX,
  idbNormalRatioMin: IDB_NORMAL_RATIO_MIN,
  strongRamRatioMax: STRONG_RAM_RATIO_MAX,
  collectorDeadbandHigh: 1.55,
  configVersion: 'incognito-evidence-v1',
});
const INCOGNITO_THRESHOLD_HASH = hash128(JSON.stringify(INCOGNITO_THRESHOLD_CONFIG));
const IDB_EVIDENCE_THRESHOLD_LABEL = `private<=${IDB_PRIVATE_RATIO_MAX},normal>${IDB_NORMAL_RATIO_MIN},strong_ram<=${STRONG_RAM_RATIO_MAX}`;

/** Verbatim error identity for evidence only; never matched into a verdict here. */
function errorIdentity(error: unknown): { name?: string; message?: string } {
  if (!error) return {};
  if (typeof error === 'string') return error ? { message: error } : {};
  if (typeof error !== 'object') return {};
  const record = error as Record<string, unknown>;
  return {
    ...(typeof record.name === 'string' && record.name ? { name: record.name } : {}),
    ...(typeof record.message === 'string' && record.message ? { message: record.message } : {}),
  };
}

/** Set only by an explicit CSP-related worker failure; null means "not observed". */
let lastOpfsWorkerBlockedByCsp: boolean | null = null;

function captureOpfsEvidence(
  result: Awaited<ReturnType<typeof probeOpfsDirectory>>
): NonNullable<IncognitoEvidence['opfs']> {
  const captured: NonNullable<IncognitoEvidence['opfs']> = { status: result.status };
  if (result.status === 'rejected') {
    const identity = errorIdentity(result.error);
    if (identity.name) captured.errorName = identity.name;
    if (identity.message) captured.errorMessage = identity.message;
  }
  try {
    captured.workerAvailable = typeof Worker !== 'undefined';
  } catch {
    // Omit when the scope is hostile.
  }
  if (lastOpfsWorkerBlockedByCsp !== null) captured.cspBlocked = lastOpfsWorkerBlockedByCsp;
  return captured;
}

function captureIdbEvidence(probe: IdbDurabilityProbe): NonNullable<IncognitoEvidence['idb']> {
  const captured: NonNullable<IncognitoEvidence['idb']> = { ...probe, threshold: IDB_EVIDENCE_THRESHOLD_LABEL };
  if (typeof probe.ratio === 'number' && Number.isFinite(probe.ratio)) {
    captured.margin = Math.min(
      Math.abs(probe.ratio - IDB_PRIVATE_RATIO_MAX),
      Math.abs(probe.ratio - STRONG_RAM_RATIO_MAX),
      Math.abs(probe.ratio - IDB_NORMAL_RATIO_MIN)
    );
  }
  return captured;
}

function captureIncognitoConfounders(ua: string): NonNullable<IncognitoEvidence['confounders']> {
  const captured: NonNullable<IncognitoEvidence['confounders']> = {};
  try {
    captured.webviewTokens = EMBEDDED_SHELL_PATTERN.test(ua);
  } catch {
    // Omit when unavailable.
  }
  try {
    captured.uaChMismatch = getUaChContradiction().detected;
  } catch {
    // Omit when unavailable.
  }
  try {
    const credentialCtor = (
      globalThis as unknown as {
        PublicKeyCredential?: { isConditionalMediationAvailable?: unknown };
      }
    ).PublicKeyCredential;
    if (credentialCtor && typeof credentialCtor.isConditionalMediationAvailable === 'function') {
      captured.guestConditionalMediationAvailable = true;
    }
  } catch {
    // Omit when unavailable.
  }
  return captured;
}

export interface IncognitoDiagnostics {
  enabled: boolean;
  /** Raw per-evaluation evidence (RS-J). Never a verdict or ground-truth source. */
  evidence?: IncognitoEvidence;
  engine: string | null;
  method: string | null;
  confidence: IncognitoConfidence | null;
  isPrivate: boolean | null;
  quotaBytes: number | null;
  headroomGiB: number | null;
  idbDurabilityRatio: number | null;
  idbHighVariance: boolean | null;
  /** Shadow-only rule id from the additive IDB durability resolver. */
  idbTruthRule?: string | null;
  opfsFlushMs: number | null;
  persistedStorageGrant: boolean | null;
  isolatedContextVeto: boolean | null;
  sessionLockHit: boolean | null;
  lowConfidenceVeto: boolean | null;
  clientReportedIncognito: boolean | null;
  serverWouldVeto: boolean | null;
}

/**
 * Module-level flag gate for additive incognito diagnostics. True only when the page
 * URL carries `intelDiag=1` or this tab's sessionStorage holds `intel_diag_v1 = '1'`.
 * Never throws: a blocked or hostile scope simply means "off", the default everywhere.
 */
export function isIncognitoDiagnosticsEnabled(): boolean {
  try {
    if (typeof window !== 'undefined' && window.location) {
      const search = window.location.search;
      if (typeof search === 'string' && search.includes('intelDiag=1')) return true;
    }
  } catch {
    // Scope access denied — diagnostics stay off.
  }
  try {
    if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('intel_diag_v1') === '1') {
      return true;
    }
  } catch {
    // Storage blocked — diagnostics stay off.
  }
  return false;
}

/**
 * Emission gate. A verdict may have been computed (or read from a legacy lock) while
 * `intelDiag=1` was on; recompute the flag NOW so diagnostics are never published after
 * it is switched off. Never feeds a verdict, score or digest.
 */
function diagnosticsForEmission(result: IncognitoDetectionResult): IncognitoDiagnostics | undefined {
  if (!result.diagnostics || !isIncognitoDiagnosticsEnabled()) return undefined;
  return { ...result.diagnostics, enabled: true };
}

export interface IncognitoDetectionResult {
  isPrivate: boolean;
  browserName: string;
  method: string;
  /** Stable high/low label. Low confidence can never produce `incognito: true`. */
  confidence: IncognitoConfidence;
  /** True when the Chromium IndexedDB ratio spread was too wide to trust. */
  idbHighVariance?: boolean;
  quotaBytes: number | null;
  headroomGiB: number | null;
  idbDurabilityRatio: number | null;
  opfsFlushMs: number | null;
  /**
   * Incognito-determinism v2 provenance: which second requirement stood behind a private
   * verdict. 'opfs_error_path' = deterministic OPFS / auxiliary denial or an OPFS-corroborated
   * IDB ratio (independent physics a normal profile cannot produce). 'persisted_grant_absence'
   * = the weaker vector (a normal profile usually also has no grant), which the first-party
   * persistent-marker veto always outranks. null on normal / inconclusive verdicts.
   */
  idbCorroboratedBy?: 'opfs_error_path' | 'persisted_grant_absence' | null;
  /** True only when `storage.persisted()` was actually measured and returned false. */
  persistedGrantAbsent?: boolean | null;
  /** Weak Chromium-only off-the-record context hints; telemetry, never a verdict input. */
  storagePrivateHints?: boolean;
  /** Optional, flag-gated diagnostic mirror. No decision path ever reads this. */
  diagnostics?: IncognitoDiagnostics;
}

/**
 * Module-level cache for the storage-physics probe. The probe is started eagerly at
 * module load (bottom of this file) so it runs on an idle main thread; every later call
 * — App mount, evaluateSecuritySignals, identifyCurrentVisitor — reuses the same promise.
 */
let cachedIncognitoPromise: Promise<IncognitoDetectionResult> | null = null;

const GIB_BYTES = 1024 * 1024 * 1024;

/**
 * Engine fingerprint probe.
 *
 * `Number.prototype.toFixed` rejects a negative digit count with an engine-specific
 * RangeError message whose length identifies the JavaScript engine:
 * 51 = V8, 25 = SpiderMonkey, 44/43 = JavaScriptCore.
 */
function getEngineErrorLength(): number {
  // Delegated to the shared `(-1).toFixed(-1)` probe (51 V8 / 25 SpiderMonkey /
  // 43-44 JavaScriptCore). Kept as a thin wrapper so every caller shares one path.
  return probeEngineLength();
}

/**
 * Returns true when `property` on `proto` is still a native accessor.
 * An overridden getter (anti-detect proxy) fails the `[native code]` check.
 */
function isNativeAccessor(proto: object | undefined, property: string): boolean {
  try {
    if (!proto) return true;
    const descriptor = Object.getOwnPropertyDescriptor(proto, property);
    if (!descriptor) return true;
    if (typeof descriptor.get !== 'function') return false;
    return /\[native code\]/.test(Function.prototype.toString.call(descriptor.get));
  } catch {
    return true;
  }
}

/**
 * Parses the width out of a `"1920 x 1080"` style screen resolution.
 * Returns 0 for `Unavailable` / unparseable values.
 */
function parseScreenResolutionWidth(resolution: string | undefined): number {
  if (!resolution) return 0;
  const match = /(\d+)\s*[x×]\s*(\d+)/i.exec(resolution);
  if (match) {
    const width = Number(match[1]);
    return Number.isFinite(width) && width > 0 ? width : 0;
  }
  const single = Number(resolution);
  return Number.isFinite(single) && single > 0 ? single : 0;
}

/** Phase 3 — emulator / software-rasteriser GPU signatures. */
const EMULATOR_GPU_PATTERN =
  /android emulator opengl es translator|goldfish|ranchu|bluestacks|nox|ldplayer|memu|genymotion|virgl|apple software renderer|swiftshader|llvmpipe/i;

/** Phase 3 — software renderers that imply a container / virtual display. */
const SOFTWARE_RENDERER_PATTERN =
  /android emulator opengl es translator|swiftshader|llvmpipe|virgl|apple software renderer|basic render driver/i;

/** x86 / desktop platform strings that a real Android handset can never report. */
const NON_ARM_ANDROID_PLATFORM_PATTERN = /Linux x86|x86_64|i686|Win32|Win64|MacIntel/i;

/** Phase 3 — emulator / iOS-simulator GPU renderer signatures (same list the server uses). */
const EMULATOR_GPU_SIGNATURE_PATTERN =
  /Android Emulator OpenGL ES Translator|Goldfish|Ranchu|BlueStacks|Nox|LDPlayer|MEmu|Genymotion|VirGL|Apple Software Renderer/i;

/** Any iOS device User-Agent (iPhone / iPad / iPod, including iPadOS 13+ desktop UA). */
const IOS_DEVICE_UA_PATTERN = /(iPhone|iPad|iPod)/i;

/** Desktop platforms an iOS simulator is hosted on. */
const IOS_FOREIGN_PLATFORM_PATTERN = /Linux|Win32|Win64/i;

/** Phones that never legitimately pair with a desktop-width screen. */
const IPHONE_OR_IPOD_UA_PATTERN = /(iPhone|iPod)/i;

/**
 * Inputs for the client emulator probe. Every field is optional: missing values fall
 * back to the live `navigator` values, which keeps the helper usable from tests.
 */
export interface EmulatorEvidenceInput {
  userAgent?: string;
  platform?: string;
  maxTouchPoints?: number;
  gpuVendor?: string;
  gpuRenderer?: string;
  screenResolution?: string;
}

/** Verdict + short human evidence for the mobile emulator / simulator probe. */
export interface EmulatorEvidence {
  detected: boolean;
  reason: string;
}

/**
 * Mobile emulator / iOS simulator evidence derived from real client values.
 *
 * The predicates are the same ones the server applies to the payload, so the client
 * verdict and the server verdict cannot drift apart:
 * 1. Android UA on an x86 / desktop platform (a handset never reports one).
 * 2. Android UA reporting zero touch points.
 * 3. Emulator / simulator GPU renderer string.
 * 4. iOS UA on a foreign platform, or on any platform with zero touch points —
 *    iPadOS 13+ legitimately reports `MacIntel` WITH real touch points and stays clean.
 * 5. iPhone / iPod UA on a desktop-width (>= 1000 px) screen.
 *
 * Never throws and reads hostile `navigator` proxies through `try`/`catch`.
 */
export function detectEmulatorEvidence(input: EmulatorEvidenceInput = {}): EmulatorEvidence {
  let liveUserAgent = '';
  let liveTouchPoints = 0;
  try {
    if (typeof navigator !== 'undefined') {
      liveUserAgent = navigator.userAgent || '';
      liveTouchPoints =
        typeof navigator.maxTouchPoints === 'number' ? Math.max(0, navigator.maxTouchPoints) : 0;
    }
  } catch {
    // Ignore hostile navigator proxies.
  }

  const ua = typeof input.userAgent === 'string' ? input.userAgent : liveUserAgent;
  const platform = (input.platform || '').trim();
  const maxTouchPoints =
    typeof input.maxTouchPoints === 'number'
      ? Math.max(0, input.maxTouchPoints)
      : liveTouchPoints;
  const vendor = (input.gpuVendor || '').trim();
  const renderer = (input.gpuRenderer || '').trim();
  const gpuSignature = `${vendor} ${renderer}`;

  const claimsAndroid = /Android/i.test(ua);
  const claimsIos = IOS_DEVICE_UA_PATTERN.test(ua);

  // 1 — Android UA backed by an x86 / desktop platform: the emulator CPU profile.
  if (claimsAndroid && NON_ARM_ANDROID_PLATFORM_PATTERN.test(platform)) {
    return {
      detected: true,
      reason: `Android user-agent on desktop ${platform} (emulator CPU profile)`,
    };
  }

  // 2 — Android UA without a single touch point: emulated input layer.
  if (claimsAndroid && maxTouchPoints === 0) {
    return {
      detected: true,
      reason: 'Android user-agent reporting zero touch points (emulated input layer)',
    };
  }

  // 2b — A mobile UA reporting EXACTLY one touch point is the named signature of DevTools
  // device emulation / an injected capability override: real multi-touch handsets and
  // tablets expose 5+. Naming it here keeps the emulator reason honest and attributable.
  if ((claimsAndroid || claimsIos) && maxTouchPoints === 1) {
    return {
      detected: true,
      reason: 'maxTouchPoints=1 on a mobile user-agent (device-emulation signature)',
    };
  }

  // 3 — Emulator / simulator renderers expose themselves through WebGL.
  if (EMULATOR_GPU_SIGNATURE_PATTERN.test(gpuSignature)) {
    return {
      detected: true,
      reason: `Emulator GPU renderer (${renderer || vendor || 'masked renderer'})`,
    };
  }

  // 4 — iOS UA on a non-Apple platform, or without touch points. iPadOS 13+ reports
  // `MacIntel` WITH touch points, so that legitimate combination is never flagged.
  if (claimsIos) {
    if (IOS_FOREIGN_PLATFORM_PATTERN.test(platform)) {
      return {
        detected: true,
        reason: `iOS user-agent on ${platform} platform (simulator host)`,
      };
    }
    if (maxTouchPoints === 0) {
      return {
        detected: true,
        reason: `iOS user-agent on ${platform || 'desktop'} with zero touch points (simulator)`,
      };
    }
  }

  // 5 — iPhone / iPod UA on a desktop-width screen (never applied to Android).
  const screenWidth = parseScreenResolutionWidth(input.screenResolution);
  if (IPHONE_OR_IPOD_UA_PATTERN.test(ua) && screenWidth >= 1000) {
    return {
      detected: true,
      reason: `iPhone user-agent on a ${screenWidth}px desktop-width screen`,
    };
  }

  return { detected: false, reason: '' };
}

/**
 * Virtual machine / hypervisor + OS identity integrity detection.
 * Matches WebGL vendor/renderer strings against known hypervisor GPUs, then
 * cross-checks the claimed User-Agent OS against the platform, GPU and the
 * native Navigator accessors (anti-detect proxy detection).
 *
 * Phase 3 additionally classifies mobile emulators / simulators and
 * cloud-container (masked GPU on a datacenter ASN) environments.
 */
export function detectVmAndIntegrity(
  gpuVendor: string,
  gpuRenderer: string,
  context?: VmDetectionContext
): VmAndIntegritySignals {
  const vendor = (gpuVendor || '').trim();
  const renderer = (gpuRenderer || '').trim();
  const signature = `${vendor} ${renderer}`.toLowerCase();

  const vmSignatures: Array<{ pattern: RegExp; label: string }> = [
    { pattern: /vmware|svga3d/, label: 'VMware SVGA3D Virtual GPU' },
    { pattern: /virtualbox|vbox/, label: 'Oracle VirtualBox Virtual GPU' },
    { pattern: /parallels/, label: 'Parallels Virtual GPU' },
    { pattern: /qemu|virtio|virgl|bochs/, label: 'QEMU / VirtIO Virtual GPU' },
    {
      pattern: /hyper-v|microsoft remote display/,
      label: 'Microsoft Hyper-V Remote Display Adapter',
    },
    { pattern: /citrix|xen/, label: 'Citrix / Xen Virtual GPU' },
    {
      pattern: /llvmpipe|softpipe|mesa offscreen|software rasterizer/,
      label: 'Mesa / LLVMpipe Software Rasterizer',
    },
  ];

  let isVirtualMachine = false;
  let vmReason = '';

  for (const rule of vmSignatures) {
    if (rule.pattern.test(signature)) {
      isVirtualMachine = true;
      vmReason = rule.label;
      break;
    }
  }

  // Microsoft Basic Render Driver is only suspicious on constrained hardware
  // (a software fallback on a real workstation is legitimate).
  if (!isVirtualMachine && signature.includes('microsoft basic render')) {
    let cpuCores: number | null = null;
    let screenWidth = 0;
    let screenHeight = 0;
    try {
      cpuCores =
        typeof navigator !== 'undefined' && typeof navigator.hardwareConcurrency === 'number'
          ? navigator.hardwareConcurrency
          : null;
      screenWidth =
        typeof window !== 'undefined' && window.screen ? Number(window.screen.width) : 0;
      screenHeight =
        typeof window !== 'undefined' && window.screen ? Number(window.screen.height) : 0;
    } catch {
      // Ignore hostile hardware proxies.
    }
    const tinyScreen =
      (screenWidth === 800 && screenHeight === 600) ||
      (screenWidth === 1024 && screenHeight === 768);
    if ((cpuCores !== null && cpuCores <= 2) || tinyScreen) {
      isVirtualMachine = true;
      vmReason = 'Microsoft Basic Render Driver on constrained virtual hardware';
    }
  }

  let ua = '';
  let platform = '';
  try {
    if (typeof navigator !== 'undefined') {
      ua = navigator.userAgent || '';
      platform = navigator.platform || '';
    }
  } catch {
    // Ignore hostile navigator proxies.
  }

  // ---------------------------------------------------------------------------
  // Phase 3 — mobile emulator / simulator and cloud-container classification.
  // It only reads navigator/screen values already available above and never
  // throws, so the existing VM / OS-tamper contract is unchanged.
  // ---------------------------------------------------------------------------
  let maxTouchPoints = 0;
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.maxTouchPoints === 'number') {
      maxTouchPoints = Math.max(0, navigator.maxTouchPoints);
    }
  } catch {
    // Ignore hostile navigator proxies.
  }

  let viewportWidth = parseScreenResolutionWidth(context?.screenResolution);
  if (viewportWidth <= 0) {
    try {
      viewportWidth =
        typeof window !== 'undefined' && window.screen ? Number(window.screen.width) || 0 : 0;
    } catch {
      viewportWidth = 0;
    }
  }

  const mobileClaim = /Android|iPhone|iPad|iPod/i.exec(ua);
  const claimsMobile = mobileClaim !== null;
  // iPadOS reports platform `MacIntel` with real touch points; that is a genuine
  // tablet, not a desktop platform masquerading as a phone.
  const desktopPlatform =
    /^(Win32|Win64|MacIntel|Linux x86_64|Linux i686)$/i.test(platform) &&
    !(/^MacIntel$/i.test(platform) && maxTouchPoints > 0);

  let emulatorDetected = false;
  let emulatorReason = '';

  // A mobile UA is only treated as an emulator with hard evidence: a desktop platform claim,
  // or zero touch points on a desktop-class viewport. A lone zero-touch report from a quirky
  // WebView is not enough (real phones occasionally report 0), so normal phones stay clean.
  const zeroTouchOnWideViewport = maxTouchPoints === 0 && viewportWidth >= 1000;
  if (claimsMobile && (desktopPlatform || zeroTouchOnWideViewport)) {
    emulatorDetected = true;
    emulatorReason = desktopPlatform
      ? `Mobile User-Agent (${mobileClaim ? mobileClaim[0] : 'mobile'}) with a desktop platform (${platform})`
      : `Mobile User-Agent with a ${viewportWidth}px desktop-class viewport and zero touch points`;
  }

  if (claimsMobile && EMULATOR_GPU_PATTERN.test(signature)) {
    emulatorDetected = true;
    emulatorReason = `Mobile User-Agent rendered by an emulator GPU (${renderer || vendor || 'masked renderer'})`;
  }

  if (emulatorDetected) {
    // An emulated mobile runtime is reported as an emulator rather than as a
    // desktop hypervisor, so the two Phase 3 tiles never double-count.
    isVirtualMachine = false;
    vmReason = emulatorReason;
  } else if (!isVirtualMachine && !claimsMobile) {
    // Cloud container: a desktop OS that hides its GPU while sitting on a
    // datacenter ASN, or falls back to a software renderer.
    const maskedGpu =
      isMaskedOrUnavailableGpu(vendor, renderer) ||
      /^unknown$/i.test(vendor) ||
      /^unknown$/i.test(renderer);
    // SwiftShader / LLVMpipe are ordinary software-rendered graphics (f7d6900), never hard VM
    // proof on their own. Only a datacenter ASN may still promote a masked GPU to a cloud VM.
    const softwareRenderer =
      SOFTWARE_RENDERER_PATTERN.test(signature) && !/swiftshader|llvmpipe/i.test(signature);
    if (maskedGpu && (context?.datacenterAsn === true || softwareRenderer)) {
      isVirtualMachine = true;
      vmReason =
        context?.datacenterAsn === true
          ? 'Masked WebGL vendor on a datacenter ASN (cloud container)'
          : 'Masked WebGL vendor with a software renderer (cloud container)';
    }
  }

  const claimsWindows = /Windows NT/i.test(ua);
  const claimsMac = /Macintosh|Mac OS X/i.test(ua);
  const claimsLinux = /Linux/i.test(ua) && !/Android/i.test(ua);

  const osMismatches: string[] = [];
  if (claimsWindows && /MacIntel|Linux|iPhone|iPad/i.test(platform)) {
    osMismatches.push(`Windows User-Agent with ${platform || 'unknown'} platform`);
  }
  if (claimsMac && /Win32|Win64|Linux/i.test(platform)) {
    osMismatches.push(`macOS User-Agent with ${platform || 'unknown'} platform`);
  }
  if (claimsLinux && /Win32|Win64|MacIntel/i.test(platform)) {
    osMismatches.push(`Linux User-Agent with ${platform || 'unknown'} platform`);
  }
  if ((claimsWindows || claimsLinux) && /apple m[1-9]|apple gpu/.test(signature)) {
    osMismatches.push('Apple Silicon GPU renderer on a non-Apple User-Agent');
  }
  if (claimsMac && /direct3d|d3d11/.test(signature)) {
    osMismatches.push('Direct3D renderer on a macOS User-Agent');
  }

  const navProto = typeof Navigator !== 'undefined' ? Navigator.prototype : undefined;
  if (!isNativeAccessor(navProto, 'userAgent') || !isNativeAccessor(navProto, 'platform')) {
    osMismatches.push('Navigator prototype getter overridden (Anti-detect proxy)');
  }

  const isOsTampered = osMismatches.length > 0;
  if (!vmReason) {
    vmReason = isOsTampered ? osMismatches[0] : 'Physical GPU & Consistent OS Identity';
  }

  return {
    isVirtualMachine,
    isOsTampered,
    vmReason,
    emulatorDetected,
    emulatorReason,
    gpuVendor: vendor,
    gpuRenderer: renderer,
  };
}

/**
 * Stealth-plugin and CDP serialization probe.
 *
 * `puppeteer-extra-plugin-stealth` and `playwright-stealth` hide the WebDriver flag, so the
 * only reliable evidence left is the *side effect* of the patching itself: rewritten native
 * getters, a patched `Function.prototype.toString`, proxy-backed `navigator` objects, a
 * same-origin iframe whose `contentWindow` leaks the parent, and the CDP Runtime domain
 * serializing an Error through `Error.prepareStackTrace` (a protocol-level leak that page
 * JavaScript cannot patch away).
 *
 * Single ambiguous artifacts are recorded but never sufficient; two independent artifacts or
 * a definitive one (iframe leak, prepareStackTrace invocation) raise the flag.
 */
export interface StealthArtifacts {
  /** Informational serialization artifacts (may be engine-dependent). Telemetry only. */
  cdpRuntimeLeak: boolean;
  /**
   * STRONG protocol-level proof: a CDP Runtime.enable leak observed by TWO independent
   * protocol probes. Only this — never `cdpRuntimeLeak`, a webdriver getter descriptor,
   * a cross-realm getter source diff or an Error.prototype.name preview — may escalate a
   * real browser to a CDP/stealth-automation bot.
   */
  cdpRuntimeProof: boolean;
  stealthPluginDetected: boolean;
  stealthReasons: string[];
}

/** Trusted-input counters. Installed once; a real person accumulates input, a script does not. */
let trustedPointerEvents = 0;
let trustedKeyEvents = 0;
let trustedInputTrackerInstalled = false;
let lastTrustedInputAt = 0;

/**
 * Phase 2 interaction gate. Purely passive `isTrusted` physical-interaction evidence:
 * pointer kinematics, touch, scroll, keyboard cadence and Playwright mark-target touches.
 * None of it blocks identify — the collector fires on load and this data accumulates in
 * the background for later verdict refinement inside the locked 65 s envelope window.
 */
interface InteractionCounters {
  pointerMoves: number;
  pointerDowns: number;
  touchStarts: number;
  /** Trusted touchmove/touchend counts — a real touch has phases, a script often does not. */
  touchMoves: number;
  touchEnds: number;
  /** Trusted touch coordinates from touchstart/touchmove — a real drag changes position. */
  touchPositions: Array<{ x: number; y: number }>;
  /** Trusted intervals between successive touchstarts — human tap cadence. */
  touchIntervalsMs: number[];
  /** Trusted intervals between ANY successive deduped input events — human rhythm across phases. */
  inputIntervalsMs: number[];
  scrolls: number;
  /** Trusted wheel input events — scroll intent. Counted, never serialized. */
  wheels: number;
  keyDowns: number;
  keyIntervalsMs: number[];
  /** Trusted pointer-move coordinates — a real trail has varying positions, a script does not. */
  pointerPositions: Array<{ x: number; y: number }>;
  playwrightMarkTargets: number;
  frameworkGlobals: string[];
  firstInteractionAt: number;
  lastInteractionAt: number;
}
const interactionCounters: InteractionCounters = {
  pointerMoves: 0,
  pointerDowns: 0,
  touchStarts: 0,
  touchMoves: 0,
  touchEnds: 0,
  touchPositions: [],
  touchIntervalsMs: [],
  inputIntervalsMs: [],
  scrolls: 0,
  wheels: 0,
  keyDowns: 0,
  keyIntervalsMs: [],
  pointerPositions: [],
  playwrightMarkTargets: 0,
  frameworkGlobals: [],
  firstInteractionAt: 0,
  lastInteractionAt: 0,
};
let lastKeyDownAt = 0;
let lastTouchStartAt = 0;

/** Passive inspector probes. Results are reported for `inspector_state`, never bot proof. */
export interface InspectorProbes {
  errorPrototypeNamePreviewReads: number;
  /** Protocol-side Error.prototype.name getter reads (additive, weight-0 telemetry). */
  nameGetterCount: number;
  /** Protocol-side object-preview getter reads (additive, weight-0 telemetry). */
  objectPreviewReads: number;
  /** True when both protocol observables fired — additive inspection telemetry, never bot proof. */
  activeCdpInspection: boolean;
  crossRealmGetterSourceMismatch: boolean;
  crossRealmNativeDescriptor: boolean;
  /** Additive shadow observation: a "clean" iframe returned contentWindow === window. */
  iframeContentWindowEqualsWindow?: boolean;
  /**
   * `tamper.cyclic-native-absent` — `Object.setPrototypeOf(fn, fn)` did NOT throw for at
   * least one audited native, i.e. a Proxy swallowed the cyclic-prototype write. TAMPERING
   * axis only: the reason id is carried here as telemetry and is never a bot signal.
   */
  tamperCyclicNativeAbsent?: boolean;
  inspectorProbeError: string;
}
export const inspectorProbes: InspectorProbes = {
  errorPrototypeNamePreviewReads: 0,
  nameGetterCount: 0,
  objectPreviewReads: 0,
  activeCdpInspection: false,
  crossRealmGetterSourceMismatch: false,
  crossRealmNativeDescriptor: false,
  iframeContentWindowEqualsWindow: false,
  tamperCyclicNativeAbsent: false,
  inspectorProbeError: '',
};

/** Snapshot of accumulated physical-interaction evidence (non-blocking, never mutates). */
export function getInteractionEvidence(): string[] {
  const evidence: string[] = [];
  if (interactionCounters.pointerMoves >= 3) {
    evidence.push(`pointer-kinematics:${interactionCounters.pointerMoves}`);
  }
  if (interactionCounters.touchStarts > 0) evidence.push(`touch:${interactionCounters.touchStarts}`);
  if (interactionCounters.touchMoves > 0) evidence.push(`touch-move:${interactionCounters.touchMoves}`);
  if (interactionCounters.touchEnds > 0) evidence.push(`touch-end:${interactionCounters.touchEnds}`);
  const touchCadence = interactionCounters.touchIntervalsMs.filter((ms) => ms > 0 && ms < 2000);
  if (touchCadence.length >= 2) evidence.push(`touch-cadence:${touchCadence.length}`);
  if (interactionCounters.scrolls > 0) evidence.push(`scroll:${interactionCounters.scrolls}`);
  if (interactionCounters.keyDowns > 0) evidence.push(`keyboard:${interactionCounters.keyDowns}`);
  const cadence = interactionCounters.keyIntervalsMs.filter((ms) => ms > 0 && ms < 2000);
  if (cadence.length >= 2) evidence.push(`keyboard-cadence:${cadence.length}`);
  if (interactionCounters.playwrightMarkTargets > 0) {
    evidence.push(`playwright-mark-target:${interactionCounters.playwrightMarkTargets}`);
  }
  if (interactionCounters.frameworkGlobals.length > 0) {
    evidence.push(`framework-globals:${interactionCounters.frameworkGlobals.join(',')}`);
  }
  return evidence;
}

/**
 * True only for GENUINE human input. All counters below are fed exclusively by
 * `isTrusted` events, but CDP `Input.dispatch*` events are `isTrusted:true` too — so a
 * single trusted scroll, tap or pointer trail must NOT earn human credit. We now require
 * multi-signal kinetics: real movement, a trusted human cadence, and at least two distinct
 * interaction phases. CDP-dispatched Playwright input additionally trips the mark-target /
 * framework-global guards. Geometry, languages, a visible document and a hardware GPU are
 * deliberately absent — a headless browser with a normal desktop UA manufactures all of them.
 */
export function hasGenuineHumanInput(): boolean {
  const c = interactionCounters;
  // An injected automation library is present: any input seen this session is attributable
  // to the driver, not to a person, regardless of how natural its cadence looked.
  if (c.frameworkGlobals.length > 0 || c.playwrightMarkTargets > 0) return false;

  // (1) Movement: a trusted trail with a real displacement or >=3 distinct positions.
  const hasTrail = (positions: Array<{ x: number; y: number }>): boolean => {
    if (positions.length < 3) return false;
    const first = positions[0];
    const last = positions[positions.length - 1];
    if (Math.abs(first.x - last.x) + Math.abs(first.y - last.y) >= 12) return true;
    return (
      new Set(positions.map((p) => `${Math.round(p.x / 4)}:${Math.round(p.y / 4)}`)).size >= 3
    );
  };
  const movement =
    (c.pointerMoves >= 3 && hasTrail(c.pointerPositions)) ||
    (c.touchMoves >= 2 && hasTrail(c.touchPositions));
  if (!movement) return false;

  // (2) Cadence: at least two trusted, human-plausible intervals across the input phases.
  const plausible = (ms: number): boolean => ms >= 40 && ms < 1500;
  const cadence =
    c.inputIntervalsMs.filter(plausible).length >= 2 ||
    c.touchIntervalsMs.filter(plausible).length >= 2 ||
    c.keyIntervalsMs.filter(plausible).length >= 2;
  if (!cadence) return false;

  // (3) Phases: at least two distinct kinds of interaction, not one repeated synthetic event.
  const phases =
    (c.touchStarts > 0 ? 1 : 0) +
    (c.touchMoves > 0 ? 1 : 0) +
    (c.touchEnds > 0 ? 1 : 0) +
    (c.pointerDowns > 0 ? 1 : 0) +
    (c.pointerMoves > 0 ? 1 : 0) +
    (c.keyDowns > 0 ? 1 : 0) +
    (c.scrolls > 0 ? 1 : 0);
  return phases >= 2;
}

/** Shape of the fresh human-corroboration measurement returned by `measureHumanCorroboration`. */
export interface HumanCorroborationResult {
  score: number;
  checks: string[];
  /** Any isTrusted input at all (including raw synthetic CDP input). */
  trustedInput: boolean;
  /** Genuine, human-attributable input after the dwell window. */
  genuineInput: boolean;
}

/** Passive scan for CDP / WebDriver / framework bindings on the two global objects. */
function scanCdpGlobals(): boolean {
  for (const target of [typeof window !== 'undefined' ? window : undefined, typeof document !== 'undefined' ? document : undefined]) {
    if (!target) continue;
    try {
      for (const key of Object.keys(target as unknown as Record<string, unknown>)) {
        if (CDP_GLOBAL_KEY_PATTERN.test(key)) return true;
      }
    } catch {
      // Hostile proxies over the global object are inconclusive, not evidence.
    }
  }
  return false;
}

/** A genuine docked DevTools layout (a large outer/inner viewport delta). */
function hasDockedDevToolsLayout(): boolean {
  try {
    return (
      typeof window !== 'undefined' &&
      window.outerHeight > 0 &&
      window.innerHeight > 0 &&
      window.outerHeight - window.innerHeight > 200
    );
  } catch {
    return false;
  }
}

/** `window.chrome` present on a browser that can never legitimately expose it. */
function detectInjectedChromeInNonChromium(ua?: string): boolean {
  try {
    const userAgent = ua ?? (typeof navigator !== 'undefined' ? navigator.userAgent || '' : '');
    if (!userAgent) return false;
    const chromium = /Chrome\/|Chromium\/|Edg\/|OPR\/|CriOS\//i.test(userAgent);
    const nonChromium = /Firefox\/|FxiOS\/|Version\/[^\s]+\s+Safari|iPhone|iPad|iPod/i.test(userAgent);
    if (chromium || !nonChromium) return false;
    const chromeObject = (window as unknown as { chrome?: unknown }).chrome;
    return Boolean(chromeObject && typeof chromeObject === 'object');
  } catch {
    return false;
  }
}

/**
 * STRONG CDP / runtime-bridge proof only. These artifacts are the bridge PRESENCE set that
 * the uncorroborated-after-dwell rule consults, so every entry must be impossible on an
 * ordinary real browser. Deliberately EXCLUDED (all are weak, engine-dependent artifacts
 * that fire naturally on Android Chrome / other engines and must never escalate anywhere):
 *   - `webdriverGetterTampered` / non-native or cross-realm getter source differences
 *   - the `Error.prototype.name` / `console.debug` serialization preview
 *   - informational `cdpRuntimeLeak` without a second independent protocol probe
 *   - `window.chrome` in a non-Chromium runtime (an environment quirk, not a CDP bridge)
 * What qualifies: real `__playwright__*` / `$cdc_*` / `__webdriver*` binding globals, a
 * playwright mark-target listener, or a CDP Runtime.enable leak corroborated by a second
 * independent protocol probe (`cdpRuntimeProof`). Software GPUs are never included.
 */
function collectCdpBridgeEvidence(stealth: StealthArtifacts, _ua?: string): string[] {
  const evidence: string[] = [];
  if (stealth.cdpRuntimeProof) {
    evidence.push('CDP Runtime.enable leak corroborated by an independent protocol probe');
  }
  if (interactionCounters.frameworkGlobals.length > 0) {
    evidence.push(`automation globals (${interactionCounters.frameworkGlobals.slice(0, 3).join(', ')})`);
  }
  if (interactionCounters.playwrightMarkTargets > 0) evidence.push('playwright mark-target listener');
  if (scanCdpGlobals()) evidence.push('CDP/WebDriver binding exposed on window or document');
  return evidence;
}

/* -------------------------------------------------------------------------- */
/* Collector probe name -> canonical server reason id                          */
/* -------------------------------------------------------------------------- */

/** Canonical ids shared with `src/lib/verdict.ts` and the server evidence gate. */
export const COLLECTOR_CDP_REASON_IDS = {
  runtimeEnable: 'cdp.runtime.enable',
  /** STRONG two-probe proof only — the uncorroborated hook alone never maps here. */
  runtimeProof: 'cdp.runtime.enable.empty_source',
  runtimeLeak: 'bot.cdp-runtime-leak',
  cdcBinding: 'cdc.global.binding',
  playwrightBinding: 'bot.playwright-binding',
  webdriverFlag: 'navigator.webdriver',
} as const;

/**
 * An `Error.prototype.name` preview is an engine-dependent, WEAK inspector artifact. It must
 * never be mapped to a CDP reason id, and must never become "CDP attached" anywhere.
 */
const WEAK_ERROR_NAME_PREVIEW_PATTERN = /error\.?prototype\.?name|errornamepreview|name.?preview/i;

/**
 * Map a human-readable collector probe name onto the canonical server reason id. Returns
 * `null` for weak/inconclusive probes. In particular a bare Error.name preview is ALWAYS
 * dropped: only a CDP Runtime.enable leak corroborated by the second independent protocol
 * probe (`cdpRuntimeProof`) may produce a CDP reason id.
 */
export function mapCollectorProbeToReasonId(probe: string | null | undefined): string | null {
  const name = (probe || '').trim();
  if (!name || WEAK_ERROR_NAME_PREVIEW_PATTERN.test(name)) return null;
  // A single, uncorroborated Runtime.enable hook is informational only. Check this BEFORE the
  // proof pattern: "un-corroborated" contains the word "corroborated".
  if (/uncorroborated/i.test(name)) return COLLECTOR_CDP_REASON_IDS.runtimeLeak;
  if (/independent protocol probe|preparestacktrace|runtimeproof|runtime\.enable\.empty_source|corroborated by/i.test(name)) {
    return COLLECTOR_CDP_REASON_IDS.runtimeProof;
  }
  if (/cdp.?runtime\.enable|cdpruntimeleak|runtime enable/i.test(name)) {
    return COLLECTOR_CDP_REASON_IDS.runtimeLeak;
  }
  if (/binding exposed on window or document|automation globals|\bcdc[_-]|\bcdc\.global|cdc global binding/i.test(name)) {
    return COLLECTOR_CDP_REASON_IDS.cdcBinding;
  }
  if (/playwright/i.test(name)) return COLLECTOR_CDP_REASON_IDS.playwrightBinding;
  if (/webdriver/i.test(name)) return COLLECTOR_CDP_REASON_IDS.webdriverFlag;
  return null;
}

/**
 * Bounded, non-blocking dwell: wait (at most `CDP_CORROBORATION_DWELL_MS`) for genuine
 * trusted input before finalizing an uncorroborated-CDP escalation. Returns immediately
 * as soon as a real person interacts, so legitimate Electron / IDE / DevTools sessions
 * keep their weight-0 developer-tools classification.
 */
async function awaitCdpCorroborationWindow(bridgePresent: boolean): Promise<boolean> {
  if (!bridgePresent || typeof window === 'undefined') return false;
  const elapsed = Date.now() - PAGE_SESSION_STARTED_AT;
  if (elapsed >= CDP_CORROBORATION_DWELL_MS) return true;
  const deadline = Date.now() + (CDP_CORROBORATION_DWELL_MS - elapsed);
  while (Date.now() < deadline) {
    if (hasGenuineHumanInput()) return false;
    await new Promise<void>((resolve) => setTimeout(resolve, 100));
  }
  return true;
}

/** Framework globals scanned passively (presence only — no tampering with their values). */
const FRAMEWORK_GLOBAL_PATTERN =
  /^(__playwright|__pwInitScripts|__puppeteer|__selenium|__webdriver|cdc_|callPhantom|_phantom)/i;

const IDE_WEBVIEW_UA_PATTERN =
  /(?:^|[\s(])(?:Code|Cursor|OpenCode|Windsurf|VSCodium|vscode-webview)\/[\d.]+/i;

/**
 * Reads the host runtime from immutable facts (the user-agent string and the
 * `process.versions` object Electron exposes) without trusting any single getter.
 * Never throws; an unreachable scope degrades to `none`.
 */
export function detectAutomationEnvironment(
  ua?: string,
  gpuRenderer?: string
): { environment: AutomationEnvironment; electron: boolean; ideWebview: boolean; headlessShell: boolean } {
  const userAgent = ua ?? (typeof navigator !== 'undefined' ? navigator.userAgent || '' : '');
  // Reuse the canonical runtime facts so the UA token, process.versions.electron / .node and
  // host-app tokens all agree with the `runtime` / `host_app` / `client_type` payload fields.
  const facts = detectRuntimeFacts(userAgent);
  const electron = facts.electron;
  const ideWebview = facts.ideWebview || IDE_WEBVIEW_UA_PATTERN.test(userAgent);
  const headlessShell = facts.headlessShell;

  let environment: AutomationEnvironment = 'none';
  if (ideWebview) environment = 'ide_webview';
  else if (electron) environment = 'electron';
  else if (headlessShell) environment = 'headless_shell';
  else if (/swiftshader|llvmpipe|mesa offscreen/i.test((gpuRenderer || '').toLowerCase())) {
    // A software rasterizer is the signature of a GPU-less VM / container. Informational only.
    environment = 'vm';
  }

  return { environment, electron, ideWebview, headlessShell };
}

/** Starts the passive trusted-input tracker (idempotent, capture phase, never blocks). */
export function installTrustedInputTracker(): void {
  if (trustedInputTrackerInstalled || typeof window === 'undefined') return;
  trustedInputTrackerInstalled = true;
  const options: AddEventListenerOptions = { capture: true, passive: true };
  const stamp = (): number => {
    const now = Date.now();
    if (lastTrustedInputAt > 0) {
      const interval = now - lastTrustedInputAt;
      if (interval > 0 && interval < 2000) {
        interactionCounters.inputIntervalsMs.push(interval);
        if (interactionCounters.inputIntervalsMs.length > 64) {
          interactionCounters.inputIntervalsMs.shift();
        }
      }
    }
    if (interactionCounters.firstInteractionAt === 0) interactionCounters.firstInteractionAt = now;
    interactionCounters.lastInteractionAt = now;
    lastTrustedInputAt = now;
    return now;
  };
  try {
    const onPointerDown = (event: Event): void => {
      if (!(event as PointerEvent).isTrusted) return;
      trustedPointerEvents += 1;
      interactionCounters.pointerDowns += 1;
      stamp();
    };
    const onPointerMove = (event: Event): void => {
      if (!(event as PointerEvent).isTrusted) return;
      interactionCounters.pointerMoves += 1;
      const pointer = event as PointerEvent;
      if (Number.isFinite(pointer.clientX) && Number.isFinite(pointer.clientY)) {
        interactionCounters.pointerPositions.push({ x: pointer.clientX, y: pointer.clientY });
        if (interactionCounters.pointerPositions.length > 24) {
          interactionCounters.pointerPositions.shift();
        }
      }
      stamp();
    };
    // A single physical touch fires capture listeners on BOTH window and document; dedupe
    // by event identity so movement/cadence reflect real touches, not double counts.
    const seenTouchEvents = new WeakSet<Event>();
    const touchCoordinates = (event: Event): { x: number; y: number } | null => {
      const touchEvent = event as TouchEvent;
      const list =
        touchEvent.changedTouches && touchEvent.changedTouches.length > 0
          ? touchEvent.changedTouches
          : touchEvent.touches;
      if (!list || list.length === 0) return null;
      const x = Number(list[0].clientX);
      const y = Number(list[0].clientY);
      return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
    };
    const rememberTouchPoint = (point: { x: number; y: number }): void => {
      interactionCounters.touchPositions.push(point);
      if (interactionCounters.touchPositions.length > 24) {
        interactionCounters.touchPositions.shift();
      }
    };
    const onTouchStart = (event: Event): void => {
      if (!(event as TouchEvent).isTrusted || seenTouchEvents.has(event)) return;
      seenTouchEvents.add(event);
      interactionCounters.touchStarts += 1;
      const now = Date.now();
      if (lastTouchStartAt > 0) {
        const interval = now - lastTouchStartAt;
        if (interval > 0 && interval < 2000) {
          interactionCounters.touchIntervalsMs.push(interval);
          if (interactionCounters.touchIntervalsMs.length > 32) {
            interactionCounters.touchIntervalsMs.shift();
          }
        }
      }
      lastTouchStartAt = now;
      const point = touchCoordinates(event);
      if (point) rememberTouchPoint(point);
      stamp();
    };
    const onTouchMove = (event: Event): void => {
      if (!(event as TouchEvent).isTrusted || seenTouchEvents.has(event)) return;
      seenTouchEvents.add(event);
      interactionCounters.touchMoves += 1;
      const point = touchCoordinates(event);
      if (point) rememberTouchPoint(point);
      stamp();
    };
    const onTouchEnd = (event: Event): void => {
      if (!(event as TouchEvent).isTrusted || seenTouchEvents.has(event)) return;
      seenTouchEvents.add(event);
      interactionCounters.touchEnds += 1;
      stamp();
    };
    const onScroll = (event: Event): void => {
      if (!event.isTrusted) return;
      interactionCounters.scrolls += 1;
      stamp();
    };
    // Wheel is counted on window capture ONLY — unlike scroll it bubbles, so a
    // duplicate document listener would double-count every event.
    const onWheel = (event: Event): void => {
      if (!(event as WheelEvent).isTrusted) return;
      interactionCounters.wheels += 1;
      stamp();
    };
    const onKey = (event: Event): void => {
      if (!(event as KeyboardEvent).isTrusted) return;
      trustedKeyEvents += 1;
      interactionCounters.keyDowns += 1;
      const now = Date.now();
      if (lastKeyDownAt > 0) {
        const interval = now - lastKeyDownAt;
        if (interval > 0 && interval < 2000) {
          interactionCounters.keyIntervalsMs.push(interval);
          if (interactionCounters.keyIntervalsMs.length > 32) interactionCounters.keyIntervalsMs.shift();
        }
      }
      lastKeyDownAt = now;
      stamp();
    };
    // Passive Playwright mark-target listeners on BOTH document and window plus a
    // one-shot scan for framework globals. Presence is evidence only; nothing is patched.
    const onMarkTarget = (event: Event): void => {
      if (event.isTrusted === false) return;
      interactionCounters.playwrightMarkTargets += 1;
      stamp();
    };
    window.addEventListener('pointerdown', onPointerDown, options);
    window.addEventListener('pointermove', onPointerMove, options);
    window.addEventListener('keydown', onKey, options);
    window.addEventListener('wheel', onWheel, options);
    window.addEventListener('touchstart', onTouchStart, options);
    window.addEventListener('touchmove', onTouchMove, options);
    window.addEventListener('touchend', onTouchEnd, options);
    window.addEventListener('scroll', onScroll, options);
    document.addEventListener('touchstart', onTouchStart, options);
    document.addEventListener('touchmove', onTouchMove, options);
    document.addEventListener('touchend', onTouchEnd, options);
    document.addEventListener('scroll', onScroll, options);
    document.addEventListener('__playwright_mark_target__', onMarkTarget, options);
    window.addEventListener('__playwright_mark_target__', onMarkTarget, options);
    for (const scope of [window, document] as unknown as Array<Record<string, unknown>>) {
      for (const key of Object.keys(scope)) {
        if (FRAMEWORK_GLOBAL_PATTERN.test(key) && !interactionCounters.frameworkGlobals.includes(key)) {
          interactionCounters.frameworkGlobals.push(key);
        }
      }
    }
  } catch {
    // A blocked listener is not evidence.
  }
}

// Install at module load, before App mount and before the first identify, so genuine
// pre-identify input is visible. The function itself is a no-op without a window.
if (typeof window !== 'undefined') installTrustedInputTracker();

/**
 * ZERO-PII INVARIANT (payload site). `kinematics` is the aggregate motion
 * attestation posted alongside identify/corroborate so the server can award
 * "Corroborated Human". It contains ONLY the scalar statistics below — never
 * coordinates, never timestamps, never key values or key content, never raw
 * event or point arrays. Counts come from `interactionCounters`, which stores
 * counts/interval statistics only; shape features come from the automation.ts
 * kinematics tracker, whose raw trail lives in that module's memory and is
 * never serialized. Every float is rounded to 3 decimals; every shape feature
 * is null when there are too few events to compute it.
 */
export function buildKinematicsPayload(): KinematicsAggregate {
  const counters = interactionCounters;
  // Pointer-family input: moves, presses and touch phases (a touch is pointer activity).
  const pointerEvents =
    counters.pointerMoves +
    counters.pointerDowns +
    counters.touchStarts +
    counters.touchMoves +
    counters.touchEnds;
  // Keyboard: counts only — never key identity/content.
  const keyEvents = counters.keyDowns;
  const scrollEvents = counters.scrolls + counters.wheels;
  const shape = getKinematicsShapeFeatures();
  const interactionMs =
    counters.firstInteractionAt > 0 && counters.lastInteractionAt > counters.firstInteractionAt
      ? counters.lastInteractionAt - counters.firstInteractionAt
      : 0;
  return {
    eventCount: pointerEvents + keyEvents + scrollEvents,
    pointerEvents,
    keyEvents,
    scrollEvents,
    interactionMs,
    brakingRatio: shape.brakingRatio,
    microStructure: shape.microStructure,
    meanTurnAngle: shape.meanTurnAngle,
    turnsWhileFast: shape.turnsWhileFast,
    straightness: shape.straightness,
    speedCv: shape.speedCv,
    minFlightMs: shape.minFlightMs,
    clockMonotonic: shape.clockMonotonic,
    maxSpeedPx: shape.maxSpeedPx,
  };
}

/**
 * Human-corroboration score in [0, 1].
 *
 * CDP / DevTools attachment is not automation by itself; a person is expected to expose
 * ordinary human runtime facts (a real viewport, a visible document, languages, hardware
 * rendering) and, once they interact, trusted input events. A headless shell or a scripted
 * runtime accumulates none of these.
 */
export function measureHumanCorroboration(gpuRenderer?: string): HumanCorroborationResult {
  installTrustedInputTracker();
  const checks: string[] = [];
  let earned = 0;
  let total = 0;
  const add = (condition: boolean, weight: number, label: string): void => {
    total += weight;
    if (condition) {
      earned += weight;
      checks.push(label);
    }
  };

  let outerOk = false;
  let innerOk = false;
  let visible = false;
  let languagesOk = false;
  let nativeChrome = false;
  try {
    outerOk = window.outerWidth > 0 && window.outerHeight > 0;
    innerOk = window.innerWidth >= 320 && window.innerHeight >= 240;
    visible = document.visibilityState === 'visible';
    languagesOk = Array.isArray(navigator.languages) && navigator.languages.length > 0;
    const chromeObject = (window as unknown as { chrome?: { runtime?: unknown } }).chrome;
    nativeChrome = Boolean(chromeObject && typeof chromeObject === 'object');
  } catch {
    // Keep every false.
  }

  // Static runtime facts describe a real desktop runtime (18/22 = 0.82 when all pass).
  // They are corroborating context, NOT proof of a person: CDP escalation keys off the
  // separate `genuineInput` flag below, not off this score.
  add(outerOk, 3, 'non-zero outer viewport');
  add(innerOk, 3, 'desktop-sized inner viewport');
  add(visible, 3, 'document visible');
  add(languagesOk, 3, 'navigator.languages populated');
  add(!/swiftshader|llvmpipe|mesa offscreen/i.test((gpuRenderer || '').toLowerCase()), 3, 'hardware GPU');
  add(nativeChrome, 3, 'window.chrome runtime present');

  // Genuine trusted interaction adds the final 4/22. Without it a perfect static runtime
  // still scores 0.82, but it can never satisfy the CDP-escalation exemption on its own.
  const genuineInput = hasGenuineHumanInput();
  const trustedInput =
    trustedPointerEvents + trustedKeyEvents > 0 ||
    interactionCounters.touchStarts > 0 ||
    interactionCounters.touchMoves > 0 ||
    interactionCounters.touchEnds > 0 ||
    interactionCounters.scrolls > 0;
  total += 4;
  if (genuineInput) {
    earned += 4;
    checks.push('genuine trusted pointer/keyboard/scroll/touch input observed after dwell');
  } else if (trustedInput) {
    // Raw isTrusted input alone earns no human credit: CDP-dispatched Playwright input is
    // isTrusted too, and without human-like cadence/trail it cannot corroborate a person.
    checks.push('raw trusted input observed (human cadence unconfirmed)');
  } else {
    checks.push('no trusted human input observed');
  }
  // An injected automation library makes observed input unattributable to a person.
  if (interactionCounters.frameworkGlobals.length > 0 || interactionCounters.playwrightMarkTargets > 0) {
    earned = Math.max(0, earned - 4);
    checks.push('automation library globals present (input not human-attributable)');
  }

  return {
    score: total > 0 ? Math.round((earned / total) * 100) / 100 : 0,
    checks,
    trustedInput,
    genuineInput,
  };
}

export function detectStealthArtifacts(gpuRenderer?: string): StealthArtifacts {
  const reasons: string[] = [];
  let cdpRuntimeLeak = false;
  let cdpRuntimeProof = false;
  let definitive = false;

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { cdpRuntimeLeak: false, cdpRuntimeProof: false, stealthPluginDetected: false, stealthReasons: [] };
  }

  // Inspector probes. Three independent, non-blocking side-effect checks:
  //  (1) STRONG — CDP Runtime.debug eagerly serialises an Error and invokes
  //      `Error.prepareStackTrace`, a hook page JavaScript never calls itself.
  //  (2) STRONG, INDEPENDENT — a CDP/DevTools object preview eagerly evaluates an
  //      enumerable accessor on a plain object (the classic "getter detects DevTools"
  //      technique). It is a structurally different protocol observable from (1).
  //      Only (1) AND (2) together produce `cdpRuntimeProof`.
  //  (3) WEAK, ENGINE-DEPENDENT — V8 previews `Error.prototype.name` while serialising.
  //      On Android Chrome and other engines this naturally looks non-native, so it is
  //      telemetry only and can NEVER establish bridge proof or tampering on its own.
  //      A human with DevTools open is NEVER branded a bot here (Agent 2 owns the
  //      inspector_state state machine).
  try {
    const errorCtor = Error as unknown as { prepareStackTrace?: unknown };
    const originalPrepare = errorCtor.prepareStackTrace;
    const errorProto = Error.prototype as unknown as Record<string, unknown>;
    const originalNameDescriptor = Object.getOwnPropertyDescriptor(Error.prototype, 'name');
    let prepareInvoked = false;
    let namePreviewReads = 0;

    errorCtor.prepareStackTrace = (error: unknown, stack: unknown) => {
      prepareInvoked = true;
      return typeof originalPrepare === 'function'
        ? (originalPrepare as (e: unknown, s: unknown) => string)(error, stack)
        : '';
    };
    Object.defineProperty(Error.prototype, 'name', {
      configurable: true,
      enumerable: false,
      get() {
        namePreviewReads += 1;
        return originalNameDescriptor && typeof originalNameDescriptor.value === 'string'
          ? originalNameDescriptor.value
          : 'Error';
      },
    });

    // Probe (2): a plain object with a uniquely named enumerable accessor. A CDP /
    // DevTools object preview eagerly serialises the object and invokes the getter;
    // without a protocol debugger the object stays lazy and the getter is never read.
    // This is a structurally different observable from Error.prepareStackTrace (1) and
    // from the engine-dependent Error.prototype.name preview (3).
    let objectPreviewReads = 0;
    const previewProbe: Record<string, unknown> = {};
    Object.defineProperty(previewProbe, '__intelCdpPreview__', {
      enumerable: true,
      configurable: true,
      get() {
        objectPreviewReads += 1;
        return 'preview';
      },
    });

    try {
      console.debug(new Error('intel-cdp-probe'));
      console.debug(previewProbe);
    } catch {
      /* console may be restricted — inconclusive */
    } finally {
      if (originalNameDescriptor) {
        Object.defineProperty(Error.prototype, 'name', originalNameDescriptor);
      } else {
        try {
          delete errorProto.name;
        } catch {
          /* leave the probe getter; still harmless */
        }
      }
      if (originalPrepare === undefined) {
        try {
          delete errorCtor.prepareStackTrace;
        } catch {
          errorCtor.prepareStackTrace = undefined;
        }
      } else {
        errorCtor.prepareStackTrace = originalPrepare;
      }
    }

    inspectorProbes.errorPrototypeNamePreviewReads = namePreviewReads;
    inspectorProbes.nameGetterCount = namePreviewReads;
    inspectorProbes.objectPreviewReads = objectPreviewReads;
    // (3) is WEAK and engine-dependent (it fires naturally on Android Chrome). It is
    // recorded in `inspectorProbes` for telemetry but is deliberately NOT pushed into
    // `reasons`, so it can never corroborate a stealth-plugin or CDP bot verdict.
    // STRONG proof requires BOTH independent protocol observables (1) and (2).
    // `cdpRuntimeLeak` is informational telemetry: the protocol hook alone is enough to
    // record it. STRONG proof (`cdpRuntimeProof`) additionally requires the independent
    // object-preview observable, and is the ONLY thing that may escalate a bot verdict.
    cdpRuntimeLeak = prepareInvoked || objectPreviewReads > 0;
    cdpRuntimeProof = prepareInvoked && objectPreviewReads > 0;
    // Additive protocol-side observation only. It mirrors the STRONG proof but never
    // becomes a second bot verdict, a score input or a DevTools claim.
    inspectorProbes.activeCdpInspection = cdpRuntimeProof;
    if (cdpRuntimeProof) {
      reasons.push('CDP Runtime.enable serialization leak (Error.prepareStackTrace invoked on console.debug)');
    } else if (prepareInvoked) {
      // The protocol hook fired but the second probe could not corroborate it — keep it
      // informational. The `CDP Runtime.enable` prefix excludes it from patch artifacts.
      reasons.push('CDP Runtime.enable serialization hook fired (uncorroborated)');
    }
  } catch (error) {
    inspectorProbes.inspectorProbeError = String(error);
  }

  // Cross-realm descriptor audit in a SHORT-LIVED hidden iframe. Only property descriptors
  // and native SOURCE STRINGS are compared — NEVER cross-realm getter object identity and
  // NEVER `instanceof PluginArray` / `PluginArray.prototype` identity (those break across
  // realms and produce false anti-detect verdicts). The frame is removed immediately.
  try {
    const frame = document.createElement('iframe');
    frame.style.cssText =
      'position:absolute;left:-9999px;top:0;width:1px;height:1px;border:0;opacity:0;';
    frame.setAttribute('aria-hidden', 'true');
    frame.src = 'about:blank';
    document.body.appendChild(frame);
    try {
      const childWindow = frame.contentWindow as (Window & typeof globalThis) | null;
      if (childWindow) {
        const sourceOf = (getter: unknown): string => {
          try {
            return typeof getter === 'function' ? Function.prototype.toString.call(getter) : '';
          } catch {
            return '';
          }
        };
        const protoDescriptor = (
          target: object | undefined,
          key: string
        ): PropertyDescriptor | undefined => {
          try {
            if (!target) return undefined;
            return Object.getOwnPropertyDescriptor(Object.getPrototypeOf(target), key);
          } catch {
            return undefined;
          }
        };
        // Additive shadow observation only — never a bot verdict or score input.
        inspectorProbes.iframeContentWindowEqualsWindow = childWindow === window;
        const childNavProto = childWindow.navigator
          ? Object.getPrototypeOf(childWindow.navigator)
          : undefined;
        const parentNavProto = Object.getPrototypeOf(navigator);
        const childSource = sourceOf(protoDescriptor(childNavProto, 'userAgent')?.get);
        const parentSource = sourceOf(protoDescriptor(parentNavProto, 'userAgent')?.get);
        inspectorProbes.crossRealmNativeDescriptor = /\[native code\]/.test(childSource);
        if (childSource && parentSource && childSource !== parentSource) {
          inspectorProbes.crossRealmGetterSourceMismatch = true;
          reasons.push('Cross-realm navigator.userAgent getter source differs from the top window');
        } else if (childSource && !/\[native code\]/.test(childSource)) {
          reasons.push('Cross-realm navigator.userAgent getter replaced by a non-native function');
        }
      }
    } finally {
      frame.remove();
    }
  } catch {
    // Blocked iframes are inconclusive; never a verdict.
  }

  // `tamper.cyclic-native-absent` — cyclic-prototype tamper audit. A STOCK native
  // function throws TypeError ('Cyclic __proto__ value') when set as its own prototype;
  // a Proxy-wrapped native installs a [[SetPrototypeOf]] trap that swallows the write,
  // so the ABSENCE of that throw is direct evidence of a wrapper. Routed ONLY to the
  // TAMPERING axis (forwarded below via `tamperingLies.prototypeCyclicTrap`, the
  // existing POINTS:0 shadow channel): privacy extensions (CanvasBlocker and friends)
  // wrap canvas/audio natives legitimately, and privacy-hardened browsers must never
  // bot-flag — so this never joins `stealthReasons` / the bot gate.
  try {
    // typeof guards keep an absent constructor (older engines, exotic webviews) from
    // aborting the whole audit on a ReferenceError — each surface is judged on its own.
    const cyclicAuditTargets: Array<() => unknown> = [
      () => (typeof HTMLCanvasElement === 'undefined' ? undefined : HTMLCanvasElement.prototype.toDataURL),
      () =>
        typeof CanvasRenderingContext2D === 'undefined'
          ? undefined
          : CanvasRenderingContext2D.prototype.getImageData,
      () =>
        typeof WebGLRenderingContext === 'undefined'
          ? undefined
          : WebGLRenderingContext.prototype.getParameter,
      () => (typeof AudioBuffer === 'undefined' ? undefined : AudioBuffer.prototype.getChannelData),
    ];
    for (const resolveTarget of cyclicAuditTargets) {
      const fn = resolveTarget() as unknown;
      if (typeof fn !== 'function') continue; // API absent — audit the next surface
      const previousPrototype = Object.getPrototypeOf(fn);
      let threwCyclic = true;
      try {
        Object.setPrototypeOf(fn as object, fn as object);
        threwCyclic = false; // no throw ⇒ the write was swallowed by a Proxy trap
      } catch {
        threwCyclic = true; // stock native: the expected TypeError ('Cyclic …')
      } finally {
        try {
          // Restore whatever the (possibly intercepted) write changed. On a swallowing
          // Proxy the target is untouched and this is a no-op; on exotic hosts it keeps
          // the audit side-effect-free.
          Object.setPrototypeOf(fn as object, previousPrototype);
        } catch {
          // Restoration refused — the tamper evidence is already recorded below.
        }
      }
      if (!threwCyclic) {
        inspectorProbes.tamperCyclicNativeAbsent = true;
        break; // one swallowed write is sufficient evidence; stop mutating surfaces
      }
    }
  } catch {
    // Hostile global scope — the flag stays absent; the audit is never fatal.
  }

  // Patched native accessors across the properties stealth plugins forge.
  const navProto = typeof Navigator !== 'undefined' ? Navigator.prototype : undefined;
  const tamperedGetters: string[] = [];
  for (const property of ['webdriver', 'userAgent', 'platform', 'hardwareConcurrency', 'deviceMemory', 'languages', 'plugins']) {
    if (!isNativeAccessor(navProto, property)) tamperedGetters.push(property);
  }
  if (tamperedGetters.length > 0) {
    reasons.push(`Navigator getters rewritten by a non-native function (${tamperedGetters.join(', ')})`);
  }

  // Non-native Function.prototype.toString: the wrapper used to mask those getters.
  try {
    const fnToString = Function.prototype.toString;
    const nativeSource = Function.prototype.toString.call(fnToString);
    if (!/\[native code\]/.test(nativeSource)) {
      reasons.push('Function.prototype.toString is not native (stealth wrapper)');
    }
  } catch {
    reasons.push('Function.prototype.toString is unreadable (stealth wrapper)');
  }

  // Desktop-Chromium-only integrity checks. Firefox, Safari, Android and iOS never expose
  // window.chrome or the WHATWG PDF plugin set, so these rules must NEVER run on them.
  let desktopChromium = false;
  try {
    const ua = String(navigator.userAgent || '');
    // An Electron UA carries the embedded Chrome token but is a distinct host runtime. Never
    // run Chromium-only "missing window.chrome / PDF plugin" rules against an Electron shell.
    desktopChromium =
      /Chrome\/|Chromium\/|Edg\/|OPR\//i.test(ua) &&
      !/Firefox\/|FxiOS\/|Android|iPhone|iPad|iPod|Mobile/i.test(ua) &&
      !detectRuntimeFacts(ua).electron;
    if (desktopChromium) {
      const chromeObject = (window as unknown as { chrome?: { runtime?: unknown } }).chrome;
      if (!chromeObject || typeof chromeObject !== 'object') {
        reasons.push('Chromium user-agent without a window.chrome object');
      }
    }
  } catch {
    // Ignore.
  }

  // Plugin / MIME integrity uses DESCRIPTOR + SOURCE checks only. `instanceof PluginArray`
  // and getter-object identity are realm-sensitive and are deliberately never used here.
  if (desktopChromium) {
    try {
      const nativeSourceOf = (getter: unknown): string => {
        try {
          return typeof getter === 'function' ? Function.prototype.toString.call(getter) : '';
        } catch {
          return '';
        }
      };
      const navProto = typeof Navigator !== 'undefined' ? Navigator.prototype : undefined;
      const pluginsDescriptor = navProto
        ? Object.getOwnPropertyDescriptor(navProto, 'plugins')
        : undefined;
      const mimeDescriptor = navProto
        ? Object.getOwnPropertyDescriptor(navProto, 'mimeTypes')
        : undefined;
      if (pluginsDescriptor && !/\[native code\]/.test(nativeSourceOf(pluginsDescriptor.get))) {
        reasons.push('navigator.plugins getter is not native (source check)');
      }
      if (mimeDescriptor && !/\[native code\]/.test(nativeSourceOf(mimeDescriptor.get))) {
        reasons.push('navigator.mimeTypes getter is not native (source check)');
      }
      // WHATWG desktop Chromium baseline: 5 PDF viewer plugins, 2 PDF MIME types and
      // pdfViewerEnabled === true. Only a consistent ALL-WRONG shape counts as a spoof.
      const pluginCount = Number(navigator.plugins?.length ?? 0);
      const mimeCount = Number(navigator.mimeTypes?.length ?? 0);
      const pdfMimeCount = Array.from(navigator.mimeTypes ?? []).filter((mime) =>
        /pdf/i.test(mime.type)
      ).length;
      const pdfViewerEnabled = (navigator as unknown as { pdfViewerEnabled?: boolean })
        .pdfViewerEnabled;
      if (pluginCount < 5 && mimeCount < 2 && pdfMimeCount === 0 && pdfViewerEnabled === false) {
        reasons.push('Desktop Chromium PDF plugin/MIME/pdfViewerEnabled baseline missing');
      }
    } catch {
      // Ignore.
    }
  }

  // A software rasterizer is a VM/headless signal, NOT evidence of a stealth plugin. Counting
  // it here made plain SwiftShader headless sessions look like "Puppeteer / Playwright Stealth"
  // and pushed them into the critical tier. Only actual patch artifacts count toward this flag.
  // The CDP Runtime leak is developer-tools evidence by itself (DevTools open, Electron, IDE
  // webview), so it must not combine with one benign quirk into a "stealth plugin" verdict.
  const patchArtifacts = reasons.filter((reason) => !/^CDP Runtime\.enable/.test(reason));
  const stealthPluginDetected = definitive || patchArtifacts.length >= 2;

  return { cdpRuntimeLeak, cdpRuntimeProof, stealthPluginDetected, stealthReasons: reasons };
}

const CDP_GLOBAL_KEY_PATTERN =
  /^cdc_|^\$cdc_|^__\$webdriverAsyncExecutor|^__webdriver|^__selenium|^__fxdriver|^__playwright|^__pwInitScripts|^_phantom|^callPhantom|^domAutomation/i;

/**
 * Bot & automation detection.
 * Checks `navigator.webdriver`, Chrome DevTools Protocol / WebDriver bindings on
 * `window` and `document`, a patched `Navigator.prototype.webdriver` getter,
 * headless User-Agents, software GPUs, zero outer geometry and empty languages.
 */
export function detectBotAndAutomation(
  gpuRenderer: string,
  options?: {
    /** Snapshot from the async dwell decision, so both paths read the same probe result. */
    stealth?: StealthArtifacts;
    human?: HumanCorroborationResult;
    /** True when the identify path waited out the corroboration window with no input. */
    dwellAwaited?: boolean;
    /**
     * Authoritative identify path: a bare `navigator.webdriver` flag is ambiguous on
     * headful, CDP-driven browsers (the automation launch flag sets it), so it is
     * downgraded to telemetry and only corroborated evidence may escalate. Left unset,
     * the low-level detector keeps its legacy hard-flag contract for direct callers.
     */
    bareWebdriverIsSoft?: boolean;
    /** This identify's UA-CH contradiction snapshot (never a sticky module-level state). */
    uaChContradiction?: UaChContradiction;
  }
): BotAutomationSignals {
  const nav = typeof navigator !== 'undefined' ? navigator : undefined;
  let ua = '';
  let webdriver = false;
  try {
    if (nav) {
      ua = nav.userAgent || '';
      webdriver = nav.webdriver === true;
    }
  } catch {
    // Ignore hostile navigator proxies.
  }

  const cdpDetected = scanCdpGlobals();

  const navProto = typeof Navigator !== 'undefined' ? Navigator.prototype : undefined;
  const webdriverGetterTampered = !isNativeAccessor(navProto, 'webdriver');

  const headlessUa = /HeadlessChrome|PhantomJS|SlimerJS/i.test(ua);
  const softwareGpu = /swiftshader|llvmpipe|mesa offscreen/i.test((gpuRenderer || '').toLowerCase());
  let zeroGeometry = false;
  let emptyLanguages = false;
  try {
    zeroGeometry =
      typeof window !== 'undefined' && (window.outerWidth === 0 || window.outerHeight === 0);
    emptyLanguages = !nav || !Array.isArray(nav.languages) || nav.languages.length === 0;
  } catch {
    // Ignore hostile window proxies.
  }
  const isHeadless = headlessUa || zeroGeometry;

  // Run all 19 fingerprintjs/BotD detectors
  const botD19 = detectBotD19Signals(gpuRenderer);

  // Stealth plugins hide every classic flag, so their own patching side effects become the
  // evidence: CDP Runtime serialization, forged native getters, iframe identity leaks.
  const stealth = options?.stealth ?? detectStealthArtifacts(gpuRenderer);

  // A bare `navigator.webdriver` flag is ambiguous on a headful, CDP-driven Chrome: the
  // automation launch flag sets it even when a person drives the session. The authoritative
  // identify path therefore demotes it to telemetry; only the corroborated rules below
  // (real automation bindings, two-probe CDP proof, stealth-plugin artifacts, hard
  // anti-detect signals) may escalate. The low-level detector keeps the legacy hard-flag
  // behavior for direct callers that supply no corroboration context.
  const bareWebdriverAmbiguous = webdriver && options?.bareWebdriverIsSoft === true;
  const effectiveWebdriver = webdriver && !bareWebdriverAmbiguous;

  // Weighted evidence gate. A real person must never be branded as a bot from ambiguous
  // environment quirks: SwiftShader appears whenever hardware acceleration is off (battery
  // saver, blocklisted GPU, Linux), in-app browsers report zero outer geometry, empty
  // languages happen on hardened profiles, and privacy extensions patch the webdriver
  // getter. Only hard signals prove automation on their own: the WebDriver handshake, a
  // CDP binding, an automation user-agent, or a BotD hard detector. Soft signals are
  // recorded as corroboration only and can never flip `isBot`.
  // A patched Navigator.prototype.webdriver getter is NOT proof of automation: privacy
  // extensions and hardened profiles rewrite it routinely. BotD folds both the real
  // `navigator.webdriver` flag and the getter override into `signals.webdriver`, so the
  // getter case is downgraded to `webdriverGetterTampered` (soft) below and only the
  // genuine flag reaches the hard gate.
  const d19Hard =
    Boolean(botD19.signals.user_agent) || Boolean(botD19.signals.distinctive_properties);
  const d19Soft =
    Boolean(botD19.signals.rtt) ||
    Boolean(botD19.signals.plugins_array) ||
    Boolean(botD19.signals.plugins_inconsistency) ||
    Boolean(botD19.signals.window_external) ||
    Boolean(botD19.signals.window_size) ||
    Boolean(botD19.signals.product_sub) ||
    Boolean(botD19.signals.webgl) ||
    Boolean(botD19.signals.notification_permissions);
  const softEvidenceCount =
    (softwareGpu ? 1 : 0) +
    (zeroGeometry ? 1 : 0) +
    (emptyLanguages ? 1 : 0) +
    (webdriverGetterTampered ? 1 : 0) +
    (d19Soft ? 1 : 0);

  // Soft evidence alone is suspicion, never a verdict: two coincidental quirks (an in-app
  // browser with a disabled GPU) must not label a human as automated.
  //
  // CDP Runtime attachment is *developer-tools* evidence, not a bot verdict. Electron apps,
  // IDE webviews (VS Code, Cursor, OpenCode) and any Chromium with DevTools open expose it
  // while a real person is driving the session. Fingerprint Pro makes exactly this split:
  // `developer_tools` is its own signal and `bot` stays `not_detected`. A CDP bridge only
  // stays a bot signal when the runtime is simultaneously headless-shaped (no viewport,
  // no languages, software GPU), which a real window never is.
  const runtimeHost = detectAutomationEnvironment(ua, gpuRenderer);
  const privacyHardenedRuntime = isPrivacyHardenedRuntime(ua, false);
  const human = options?.human ?? measureHumanCorroboration(gpuRenderer);
  // A bare CDP Runtime binding is protocol attachment, NOT a visible DevTools frontend — the
  // envelope reports that as automation_protocol_attached (cdp_attached:true,
  // developer_tools:false) via classifyInspectorState. Only a known IDE webview host or a genuine
  // docked layout (large outer/inner viewport delta) counts as real DevTools evidence here.
  const dockedDevToolsLayout = hasDockedDevToolsLayout();
  const developerTools = runtimeHost.environment === 'ide_webview' || dockedDevToolsLayout;
  // A real docked DevTools layout or a known embedded host is always weight 0, even before
  // the person has interacted — a fresh IDE / Electron / DevTools load must never be branded
  // a bot. A headless stealth runtime has no docked layout, so it cannot hide behind this.
  const exemptHost = dockedDevToolsLayout || runtimeHost.electron || runtimeHost.ideWebview;
  const dwellSatisfied =
    options?.dwellAwaited === true || Date.now() - PAGE_SESSION_STARTED_AT >= CDP_CORROBORATION_DWELL_MS;
  const headlessShapedCdp =
    stealth.cdpRuntimeProof &&
    dwellSatisfied &&
    !exemptHost &&
    human.score < 0.34 &&
    !privacyHardenedRuntime &&
    (zeroGeometry || emptyLanguages || softwareGpu);
  // ---- Corroborated CDP escalation ----------------------------------------------------
  // A stealth runtime that hides `navigator.webdriver` behind a native-looking getter and
  // keeps a normal desktop UA previously earned a "Verified Human" verdict: static geometry
  // scored high even though nobody ever touched the page, and the live CDP bridge was weight
  // 0. Now ONLY STRONG bridge proof — real automation binding globals, or a CDP Runtime.enable
  // leak corroborated by a second independent protocol probe — left uncorroborated by genuine
  // trusted input after the dwell window, escalates to a bot. Engine-dependent artifacts
  // (webdriver getter descriptors, Error.prototype.name previews, cross-realm getter diffs)
  // are explicitly NOT bridge proof. Electron / IDE / docked-DevTools hosts stay weight 0.
  // Privacy-hardened runtimes (Tor / RFP / Firefox / Safari / Brave) keep their exemption;
  // a software GPU is NOT bridge evidence (SwiftShader on its own remains exempt).
  const bridgeEvidence = collectCdpBridgeEvidence(stealth, ua);
  const corroboratedCdpBot =
    bridgeEvidence.length > 0 &&
    dwellSatisfied &&
    !human.genuineInput &&
    !privacyHardenedRuntime &&
    !exemptHost;

  // Research-backed corroboration rule (incolumitas / Fingerprint Pro): patch artifacts from
  // privacy extensions are "suspicious", never a verdict. A stealth plugin only reaches the
  // bot gate once a dwell has elapsed with no genuine human input, and never on a
  // privacy-hardened runtime. First-sample privacy users keep their human classification.
  const humanCorroborated = human.genuineInput || privacyHardenedRuntime || !dwellSatisfied;
  const stealthBot =
    stealth.stealthPluginDetected &&
    !humanCorroborated &&
    !privacyHardenedRuntime &&
    !exemptHost;
  const cdpEscalationReason =
    'Stealth automation: corroborated CDP runtime bridge with no trusted human input after dwell';

  const isBot =
    effectiveWebdriver ||
    cdpDetected ||
    headlessUa ||
    d19Hard ||
    stealthBot ||
    headlessShapedCdp ||
    corroboratedCdpBot;
  const botSuspicion =
    !isBot &&
    (softEvidenceCount >= 2 || (stealth.stealthPluginDetected && humanCorroborated));
  let botReason = 'Verified human runtime & native DOM prototypes';
  const allBotReasons: string[] = [];

  if (effectiveWebdriver) {
    botReason = 'navigator.webdriver flag is enabled (WebDriver controlled session)';
  } else if (cdpDetected) {
    botReason = 'Chrome DevTools Protocol binding exposed on window/document';
  } else if (headlessUa) {
    botReason = 'Headless browser User-Agent signature detected';
  } else if (d19Hard) {
    botReason = botD19.reasons[0] || 'BotD hard automation signal detected';
  } else if (corroboratedCdpBot) {
    botReason = cdpEscalationReason;
  } else if (stealthBot) {
    botReason =
      stealth.stealthReasons[0] || 'Stealth automation plugin artifacts detected';
  } else if (headlessShapedCdp) {
    botReason = 'Headless-shaped runtime with a CDP Runtime session attached';
  } else if (botSuspicion) {
    botReason = `Low-confidence environment quirks (${softEvidenceCount} soft signals)`;
  } else if (developerTools) {
    botReason = runtimeHost.ideWebview
      ? 'Verified human session inside an IDE webview with a DevTools protocol bridge'
      : runtimeHost.electron
      ? 'Verified human session inside an Electron shell with a DevTools protocol bridge'
      : 'Verified human session with a Chrome DevTools protocol bridge attached';
  }

  if (botReason !== 'Verified human runtime & native DOM prototypes') {
    allBotReasons.push(botReason);
  }
  if (isBot) {
    for (const reason of stealth.stealthReasons) {
      if (!allBotReasons.includes(reason)) allBotReasons.push(reason);
    }
  }
  if (corroboratedCdpBot) {
    // The CDP inspector probe is normally weight-0 developer-tools evidence. Once the
    // dwell has elapsed with no trusted human input, the same artifacts become automation
    // evidence. Keep them verbose so the server's automation-targeted-tampering check can
    // escalate the bot_type to `stealth_automation`.
    for (const evidence of bridgeEvidence) {
      if (!allBotReasons.includes(evidence)) allBotReasons.push(evidence);
    }
    if (!allBotReasons.includes(cdpEscalationReason)) allBotReasons.push(cdpEscalationReason);
  }
  if (isBot && botD19.detected) {
    allBotReasons.push(...botD19.reasons.filter((reason) => reason !== botReason));
  }
  // Detail/verdict invariant: the human default must never sit next to a bot verdict.
  if (isBot && botReason === 'Verified human runtime & native DOM prototypes') {
    botReason = allBotReasons[0] || 'Hard automation artifact detected';
  }
  // Informational only: an attached DevTools / CDP bridge on an otherwise human runtime.
  if (developerTools && !isBot && allBotReasons.length === 0) {
    allBotReasons.push(
      `Developer tools attached (${runtimeHost.environment}) — informational, not automation`
    );
  }

  return {
    isBot,
    isHeadless:
      isHeadless || botD19.signals.window_size || botD19.signals.user_agent,
    botReason,
    // A bare webdriver flag explained by a CDP bridge is telemetry, not a published
    // automation input (the server must not read it as a hard WebDriver handshake).
    webdriver: effectiveWebdriver,
    cdpDetected: cdpDetected || botD19.signals.distinctive_properties || corroboratedCdpBot,
    botSignals: allBotReasons,
    botSuspicion,
    cdpRuntimeLeak: stealth.cdpRuntimeLeak,
    stealthPluginDetected: stealthBot || corroboratedCdpBot,
    developerTools,
    automationEnvironment: runtimeHost.environment,
    humanCorroboration: human.score,
    interactionEvidence: getInteractionEvidence(),
    corroboratedCdpEscalation: corroboratedCdpBot,
    cdpBridgeEvidence: bridgeEvidence,
    inspectorProbes: { ...inspectorProbes },
  };
}

/**
 * Client-side Tor Browser fingerprint.
 *
 * Tor Browser ships the Resist Fingerprinting (RFP) patch set, and several of those patches are
 * directly observable from page JavaScript: a fixed UTC timezone, a clamped
 * `navigator.hardwareConcurrency`, forced letterboxing viewports (multiples of 200 x 100), a
 * Gecko-only engine and an OPFS write rejection. A single signal proves nothing (a Firefox user
 * in UTC is not a Tor user), so the verdict requires the Gecko engine *and* at least two
 * independent RFP signals. Never throws.
 */
export function detectTorBrowserClient(
  browserDevice: Pick<BrowserDeviceInfo, 'browser' | 'platform' | 'timezone' | 'screenResolution' | 'pixelRatio'>,
  hardwareSignals: Pick<HardwareSignals, 'cpuCores' | 'deviceMemoryGb' | 'gpuVendor' | 'gpuRenderer'>,
  incognitoMethod: string
): { detected: boolean; confirmed: boolean; signals: string[]; reasons: string[] } {
  const signals: string[] = [];
  const reasons: string[] = [];

  const browserLabel = `${browserDevice.browser || ''} ${browserDevice.platform || ''}`;
  const geckoEngine = /firefox|gecko|spidermonkey/i.test(browserLabel);
  if (!geckoEngine) return { detected: false, confirmed: false, signals, reasons };

  signals.push('gecko-engine');

  // Dedicated RFP confirmation gate. A Chromium stealth plugin can spoof a Firefox UA,
  // but it cannot change the JavaScript engine or remove Chromium-only surfaces.
  let geckoRuntime = false;
  let chromiumArtifact = false;
  try {
    geckoRuntime = getEngineErrorLength() === 25; // SpiderMonkey (V8 = 51)
    const scope = window as unknown as { chrome?: unknown };
    // A bare navigator.webdriver flag is NOT a Chromium artifact: CDP-driven headful Chrome
    // and privacy tooling both set it. Only concrete Chromium surfaces may reject the Gecko
    // engine here, so genuine Tor / RFP sessions keep their exemption.
    chromiumArtifact =
      /Chrome\/|Chromium\/|Edg\/|OPR\//i.test(navigator.userAgent || '') ||
      Boolean((navigator as unknown as { userAgentData?: unknown }).userAgentData) ||
      Boolean(scope.chrome);
  } catch {
    // Hostile proxy: abstain from confirmation rather than trust the spoofable UA.
  }
  if (chromiumArtifact) return { detected: false, confirmed: false, signals, reasons };

  const timezone = (browserDevice.timezone || '').trim();
  if (/^(utc|etc\/utc|gmt)$/i.test(timezone)) {
    signals.push('tor-browser-rfp-timezone-utc');
    reasons.push('RFP forces the browser timezone to UTC');
  }

  let viewportWidth = 0;
  let viewportHeight = 0;
  let screenWidth = 0;
  let screenHeight = 0;
  try {
    if (typeof window !== 'undefined') {
      viewportWidth = window.innerWidth || 0;
      viewportHeight = window.innerHeight || 0;
      screenWidth = window.screen?.width ?? 0;
      screenHeight = window.screen?.height ?? 0;
    }
  } catch {
    // Hostile window proxy: letterboxing cannot be measured.
  }
  const letterboxed =
    viewportWidth >= 200 &&
    viewportHeight >= 100 &&
    viewportWidth % 200 === 0 &&
    viewportHeight % 100 === 0;
  if (letterboxed) {
    signals.push('tor-letterboxing-viewport');
    reasons.push(`Letterboxed viewport ${viewportWidth}x${viewportHeight} (200 x 100 steps)`);
  }
  if (
    screenWidth > 0 &&
    screenHeight > 0 &&
    screenWidth === viewportWidth &&
    screenHeight === viewportHeight
  ) {
    signals.push('tor-letterboxing-viewport');
    reasons.push('Viewport is pinned to the reported screen size (letterboxing)');
  }

  const cpuCores = hardwareSignals.cpuCores;
  if (cpuCores !== null && cpuCores !== undefined && cpuCores === 2) {
    const pixelRatio = Number.parseFloat(browserDevice.pixelRatio || '');
    const dprDetail =
      Number.isFinite(pixelRatio) && pixelRatio >= 1 && pixelRatio <= 2
        ? `, DPR ${pixelRatio}`
        : '';
    signals.push('tor-browser-rfp-hardware-clamp');
    reasons.push(`RFP clamps navigator.hardwareConcurrency to ${cpuCores}${dprDetail}`);
  }

  if (incognitoMethod === METHOD_PRIVATE_STORAGE) {
    signals.push('tor-private-storage-rejected');
    reasons.push('Private-mode storage write rejected by the hardened browser');
  }

  const uniqueSignals = Array.from(new Set(signals));
  const rfpSignals = uniqueSignals.filter((signal) => signal !== 'gecko-engine');
  const detected = geckoEngine && rfpSignals.length >= 2;
  // Confirmed = genuine Gecko runtime + RFP evidence + no Chromium-only surfaces.
  // This is the ONLY condition allowed to suppress RFP-induced tamper false positives.
  const confirmed = detected && geckoRuntime;
  return { detected, confirmed, signals: uniqueSignals, reasons };
}

/**
 * Private / Incognito browsing assessment.
 *
 * Modern Chromium no longer differs in raw quota: both a normal and an
 * off-the-record context report `quota = usage + 10 GiB`. The surviving physics
 * are (a) headroom on Chrome 147+ (normal `usage + 10.0 GiB`, Incognito
 * `usage + 9.0 GiB`), (b) the legacy `webkitTemporaryStorage` quota versus the
 * JS heap limit, and (c) IndexedDB commit durability: an off-the-record store
 * lives in RAM, so a `strict` (fsync) transaction finishes as fast as a
 * `relaxed` one. Firefox and Safari are probed through OPFS / IndexedDB
 * restrictions instead. Every probe is time-boxed, never throws and leaves no
 * database behind.
 */
export interface PrivateBrowsingAssessment {
  likely: boolean;
  confidence: number;
  quotaMb: number | null;
  reasons: string[];
}

/**
 * Normalises a thrown DOMException / Error into a testable name + message pair.
 */
function errorLooksLike(error: unknown, pattern: RegExp): boolean {
  if (!error) return false;
  if (error instanceof Error) {
    return pattern.test(error.name) || pattern.test(error.message);
  }
  if (typeof error === 'object') {
    const record = error as Record<string, unknown>;
    const name = typeof record.name === 'string' ? record.name : '';
    const message = typeof record.message === 'string' ? record.message : '';
    return pattern.test(name) || pattern.test(message);
  }
  return pattern.test(String(error));
}

/**
 * A rejection that literally names private browsing / off-the-record storage.
 * A normal profile never produces such a string, so this is DECISIVE evidence —
 * never a heuristic. It is the only class of signal allowed to decide incognito
 * on its own outside a decisive OPFS entry-point/write rejection.
 */
const PRIVATE_MODE_ERROR_PATTERN =
  /incognito|off[\s-]?the[\s-]?record|private[\s-]?(?:browsing|mode|window|context|storage|profile)/i;

/**
 * Broader off-the-record rejection language (SecurityError / NotAllowedError /
 * permission-denied / transient / disabled-storage). Ambiguous on its own —
 * corroboration only, never decisive.
 */
const OTR_REJECTION_PATTERN =
  /SecurityError|NotAllowedError|InvalidStateError|NotSupportedError|permission|denied|not allowed|blocked|transient|ephemeral|storage\s+(?:is\s+)?disabled/i;

interface PrivateErrorClass {
  /** The error literally names private/incognito browsing — decisive. */
  literal: boolean;
  /** The error looks like an off-the-record storage restriction. */
  restricted: boolean;
}

const NO_PRIVATE_SIGNAL: PrivateErrorClass = { literal: false, restricted: false };

function classifyPrivateError(error: unknown): PrivateErrorClass {
  if (!error) return NO_PRIVATE_SIGNAL;
  let name = '';
  let message = '';
  if (error instanceof Error) {
    name = error.name || '';
    message = error.message || '';
  } else if (typeof error === 'object') {
    const record = error as Record<string, unknown>;
    name = typeof record.name === 'string' ? record.name : '';
    message = typeof record.message === 'string' ? record.message : '';
  } else {
    message = String(error);
  }
  const literal = PRIVATE_MODE_ERROR_PATTERN.test(name) || PRIVATE_MODE_ERROR_PATTERN.test(message);
  const restricted =
    literal || OTR_REJECTION_PATTERN.test(name) || OTR_REJECTION_PATTERN.test(message);
  return { literal, restricted };
}

function mergePrivateSignals(...signals: PrivateErrorClass[]): PrivateErrorClass {
  return {
    literal: signals.some((signal) => signal.literal),
    restricted: signals.some((signal) => signal.restricted),
  };
}

/** Resolves `work`, or `fallback` inside `ms`; a late rejection is swallowed. */
function withDeadline<T>(work: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise<T>((resolve) => {
    let settled = false;
    const timer = setTimeout(() => finish(fallback), ms);
    function finish(value: T): void {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    }
    work.then(finish, () => finish(fallback));
  });
}

/**
 * Layer 1 — Chromium IndexedDB commit-durability physics (detectIncognito v1.9.0).
 *
 * A normal profile fsyncs `strict` transactions to disk, so `strict` commits are
 * measurably slower than `relaxed` ones. An off-the-record profile keeps IndexedDB
 * in RAM and the ratio collapses toward 1.0. Returns the median
 * `strict / relaxed` ratio, or `null` when the browser ignores the durability hint
 * or the probe cannot finish inside its budget. The database is always closed and
 * deleted through the `settled`-guarded `finish()`.
 */
interface IdbDurabilityProbe {
  /** Trimmed-median strict/relaxed commit ratio, or null when inconclusive. */
  ratio: number | null;
  /** True when the trimmed spread is too wide (or too few rounds) to trust. */
  highVariance: boolean;
  /* --- RS-J additive raw evidence. Recorded only; never read by a decision path. ------- */
  durabilityHintHonored?: boolean;
  payloadBytes?: number;
  writesPerBlock?: number;
  roundsExecuted?: number;
  elapsedMs?: number;
  relaxedMs?: number[];
  strictMs?: number[];
  ratios?: number[];
  medianRatio?: number | null;
  idbError?: string | null;
}

/** Shared inconclusive sentinel — never treated as incognito evidence. */
const IDB_INCONCLUSIVE: IdbDurabilityProbe = { ratio: null, highVariance: true };

async function probeChromiumIdbDurability(): Promise<IdbDurabilityProbe> {
  if (typeof indexedDB === 'undefined') return IDB_INCONCLUSIVE;
  const PAYLOAD = 16384;
  const WRITES = 15;
  const ROUNDS = 15;
  const MIN_ROUNDS = 7;
  const CAP_MS = 1000;
  const dbName = '__di_' + Math.random().toString(36).slice(2);
  const payload = new Uint8Array(PAYLOAD);

  return new Promise<IdbDurabilityProbe>((resolve) => {
    let settled = false;
    // RS-J raw evidence accumulators — observation only, never a decision input.
    let honored = false;
    let roundsExecuted = 0;
    let elapsedMs = 0;
    let idbError: string | null = null;
    const relaxedMs: number[] = [];
    const strictMs: number[] = [];
    const roundRatios: number[] = [];
    const makeProbe = (ratio: number | null, highVariance: boolean): IdbDurabilityProbe => ({
      ratio,
      highVariance,
      durabilityHintHonored: honored,
      payloadBytes: PAYLOAD,
      writesPerBlock: WRITES,
      roundsExecuted,
      elapsedMs,
      relaxedMs: [...relaxedMs],
      strictMs: [...strictMs],
      ratios: [...roundRatios],
      medianRatio: ratio,
      idbError,
    });
    const finish = (val: IdbDurabilityProbe, db?: IDBDatabase) => {
      if (settled) return;
      settled = true;
      try { db?.close(); } catch { /* ignore */ }
      try { indexedDB.deleteDatabase(dbName); } catch { /* ignore */ }
      resolve(val);
    };
    const safetyTimer = setTimeout(() => finish(IDB_INCONCLUSIVE), 1400);
    try {
      const req = indexedDB.open(dbName, 1);
      req.onupgradeneeded = () => { req.result.createObjectStore('s'); };
      req.onerror = () => {
        idbError = errorIdentity(req.error).message ?? errorIdentity(req.error).name ?? 'IDB open failed';
        clearTimeout(safetyTimer);
        finish(makeProbe(null, true));
      };
      req.onsuccess = () => {
        const db = req.result;
        try {
          const t = (db as unknown as {
            transaction: (store: string, mode: string, opts: { durability: string }) => IDBTransaction & { durability?: string };
          }).transaction('s', 'readwrite', { durability: 'strict' });
          honored = t.durability === 'strict';
          t.abort();
        } catch (error) { honored = false; idbError = errorIdentity(error).message ?? errorIdentity(error).name ?? null; }
        if (!honored) { clearTimeout(safetyTimer); finish(makeProbe(null, true), db); return; }

        const block = (durability: 'strict' | 'relaxed'): Promise<number> =>
          new Promise((res, rej) => {
            const t0 = performance.now();
            let i = 0;
            const step = (): void => {
              if (i === WRITES) {
                const ms = performance.now() - t0;
                (durability === 'relaxed' ? relaxedMs : strictMs).push(ms);
                res(ms);
                return;
              }
              const tx = (db as unknown as {
                transaction: (store: string, mode: string, opts: { durability: string }) => IDBTransaction;
              }).transaction('s', 'readwrite', { durability });
              tx.objectStore('s').put(payload, i);
              i++;
              tx.oncomplete = step;
              tx.onerror = tx.onabort = () => {
                const identity = errorIdentity(tx.error);
                idbError = identity.message ?? identity.name ?? null;
                rej(tx.error);
              };
            };
            step();
          });

        void (async () => {
          const start = performance.now();
          await block('relaxed');
          await block('strict'); // warm-up discarded
          // Interleave the measurement order so a monotonic IO/clock drift cannot bias
          // the ratio: even rounds relax→strict, odd rounds strict→relax.
          for (let r = 0; r < ROUNDS; r++) {
            let rel: number;
            let str: number;
            if (r % 2 === 0) {
              rel = await block('relaxed');
              str = await block('strict');
            } else {
              str = await block('strict');
              rel = await block('relaxed');
            }
            roundRatios.push(rel > 0 ? str / rel : Infinity);
            if (roundRatios.length >= MIN_ROUNDS && performance.now() - start >= CAP_MS) break;
          }
          roundsExecuted = roundRatios.length;
          elapsedMs = performance.now() - start;
          // Trimmed median: drop one fastest and one slowest round before taking the
          // median, so a single scheduler hiccup cannot move the verdict across the
          // deadband. This is the interleaved trimmed-median gate used on Chromium 51.
          const finite = roundRatios.filter((v) => Number.isFinite(v)).sort((a, b) => a - b);
          const trimmed = finite.length >= 5 ? finite.slice(1, -1) : finite;
          const median = trimmed.length > 0 ? trimmed[trimmed.length >> 1] : null;
          // High variance = optimistic majority (below the trimmed median) or a wide
          // spread across the whole sample. Combined with a too-small sample this is
          // the "high variance = inconclusive" arm of the deadband.
          const spread = trimmed.length >= 2 ? trimmed[trimmed.length - 1] - trimmed[0] : Infinity;
          const belowMedian = median !== null ? trimmed.filter((v) => v < median).length : 0;
          const highVariance =
            median === null ||
            trimmed.length < 5 ||
            !(spread <= 0.9) ||
            belowMedian > Math.ceil(trimmed.length / 2);
          clearTimeout(safetyTimer);
          if (median === null || !Number.isFinite(median) || highVariance) {
            finish(
              median !== null && Number.isFinite(median)
                ? makeProbe(Number(median.toFixed(3)), true)
                : makeProbe(null, true),
              db
            );
          } else {
            finish(makeProbe(Number(median.toFixed(3)), false), db);
          }
        })().catch((error) => {
          const identity = errorIdentity(error);
          idbError = identity.message ?? identity.name ?? null;
          clearTimeout(safetyTimer);
          finish(makeProbe(null, true), db);
        });
      };
    } catch { clearTimeout(safetyTimer); finish(IDB_INCONCLUSIVE); }
  });
}

interface OpfsFlushProbeResult {
  medianFlushMs: number;
  flushToWriteRatio: number;
}

/**
 * Layer 2 — Chromium OPFS synchronous-access-handle flush physics.
 *
 * A dedicated inline Blob worker opens an OPFS file through `createSyncAccessHandle()`,
 * warms up one `write` + `flush`, then times 9 rounds of a 32 KiB `write()` and a
 * `flush()`. On a disk-backed profile `flush()` costs real I/O; inside an off-the-record
 * context the write-back goes to RAM and the flush median collapses. The worker and the
 * OPFS entry are always released, on every path.
 */
async function probeChromiumOpfsWorkerFlush(): Promise<OpfsFlushProbeResult | null> {
  if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
    return null;
  }
  const storage =
    typeof navigator !== 'undefined'
      ? (navigator.storage as (StorageManager & { getDirectory?: () => Promise<unknown> }) | undefined)
      : undefined;
  if (!storage || typeof storage.getDirectory !== 'function') return null;

  // Generated on the main thread so cleanup also works when the worker is terminated
  // mid-probe by the 600 ms timeout (a terminated worker never runs its own finally).
  const opfsEntryName = '__intel_opfs_' + Math.random().toString(36).slice(2);

  const workerSource = `
    self.onmessage = async () => {
      let root = null;
      let access = null;
      const name = '${opfsEntryName}';
      try {
        root = await navigator.storage.getDirectory();
        const handle = await root.getFileHandle(name, { create: true });
        if (typeof handle.createSyncAccessHandle !== 'function') {
          self.postMessage(null);
          return;
        }
        access = await handle.createSyncAccessHandle();
        const buffer = new Uint8Array(32768);
        const writeMs = [];
        const flushMs = [];
        for (let warm = 0; warm < 1; warm++) {
          access.write(buffer, { at: 0 });
          access.flush();
        }
        for (let round = 0; round < 9; round++) {
          const w0 = performance.now();
          access.write(buffer, { at: 0 });
          const w1 = performance.now();
          access.flush();
          const w2 = performance.now();
          writeMs.push(w1 - w0);
          flushMs.push(w2 - w1);
        }
        writeMs.sort((a, b) => a - b);
        flushMs.sort((a, b) => a - b);
        const medianWrite = writeMs[writeMs.length >> 1];
        const medianFlush = flushMs[flushMs.length >> 1];
        self.postMessage({
          medianFlushMs: Number(medianFlush.toFixed(4)),
          flushToWriteRatio: Number((medianWrite > 0 ? medianFlush / medianWrite : 0).toFixed(3)),
        });
      } catch {
        self.postMessage(null);
      } finally {
        try { if (access) access.close(); } catch (e) { /* ignore */ }
        try { if (root) await root.removeEntry(name); } catch (e) { /* ignore */ }
      }
    };
  `;

  let blobUrl: string | null = null;
  let worker: Worker | null = null;

  return new Promise<OpfsFlushProbeResult | null>((resolve) => {
    let settled = false;
    const finish = (value: OpfsFlushProbeResult | null): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try { worker?.terminate(); } catch { /* ignore */ }
      try { if (blobUrl) URL.revokeObjectURL(blobUrl); } catch { /* ignore */ }
      // Best-effort OPFS cleanup on the main thread: the worker may have been
      // terminated before its own finally block could remove the entry.
      void (async () => {
        try {
          const dir = (await storage.getDirectory?.()) as
            | { removeEntry?: (name: string) => Promise<void> }
            | undefined;
          await dir?.removeEntry?.(opfsEntryName);
        } catch {
          /* ignore */
        }
      })();
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), 600);

    try {
      blobUrl = URL.createObjectURL(new Blob([workerSource], { type: 'text/javascript' }));
      worker = new Worker(blobUrl);
      worker.onmessage = (event: MessageEvent) => {
        const data = (event.data ?? null) as OpfsFlushProbeResult | null;
        if (
          data &&
          typeof data.medianFlushMs === 'number' &&
          Number.isFinite(data.medianFlushMs) &&
          typeof data.flushToWriteRatio === 'number' &&
          Number.isFinite(data.flushToWriteRatio)
        ) {
          finish(data);
        } else {
          finish(null);
        }
      };
      worker.onerror = (event: ErrorEvent) => {
        // RS-J observation only: an explicit CSP denial is recorded verbatim as a confounder.
        const message =
          event && typeof event.message === 'string'
            ? event.message
            : '';
        if (/content security policy|\bcsp\b/i.test(message)) {
          lastOpfsWorkerBlockedByCsp = true;
        }
        finish(null);
      };
      worker.postMessage('run');
    } catch {
      finish(null);
    }
  });
}

/**
 * Probes the Origin Private File System entry point. A rejected promise is the
 * private-mode signal on Firefox (SecurityError) and Safari (transient reason).
 */
async function probeOpfsDirectory(): Promise<
  { status: 'resolved' } | { status: 'rejected'; error: unknown } | { status: 'unsupported' }
> {
  const storage =
    typeof navigator !== 'undefined'
      ? (navigator.storage as (StorageManager & { getDirectory?: () => Promise<unknown> }) | undefined)
      : undefined;
  if (!storage || typeof storage.getDirectory !== 'function') {
    return { status: 'unsupported' };
  }
  try {
    await storage.getDirectory();
    return { status: 'resolved' };
  } catch (error) {
    return { status: 'rejected', error };
  }
}

/**
 * True when an OPFS entry-point rejection is a decisive off-the-record denial.
 * A literal private-mode string is always decisive; a bare SecurityError /
 * NotAllowedError is decisive too because a top-level, non-persistent context
 * cannot produce it for any ordinary reason. `InvalidStateError` is noisier and
 * needs OTR wording before it can decide anything.
 */
function opfsRejectionIsDecisive(
  probe: Awaited<ReturnType<typeof probeOpfsDirectory>>
): boolean {
  if (probe.status !== 'rejected') return false;
  const classified = classifyPrivateError(probe.error);
  if (classified.literal) return true;
  if (errorLooksLike(probe.error, /SecurityError|NotAllowedError/i)) return true;
  return errorLooksLike(probe.error, /InvalidStateError/i) && classified.restricted;
}

/**
 * An OPFS *write* attempt. In modern Chrome incognito `getDirectory()` frequently
 * resolves, so the entry point alone is not enough; a denied file write inside a
 * top-level, non-persistent context is an equally deterministic private signal.
 * Any timeout, unrelated quota failure or missing API yields "no evidence".
 */
async function probeChromiumOpfsWrite(): Promise<PrivateErrorClass> {
  const storage =
    typeof navigator !== 'undefined'
      ? (navigator.storage as (StorageManager & { getDirectory?: () => Promise<unknown> }) | undefined)
      : undefined;
  if (!storage || typeof storage.getDirectory !== 'function') return NO_PRIVATE_SIGNAL;

  const name = '__intel_pb_opfs_' + Math.random().toString(36).slice(2);
  let failure: unknown = null;
  try {
    failure = await withDeadline<unknown>(
      (async () => {
        const root = (await storage.getDirectory()) as {
          getFileHandle?: (
            name: string,
            options?: { create?: boolean }
          ) => Promise<{
            createWritable?: () => Promise<{
              write: (data: string) => Promise<void>;
              close: () => Promise<void>;
            }>;
          }>;
        } | null;
        const handle = await root?.getFileHandle?.(name, { create: true });
        const writable = await handle?.createWritable?.();
        if (!writable) return null;
        await writable.write('1');
        await writable.close();
        return null;
      })().then(
        () => null,
        (error) => error
      ),
      300,
      null
    );
  } catch {
    failure = null;
  }
  try {
    const root = (await storage.getDirectory()) as
      | { removeEntry?: (name: string) => Promise<void> }
      | undefined;
    await root?.removeEntry?.(name);
  } catch {
    /* best-effort cleanup */
  }
  if (!failure) return NO_PRIVATE_SIGNAL;
  const classified = classifyPrivateError(failure);
  if (errorLooksLike(failure, /SecurityError|NotAllowedError/i)) {
    return { literal: classified.literal, restricted: true };
  }
  return classified;
}

interface ChromiumAuxiliarySignals {
  /** Decisive: an API rejection literally named private browsing. */
  literal: boolean;
  /** Corroboration: an OTR-consistent API restriction, never sufficient alone. */
  restricted: boolean;
  /** Weak context (quota / UA-CH / legacy chrome surface) — telemetry only. */
  weak: boolean;
}

/**
 * Chromium-only, strictly FAIL-OPEN auxiliary private-browsing probes.
 *
 * Every sub-probe contributes evidence ONLY when an API that works in a normal
 * profile is restricted, or when an error literally names private browsing.
 * Missing APIs, silence, timeouts and unrelated failures always mean
 * "no evidence" — never "normal", never "private". Generic OTR-shaped denials
 * can only corroborate the IndexedDB ratio; only literal private-mode wording
 * may decide incognito outright. No mobile/desktop assumptions are involved.
 */
async function probeChromiumAuxiliarySignals(
  ua: string,
  quotaBytes: number | null
): Promise<ChromiumAuxiliarySignals> {
  const errors: PrivateErrorClass[] = [];
  let weak = false;

  // (a) Storage estimate: legacy OTR reported a quota far below the JS heap limit,
  // while the modern static quota (usage + ~10 GiB) always sits well above it in a
  // normal profile. Weak context only — never allowed to decide anything.
  try {
    const heap = readJsHeapSizeLimit();
    if (quotaBytes !== null && heap !== null && quotaBytes < heap * 0.8) weak = true;
  } catch {
    /* ignore */
  }

  // (b) Credential Management and CookieStore restrictions in off-the-record
  // profiles. Silent password-only reads; no UI, writes or side effects.
  try {
    const credentials = typeof navigator !== 'undefined' ? navigator.credentials : undefined;
    if (credentials && typeof credentials.get === 'function') {
      const requestOptions = { password: true, mediation: 'silent' } as CredentialRequestOptions;
      const failure = await withDeadline<unknown>(
        Promise.resolve()
          .then(() => credentials.get(requestOptions))
          .then(
            () => null,
            (error) => error
          ),
        250,
        null
      );
      if (failure) {
        const classified = classifyPrivateError(failure);
        if (classified.literal) errors.push(classified);
        else if (classified.restricted && errorLooksLike(failure, /NotAllowedError|SecurityError/i)) {
          errors.push({ literal: false, restricted: true });
        }
      }
    }
  } catch {
    /* ignore */
  }
  try {
    const cookieStore =
      typeof window !== 'undefined'
        ? (window as unknown as { cookieStore?: { getAll?: () => Promise<unknown> } }).cookieStore
        : undefined;
    if (cookieStore && typeof cookieStore.getAll === 'function') {
      const failure = await withDeadline<unknown>(
        Promise.resolve()
          .then(() => cookieStore.getAll!())
          .then(
            () => null,
            (error) => error
          ),
        250,
        null
      );
      if (failure) {
        const classified = classifyPrivateError(failure);
        if (classified.literal) errors.push(classified);
        else if (classified.restricted && errorLooksLike(failure, /NotAllowedError|SecurityError/i)) {
          errors.push({ literal: false, restricted: true });
        }
      }
    }
  } catch {
    /* ignore */
  }

  // (c) User-Agent Client Hints: literal private-mode rejections are decisive;
  // a missing low-entropy brand list on a UA-CH-capable engine is weak context.
  try {
    const uaData =
      typeof navigator !== 'undefined'
        ? (navigator as unknown as {
            userAgentData?: {
              brands?: unknown;
              getHighEntropyValues?: (hints: string[]) => Promise<unknown>;
            };
          }).userAgentData
        : undefined;
    if (uaData) {
      if (typeof uaData.getHighEntropyValues === 'function') {
        const failure = await withDeadline<unknown>(
          Promise.resolve()
            .then(() =>
              uaData.getHighEntropyValues!(['architecture', 'bitness', 'model', 'platformVersion'])
            )
            .then(
              () => null,
              (error) => error
            ),
          250,
          null
        );
        if (failure) {
          const classified = classifyPrivateError(failure);
          if (classified.literal) errors.push(classified);
        }
      }
      if (!Array.isArray(uaData.brands) || uaData.brands.length === 0) weak = true;
    }
  } catch {
    /* ignore */
  }

  // (d) Legacy Chrome surface: Chrome <= 71 hides `chrome.loadTimes` in incognito
  // but exposes it in ordinary windows. Newer Chrome removed it for everyone, so
  // absence there is never evidence. No mobile/desktop assumptions here.
  try {
    const chromeObject =
      typeof window !== 'undefined'
        ? (window as unknown as { chrome?: Record<string, unknown> }).chrome
        : undefined;
    if (chromeObject) {
      const match = /(?:Chrome|Chromium)\/(\d+)/.exec(ua);
      const major = match ? Number.parseInt(match[1], 10) : 0;
      if (major > 0 && major <= 71 && !('loadTimes' in chromeObject)) weak = true;
    }
  } catch {
    /* ignore */
  }

  // (e) Cache Storage writes (and OPFS writes via `probeChromiumOpfsWrite`):
  // a literal private-mode rejection decides, a generic security denial only
  // corroborates, quota failures and timeouts mean "no evidence".
  try {
    const cacheStorage = typeof caches !== 'undefined' ? caches : undefined;
    if (cacheStorage && typeof cacheStorage.open === 'function') {
      const name = '__intel_pb_cache_' + Math.random().toString(36).slice(2);
      const failure = await withDeadline<unknown>(
        Promise.resolve()
          .then(() => cacheStorage.open(name))
          .then((cache) =>
            cache.put('intel-pb-probe', new Response('1'))
          )
          .then(
            () => null,
            (error) => error
          ),
        300,
        null
      );
      void Promise.resolve(cacheStorage.delete(name)).catch(() => {
        /* best-effort cleanup */
      });
      if (failure && !errorLooksLike(failure, /QuotaExceededError/i)) {
        const classified = classifyPrivateError(failure);
        if (classified.literal) errors.push(classified);
        else if (classified.restricted) errors.push({ literal: false, restricted: true });
      }
    }
  } catch {
    /* ignore */
  }

  const merged = mergePrivateSignals(...errors);
  return { literal: merged.literal, restricted: merged.restricted, weak };
}

/**
 * Firefox IndexedDB probe: a private window refuses the open with
 * `InvalidStateError`. Returns `null` when the probe is inconclusive.
 */
async function probeFirefoxIdbPrivacy(): Promise<boolean | null> {
  if (typeof indexedDB === 'undefined') return null;
  const dbName = 'inPrivate';

  return new Promise<boolean | null>((resolve) => {
    let settled = false;
    const finish = (value: boolean | null): void => {
      if (settled) return;
      settled = true;
      try {
        indexedDB.deleteDatabase(dbName);
      } catch {
        // Ignore cleanup failures.
      }
      resolve(value);
    };

    const timer = setTimeout(() => finish(null), 700);

    let request: IDBOpenDBRequest;
    try {
      request = indexedDB.open(dbName, 1);
    } catch (error) {
      clearTimeout(timer);
      finish(errorLooksLike(error, /InvalidStateError/) ? true : null);
      return;
    }

    request.onupgradeneeded = () => {
      try {
        request.result.createObjectStore('s');
      } catch {
        // Ignore store creation failures.
      }
    };
    request.onsuccess = () => {
      clearTimeout(timer);
      try {
        request.result.close();
      } catch {
        // Ignore close failures.
      }
      finish(false);
    };
    request.onerror = (event: Event) => {
      event.preventDefault?.();
      clearTimeout(timer);
      finish(request.error?.name === 'InvalidStateError' ? true : null);
    };
    request.onblocked = () => {
      clearTimeout(timer);
      finish(null);
    };
  });
}

/**
 * Safari IndexedDB probe: private windows reject Blob values with
 * "Blobs are not yet supported". Returns `null` when inconclusive.
 */
async function probeSafariIdbBlob(): Promise<boolean | null> {
  if (typeof indexedDB === 'undefined' || typeof Blob === 'undefined') return null;
  const dbName = '__intel_sf_blob';

  return new Promise<boolean | null>((resolve) => {
    let settled = false;
    const finish = (value: boolean | null): void => {
      if (settled) return;
      settled = true;
      try {
        indexedDB.deleteDatabase(dbName);
      } catch {
        // Ignore cleanup failures.
      }
      resolve(value);
    };
    const fromError = (error: unknown): boolean | null =>
      errorLooksLike(error, /are not yet supported/i) ? true : null;

    const timer = setTimeout(() => finish(null), 700);

    let request: IDBOpenDBRequest;
    try {
      request = indexedDB.open(dbName, 1);
    } catch (error) {
      clearTimeout(timer);
      finish(fromError(error));
      return;
    }

    request.onupgradeneeded = () => {
      try {
        request.result.createObjectStore('t', { autoIncrement: true });
      } catch {
        // Ignore store creation failures.
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      let tx: IDBTransaction;
      try {
        tx = db.transaction('t', 'readwrite');
      } catch (error) {
        clearTimeout(timer);
        try {
          db.close();
        } catch {
          // Ignore close failures.
        }
        finish(fromError(error));
        return;
      }
      const closeDb = () => {
        clearTimeout(timer);
        try {
          db.close();
        } catch {
          // Ignore close failures.
        }
      };
      tx.oncomplete = () => {
        closeDb();
        finish(false);
      };
      tx.onerror = tx.onabort = () => {
        closeDb();
        finish(fromError(tx.error));
      };
      try {
        tx.objectStore('t').put(new Blob());
      } catch (error) {
        closeDb();
        finish(fromError(error));
      }
    };
    request.onerror = () => {
      clearTimeout(timer);
      finish(fromError(request.error));
    };
    request.onblocked = () => {
      clearTimeout(timer);
      finish(null);
    };
  });
}

/**
 * Legacy Chromium temporary-storage quota (`queryUsageAndQuota`).
 * Returns `null` when the API is absent or silent.
 */
async function queryWebkitTemporaryQuota(): Promise<number | null> {
  const webkit =
    typeof navigator !== 'undefined'
      ? (
          navigator as unknown as {
            webkitTemporaryStorage?: {
              queryUsageAndQuota?: (
                success: (usage: number, quota: number) => void,
                error?: (error: unknown) => void
              ) => void;
            };
          }
        ).webkitTemporaryStorage
      : undefined;
  const query = webkit?.queryUsageAndQuota;
  if (!webkit || typeof query !== 'function') return null;

  return new Promise<number | null>((resolve) => {
    let settled = false;
    const finish = (value: number | null): void => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    const timer = setTimeout(() => finish(null), 400);
    try {
      query.call(
        webkit,
        (_usage: number, quota: number) => {
          clearTimeout(timer);
          finish(typeof quota === 'number' && Number.isFinite(quota) && quota > 0 ? quota : null);
        },
        () => {
          clearTimeout(timer);
          finish(null);
        }
      );
    } catch {
      clearTimeout(timer);
      finish(null);
    }
  });
}

/**
 * Reads V8's `performance.memory.jsHeapSizeLimit` when exposed.
 */
function readJsHeapSizeLimit(): number | null {
  try {
    const memory =
      typeof performance !== 'undefined'
        ? (performance as unknown as { memory?: { jsHeapSizeLimit?: number } }).memory
        : undefined;
    const limit = memory?.jsHeapSizeLimit;
    return typeof limit === 'number' && Number.isFinite(limit) && limit > 0 ? limit : null;
  } catch {
    return null;
  }
}

/**
 * Resolves a human-readable browser name for the engine family.
 */
function resolveBrowserName(
  engine: 'chromium' | 'firefox' | 'safari',
  ua: string,
  nav: Navigator | undefined
): string {
  try {
    if (engine === 'firefox') return 'Firefox';
    if (engine === 'safari') return 'Safari';
    // Electron embeds Chromium but is a different binary; keep the runtime label honest.
    if (detectRuntimeFacts(ua).electron) return 'Electron';
    const brave = nav ? (nav as unknown as { brave?: unknown }).brave : undefined;
    if (brave !== undefined) return 'Brave';
    if (/Edg\//.test(ua)) return 'Edge';
    if (/OPR\//.test(ua)) return 'Opera';
    if (/Chrome|Chromium/.test(ua)) return 'Chrome';
    return 'Browser';
  } catch {
    return 'Browser';
  }
}

/**
 * Versioned key for the authoritative, monotonic per-tab incognito lock.
 *
 * Bump this constant ONLY when the shape or the detection semantics change in a way
 * that must invalidate verdicts cached by an earlier version of the app. All loads of
 * the same tab in the same app version read this cache FIRST and return it verbatim.
 */
// v7: incognito-determinism re-basis. Verdicts cached by v6 could pin a false high-confidence
// "incognito" derived from an uncorroborated RAM-band ratio on a normal saved profile; the new
// rules require a second corroborating requirement before 'detected' and always let the
// first-party persistent-marker veto outrank the persisted-grant-absence vector.
const INCOGNITO_SESSION_LOCK_KEY = 'intel_fp_incognito_lock_v7';
const INCOGNITO_LOCK_VERSION = 7;

/**
 * Reads the authoritative per-tab verdict.
 *
 * This outranks every ephemeral heuristic: a cached verdict is returned exactly as
 * written, including its raw probe details (`idbDurabilityRatio`, `opfsFlushMs`,
 * `headroomGiB`) and its confidence label. Touch capability, screen geometry, DPR,
 * language and timezone are NEVER consulted here, so none of them can flip the answer
 * on reload. Safe if sessionStorage is blocked or the entry is corrupt.
 */
function readIncognitoSessionLock(): IncognitoDetectionResult | null {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(INCOGNITO_SESSION_LOCK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as IncognitoDetectionResult & { lockVersion?: number };
    if (
      parsed &&
      typeof parsed === 'object' &&
      parsed.lockVersion === INCOGNITO_LOCK_VERSION &&
      typeof parsed.isPrivate === 'boolean' &&
      typeof parsed.method === 'string' &&
      typeof parsed.browserName === 'string' &&
      (parsed.confidence === 'high' || parsed.confidence === 'low')
    ) {
      // Only a HIGH-confidence verdict is authoritative. Low-confidence
      // "inconclusive"/"normal" entries must NEVER pin a tab: a fresh run with
      // decisive private-storage evidence has to be able to override them.
      if (parsed.confidence !== 'high') return null;
      // Never trust persisted diagnostics: strip them on read, then re-enable only when
      // the flag is on right now (old locks from a diagnostics-enabled session included).
      const restored: IncognitoDetectionResult = { ...parsed };
      const persistedDiagnostics = restored.diagnostics;
      delete restored.diagnostics;
      restored.isPrivate = Boolean(parsed.isPrivate);
      if (isIncognitoDiagnosticsEnabled() && persistedDiagnostics) {
        restored.diagnostics = { ...persistedDiagnostics, enabled: true };
      }
      return restored;
    }
  } catch {
    // Storage blocked or a corrupt entry: ignore and re-probe.
  }
  return null;
}

/**
 * Re-check used ONLY when a high-confidence *normal* lock would otherwise
 * short-circuit detection. A decisive OPFS entry-point rejection in a top-level,
 * non-persistent context cannot occur in an ordinary profile, so it proves the
 * cached normal verdict is stale and forces a fresh probe. Fails open in every
 * ambiguous case (the cache stands).
 */
async function cachedNormalIsStale(): Promise<boolean> {
  try {
    if (await hasPersistedStorageGrant()) return false;
    if (isIsolatedStorageContext()) return false;
    if (opfsRejectionIsDecisive(await probeOpfsDirectory())) return true;
    // getDirectory() often resolves in modern incognito, so also re-check the
    // OPFS write path before honoring a cached "normal" verdict.
    const write = await probeChromiumOpfsWrite();
    return write.literal || write.restricted;
  } catch {
    return false;
  }
}

/**
 * Writes the authoritative per-tab verdict. Only HIGH-confidence verdicts are cached:
 * a low-confidence "inconclusive"/"normal" result is intentionally NOT made
 * authoritative, so a later run in the same tab can still pick up decisive evidence.
 */
function writeIncognitoSessionLock(result: IncognitoDetectionResult): void {
  try {
    if (typeof sessionStorage === 'undefined') return;
    if (result.confidence !== 'high') return;
    // Diagnostics are flag-gated telemetry, never verdict state: strip before persisting so
    // a `?intelDiag=1` session cannot leak them into later loads after the flag is off.
    const lockResult: IncognitoDetectionResult = { ...result };
    delete lockResult.diagnostics;
    sessionStorage.setItem(
      INCOGNITO_SESSION_LOCK_KEY,
      JSON.stringify({ ...lockResult, lockVersion: INCOGNITO_LOCK_VERSION })
    );
  } catch {
    // Storage blocked: the in-memory cache still serves this page load.
  }
}

/**
 * Durable-profile marker used ONLY as a NEGATIVE corroborator for a private verdict.
 *
 * The incognito verdict itself is produced exclusively by fresh storage physics
 * (IndexedDB commit durability, OPFS, quota / persisted-storage grant). The visitor
 * cookie and any server "recognitionSource" are deliberately NOT read here: a cookie is
 * attacker-clearable and `context.clearCookies()` inside a genuine private window must
 * never be able to change the verdict. Only long-lived localStorage identity tokens are
 * considered, and even those are ignored when the fresh physics confirms a RAM-backed
 * private store via `shouldApplyMarkerVeto` / the physics-confirmed guard below.
 * Every access is try/catch-guarded and read-only — no storage is created or written.
 */
function hasFirstPartyPersistentMarker(): boolean {
  // NOTE: document.cookie and recognitionSource are intentionally absent. They are
  // recognition state, not storage physics, and a cleared cookie must not flip the verdict.
  try {
    if (
      typeof localStorage !== 'undefined' &&
      (localStorage.getItem(STORAGE_KEYS.VISITOR_ID) ||
        localStorage.getItem(STORAGE_KEYS.VISITOR_TOKEN) ||
        localStorage.getItem('_intel_identity_v4'))
    ) {
      return true;
    }
  } catch {
    // localStorage access blocked.
  }
  return false;
}

/**
 * Apply the (physics-gated) durable-marker veto to a freshly computed verdict. The marker
 * alone can never decide incognito: it is consulted only for a verdict that is already
 * private. Incognito-determinism v2: the marker veto is fully in force against the weaker
 * `persisted_grant_absence` corroboration vector — a normal saved profile (which always
 * carries the marker) must never read incognito. Only the OPFS/error-path corroboration
 * (independent storage physics) survives it, keeping a genuine incognito window private even
 * when it inherited a marker from an earlier page of the same private session. A cleared
 * cookie is not an input here.
 */
function applyPersistentMarkerVeto(result: IncognitoDetectionResult): IncognitoDetectionResult {
  if (!result.isPrivate || !hasFirstPartyPersistentMarker()) return result;
  // Reconstruct the IDB rule with the SAME corroboration inputs the fresh probe used, so the
  // veto decision can never be stronger than the evidence that produced the verdict.
  const reconstructed = resolveIdbDurabilityTruth({
    ratio: result.idbDurabilityRatio,
    highVariance: result.idbHighVariance,
    opfsCorroboration: result.idbCorroboratedBy === 'opfs_error_path',
    persistedGrantAbsent: result.persistedGrantAbsent === true,
  });
  if (shouldApplyMarkerVeto(true, reconstructed, result.idbDurabilityRatio) === false) {
    return result;
  }
  // Fresh, decisive storage physics outranks any recoverable identity token — but only on the
  // OPFS/error path. A private verdict resting solely on the grant-absence-corroborated RAM
  // band is exactly the vector a normal saved profile misfires through, so it never survives
  // the marker. This is the case a cookie-cleared incognito session used to lose after a
  // stale cached "normal" lock.
  if (
    result.confidence === 'high' &&
    result.method === METHOD_PRIVATE_STORAGE &&
    result.idbCorroboratedBy === 'opfs_error_path'
  ) {
    return result;
  }
  return {
    ...result,
    isPrivate: false,
    method: `${result.method}; first-party persistent marker veto (normal profile)`,
  };
}

/**
 * Final normalization applied to every freshly computed verdict before it is cached.
 * A durable localStorage token (never a cookie / recognitionSource) can veto only a
 * non-decisive private verdict, and a low-confidence verdict can never be incognito.
 * Touch / geometry / language are not inputs here.
 */
function finalizeIncognitoVerdict(result: IncognitoDetectionResult): IncognitoDetectionResult {
  const vetoed = applyPersistentMarkerVeto(result);
  if (vetoed.confidence === 'low' && vetoed.isPrivate) {
    return { ...vetoed, isPrivate: false };
  }
  return vetoed;
}

/**
 * Deterministic JS-engine label for the incognito probe, shared by the fresh probe and the
 * cached-lock diagnostic mirror so the two paths cannot drift. The `(-1).toFixed(-1)`
 * RangeError length is authoritative (51 V8 / 25 SpiderMonkey / 43-44 JavaScriptCore); UA
 * tokens are fallback only. Pure and read-only.
 */
type IncognitoEngine = 'chromium' | 'firefox' | 'safari';
function resolveIncognitoEngine(engineErrorLength: number, ua: string): IncognitoEngine {
  const isSpiderMonkey = engineErrorLength === 25 || /Firefox/i.test(ua);
  const isJSC =
    engineErrorLength === 44 ||
    engineErrorLength === 43 ||
    (/Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR/i.test(ua));
  if (engineErrorLength === 25) return 'firefox';
  if (engineErrorLength === 43 || engineErrorLength === 44) return 'safari';
  if (engineErrorLength === 51) return 'chromium';
  if (isSpiderMonkey) return 'firefox';
  if (isJSC) return 'safari';
  return 'chromium';
}

/**
 * Multi-engine private-browsing detection (3 layers, no quota veto).
 *
 * The JS engine is fingerprinted through the `toFixed` RangeError length and
 * cross-checked against the User-Agent. Firefox and Safari expose private mode
 * as a blocked OPFS / IndexedDB write; Chromium is resolved through three
 * independent physics vectors: quota headroom, legacy temp quota, and (never
 * vetoed) storage physics — IndexedDB `strict` commit durability plus an OPFS
 * worker `flush()` timing probe. Chrome 156+ forces `quota = usage + 10.00 GiB`
 * in both modes, so the headroom band is never allowed to veto layers 3C.
 * Never throws and always fills all result fields. The verdict is cached in a
 * versioned sessionStorage lock and returned verbatim on later loads of this tab.
 */
export async function detectIncognitoMode(): Promise<IncognitoDetectionResult> {
  if (cachedIncognitoPromise) return cachedIncognitoPromise;

  // Diagnostics are strictly additive: when the flag is off no object is created and
  // nothing is recorded. When on, values are copied from probes that run regardless.
  const diagEnabled = isIncognitoDiagnosticsEnabled();
  const diag: IncognitoDiagnostics | null = diagEnabled
    ? {
        enabled: true,
        engine: null,
        method: null,
        confidence: null,
        isPrivate: null,
        quotaBytes: null,
        headroomGiB: null,
        idbDurabilityRatio: null,
        idbHighVariance: null,
        opfsFlushMs: null,
        persistedStorageGrant: null,
        isolatedContextVeto: null,
        sessionLockHit: null,
        lowConfidenceVeto: null,
        clientReportedIncognito: null,
        serverWouldVeto: null,
      }
    : null;
  const noteDiag = <K extends keyof IncognitoDiagnostics>(
    key: K,
    value: IncognitoDiagnostics[K]
  ): void => {
    if (diag) diag[key] = value;
  };

  // Deterministic per-session lock: reuse a HIGH-confidence verdict computed earlier
  // in this tab — unless a fresh decisive OPFS rejection proves a cached "normal"
  // verdict stale. Low-confidence entries are never returned by the reader.
  const locked = readIncognitoSessionLock();
  if (locked && (locked.isPrivate || !(await cachedNormalIsStale()))) {
    noteDiag('sessionLockHit', true);
    if (diag) {
      // Additive, read-only reconstruction of the four fields the fresh path records. No probe
      // is re-run for a decision: persisted-storage and isolation checks are read-only, and the
      // IDB rule is reconstructed from the CACHED ratio/variance (OPFS corroboration is not
      // re-probed). Verdict, threshold and the 65 s envelope are untouched.
      let lockUa = '';
      try {
        lockUa = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
      } catch {
        lockUa = '';
      }
      noteDiag('engine', resolveIncognitoEngine(getEngineErrorLength(), lockUa));
      const lockGrant = await hasPersistedStorageGrant();
      const lockIsolated = isIsolatedStorageContext();
      noteDiag('persistedStorageGrant', lockGrant);
      noteDiag('isolatedContextVeto', lockIsolated);
      noteDiag(
        'idbTruthRule',
        resolveIdbDurabilityTruth({
          ratio: locked.idbDurabilityRatio,
          highVariance: locked.idbHighVariance,
          persistedGrant: lockGrant,
          isolatedContext: lockIsolated,
          opfsCorroboration: locked.idbCorroboratedBy === 'opfs_error_path',
          persistedGrantAbsent: locked.persistedGrantAbsent === true,
        }).rule
      );
      // Read-only evidence from the cached verdict + fresh engine oracle. No probe is re-run.
      const lockEvidence: IncognitoEvidence = {
        engineId: getEngineErrorLength(),
        quota: locked.quotaBytes,
        headroom: locked.headroomGiB,
        verdict: {
          isPrivate: locked.isPrivate,
          confidence: locked.confidence,
          method: locked.method,
        },
        thresholds: { ...INCOGNITO_THRESHOLD_CONFIG },
        configHash: INCOGNITO_THRESHOLD_HASH,
      };
      if (locked.idbDurabilityRatio !== null) {
        lockEvidence.idb = {
          ratio: locked.idbDurabilityRatio,
          medianRatio: locked.idbDurabilityRatio,
          highVariance: locked.idbHighVariance ?? false,
          threshold: IDB_EVIDENCE_THRESHOLD_LABEL,
        };
      }
      noteDiag('evidence', lockEvidence);
      noteDiag('method', locked.method);
      noteDiag('confidence', locked.confidence);
      noteDiag('isPrivate', locked.isPrivate);
      noteDiag('quotaBytes', locked.quotaBytes);
      noteDiag('headroomGiB', locked.headroomGiB);
      noteDiag('idbDurabilityRatio', locked.idbDurabilityRatio);
      noteDiag('idbHighVariance', locked.idbHighVariance ?? null);
      noteDiag('opfsFlushMs', locked.opfsFlushMs);
      noteDiag('clientReportedIncognito', locked.isPrivate);
      noteDiag('lowConfidenceVeto', false);
      noteDiag('serverWouldVeto', false);
      cachedIncognitoPromise = Promise.resolve({ ...locked, diagnostics: diag });
    } else {
      cachedIncognitoPromise = Promise.resolve(locked);
    }
    return cachedIncognitoPromise;
  }
  noteDiag('sessionLockHit', false);

  // RS-J: raw evidence is accumulated by the probe below and mirrored into diagnostics only
  // when the flag is on. It is never read by any verdict, threshold or scoring path.
  let evidence: IncognitoEvidence = {};

  cachedIncognitoPromise = (async (): Promise<IncognitoDetectionResult> => {
    const nav = typeof navigator !== 'undefined' ? navigator : undefined;
    let ua = '';
    try {
      ua = nav?.userAgent || '';
    } catch {
      ua = '';
    }
    const feid = getEngineErrorLength();
    evidence.engineId = feid;
    evidence.confounders = captureIncognitoConfounders(ua);
    // The `(-1).toFixed(-1)` RangeError length is the deterministic engine oracle; UA strings
    // are only a fallback. Unknown length + no UA hint defaults to the fail-open Chromium path.
    const engine = resolveIncognitoEngine(feid, ua);

    noteDiag('engine', engine);
    const browserName = resolveBrowserName(engine, ua, nav);

    let quotaBytes: number | null = null;
    let usageBytes = 0;
    let storage: StorageManager | undefined;
    try {
      storage = nav?.storage;
    } catch {
      storage = undefined;
    }
    if (storage && typeof storage.estimate === 'function') {
      try {
        const estimate = await storage.estimate();
        if (typeof estimate.quota === 'number' && estimate.quota > 0) {
          quotaBytes = estimate.quota;
        }
        if (typeof estimate.usage === 'number' && estimate.usage > 0) {
          usageBytes = estimate.usage;
        }
      } catch {
        // Ignore storage estimate failures.
      }
    }

    // Chrome 156's StaticStorageQuota patch reports `usage + 10.00 GiB` in BOTH
    // modes, so this headroom is reported as evidence but never vetoes a probe.
    const headroomBytes = quotaBytes !== null ? quotaBytes - usageBytes : null;
    const headroomGiB =
      headroomBytes !== null ? Number((Math.max(0, headroomBytes) / GIB_BYTES).toFixed(2)) : null;
    evidence.quota = quotaBytes;
    evidence.headroom = headroomGiB;
    if (quotaBytes !== null && usageBytes > 0 && headroomBytes !== null) {
      evidence.reportedQuotaPattern = Math.abs(headroomBytes - 10 * GIB_BYTES) < 0.05 * GIB_BYTES
        ? 'usage+10GiB'
        : Math.abs(headroomBytes - 9 * GIB_BYTES) < 0.05 * GIB_BYTES
        ? 'usage+9GiB'
        : 'other';
    }
    noteDiag('quotaBytes', quotaBytes);
    noteDiag('headroomGiB', headroomGiB);
    // Weak Chromium-only context hints, reported for telemetry but never used as
    // verdict evidence (see `probeChromiumAuxiliarySignals`).
    let storagePrivateHints = false;

    try {
      if (engine === 'firefox') {
        const opfs = await probeOpfsDirectory();
        evidence.opfs = captureOpfsEvidence(opfs);
        if (opfs.status === 'resolved') {
          return {
            isPrivate: false,
            browserName,
            method: METHOD_STANDARD_STORAGE,
            confidence: 'high',
            quotaBytes,
            headroomGiB,
            idbDurabilityRatio: null,
            opfsFlushMs: null,
          };
        }
        if (
          opfs.status === 'rejected' &&
          errorLooksLike(opfs.error, /Security error|SecurityError|InvalidStateError/)
        ) {
          return {
            isPrivate: true,
            browserName,
            method: METHOD_PRIVATE_STORAGE,
            confidence: 'high',
            quotaBytes,
            headroomGiB,
            idbDurabilityRatio: null,
            opfsFlushMs: null,
            // Deterministic OPFS rejection — the OPFS/error-path corroboration tier.
            idbCorroboratedBy: 'opfs_error_path',
          };
        }

        // No OPFS at all (older Firefox) — the `inPrivate` IndexedDB open refuses
        // with InvalidStateError inside a private window. A null probe is inconclusive
        // and fails open with low confidence.
        const idbPrivate = await probeFirefoxIdbPrivacy();
        return {
          isPrivate: idbPrivate === true,
          browserName,
          method:
            idbPrivate === null
              ? METHOD_INCONCLUSIVE
              : idbPrivate
              ? METHOD_PRIVATE_STORAGE
              : METHOD_STANDARD_STORAGE,
          confidence: idbPrivate === null ? 'low' : 'high',
          quotaBytes,
          headroomGiB,
          idbDurabilityRatio: null,
          opfsFlushMs: null,
          // A private IndexedDB open refusal is a deterministic error-path denial.
          ...(idbPrivate === true ? { idbCorroboratedBy: 'opfs_error_path' as const } : {}),
        };
      }

      if (engine === 'safari') {
        const opfs = await probeOpfsDirectory();
        evidence.opfs = captureOpfsEvidence(opfs);
        if (opfs.status === 'resolved') {
          return {
            isPrivate: false,
            browserName,
            method: METHOD_STANDARD_STORAGE,
            confidence: 'high',
            quotaBytes,
            headroomGiB,
            idbDurabilityRatio: null,
            opfsFlushMs: null,
          };
        }
        if (
          opfs.status === 'rejected' &&
          errorLooksLike(opfs.error, /unknown transient reason|SecurityError|NotAllowedError/i)
        ) {
          return {
            isPrivate: true,
            browserName,
            method: METHOD_PRIVATE_STORAGE,
            confidence: 'high',
            quotaBytes,
            headroomGiB,
            idbDurabilityRatio: null,
            opfsFlushMs: null,
            // Deterministic OPFS rejection — the OPFS/error-path corroboration tier.
            idbCorroboratedBy: 'opfs_error_path',
          };
        }

        // Private Safari still opens IndexedDB but rejects Blob values with
        // "Blobs are not yet supported". A null probe fails open with low confidence.
        const blobPrivate = await probeSafariIdbBlob();
        return {
          isPrivate: blobPrivate === true,
          browserName,
          method:
            blobPrivate === null
              ? METHOD_INCONCLUSIVE
              : blobPrivate
              ? METHOD_PRIVATE_STORAGE
              : METHOD_STANDARD_STORAGE,
          confidence: blobPrivate === null ? 'low' : 'high',
          quotaBytes,
          headroomGiB,
          idbDurabilityRatio: null,
          opfsFlushMs: null,
          // A private Blob rejection is a deterministic error-path denial.
          ...(blobPrivate === true ? { idbCorroboratedBy: 'opfs_error_path' as const } : {}),
        };
      }

      // 3A/3B — quota headroom and legacy temp quota are weak context only. Chrome 156+
      // reports the patched 10 GiB headroom in BOTH modes, so they never assert incognito
      // and never leak into the (jargon-free) method string. `headroomGiB` stays as telemetry.

      // 3C — storage physics (best-effort, fail-open for humans). Chromium no longer
      // differs in raw quota, so we combine independent vectors:
      //   (a) OPFS getDirectory() rejection strings — a decisive private signal on their own,
      //   (b) OPFS file-write denial (getDirectory() often RESOLVES in modern incognito),
      //   (c) IndexedDB strict-commit durability ratio with interleaved rounds + deadband,
      //   (d) OPFS sync-access-handle flush timing + auxiliary fail-open API restrictions.
      // A SINGLE deterministic OPFS-family denial (a or b), or any rejection that
      // literally names private browsing, is sufficient for a high-confidence verdict.
      // Noisy vectors (c, d) still corroborate each other via the original AND gate, so
      // the deadband / high-variance case remains inconclusive rather than a false positive.
      const opfsDir = await probeOpfsDirectory();
      evidence.opfs = captureOpfsEvidence(opfsDir);
      const opfsDirClass = classifyPrivateError(
        opfsDir.status === 'rejected' ? opfsDir.error : null
      );
      const opfsDirDecisive = opfsRejectionIsDecisive(opfsDir);

      const idbProbe = await probeChromiumIdbDurability();
      evidence.idb = captureIdbEvidence(idbProbe);
      const idbRatio = idbProbe.ratio;
      const idbHighVariance = idbProbe.highVariance;
      noteDiag('idbDurabilityRatio', idbRatio);
      noteDiag('idbHighVariance', idbHighVariance);
      const opfsProbe = await probeChromiumOpfsWorkerFlush();
      const opfsFlushMs = opfsProbe ? opfsProbe.medianFlushMs : null;
      noteDiag('opfsFlushMs', opfsFlushMs);

      // Chromium deadband: below 1.12 the store is RAM-backed (private), above 1.55 it
      // is disk-backed (normal). The 1.12–1.55 band and an inconclusive ratio fail open.
      const idbVerdict: 'private' | 'normal' | 'deadband' =
        idbRatio === null
          ? 'deadband'
          : idbRatio < 1.12
          ? 'private'
          : idbRatio > 1.55
          ? 'normal'
          : 'deadband';
      const idbLowRatio = idbRatio !== null && idbRatio < 1.12;
      const opfsIndicatesIncognito =
        opfsProbe !== null &&
        (opfsProbe.medianFlushMs < 0.12 || opfsProbe.flushToWriteRatio < 0.85);

      // The OPFS write and auxiliary API probes are independent and parallel; all of
      // them fail open (no API, timeout or unrelated error = "no evidence").
      const [opfsWrite, auxiliary] = await Promise.all([
        probeChromiumOpfsWrite(),
        probeChromiumAuxiliarySignals(ua, quotaBytes),
      ]);
      storagePrivateHints = auxiliary.weak;

      // A granted persistent-storage privilege and an opaque/cross-origin context remain
      // hard vetoes. Only deterministic denials may decide incognito alone; timing and
      // generic OTR-shaped restrictions must still agree with the IndexedDB ratio.
      const idbConclusivePrivate = idbVerdict === 'private' && !idbHighVariance;
      const persistentGrant = await hasPersistedStorageGrant();
      const isolatedContext = isIsolatedStorageContext();
      noteDiag('persistedStorageGrant', persistentGrant);
      noteDiag('isolatedContextVeto', isolatedContext);
      const idbPrivateEvidence = idbConclusivePrivate || (idbLowRatio && !idbHighVariance);
      const opfsDecisive = opfsDirDecisive || opfsWrite.literal || opfsWrite.restricted;
      const opfsCorroboration =
        opfsDirClass.restricted || opfsIndicatesIncognito || auxiliary.restricted;

      // Evidence-based IDB resolver. Incognito-determinism v2: a strong strict/relaxed ratio
      // (<1.40) is never self-sufficient — it needs the OPFS/error path OR a measured
      // persistent-grant absence as a second requirement, so a normal saved profile cannot
      // misfire into a false incognito. The original deadband and all hard vetoes remain.
      // This is the single decision path for the IDB vector.
      const idbTruth = resolveIdbDurabilityTruth({
        ratio: idbRatio,
        highVariance: idbHighVariance,
        persistedGrant: persistentGrant,
        isolatedContext,
        opfsCorroboration,
        persistedGrantAbsent: persistentGrant === false,
      });
      noteDiag('idbTruthRule', idbTruth.rule);

      const incognitoDetected =
        !persistentGrant &&
        !isolatedContext &&
        (opfsDecisive ||
          auxiliary.literal ||
          idbTruth.incognito ||
          (opfsCorroboration && idbPrivateEvidence));

      if (incognitoDetected) {
        // Provenance for the first-party marker veto: a deterministic OPFS-family denial or
        // an OPFS-corroborated IDB ratio is 'opfs_error_path' physics; a private verdict that
        // rests solely on the grant-absence-corroborated RAM band is the weaker vector and
        // never survives the marker veto.
        const idbCorroboratedBy: 'opfs_error_path' | 'persisted_grant_absence' | null =
          opfsDecisive || auxiliary.literal || idbTruth.corroboratedBy === 'opfs_error_path'
            ? 'opfs_error_path'
            : idbTruth.incognito
            ? idbTruth.corroboratedBy
            : null;
        return {
          isPrivate: true,
          browserName,
          method: METHOD_PRIVATE_STORAGE,
          confidence: 'high',
          quotaBytes,
          headroomGiB,
          idbHighVariance,
          idbDurabilityRatio: idbRatio,
          opfsFlushMs,
          idbCorroboratedBy,
          persistedGrantAbsent: persistentGrant === false,
          storagePrivateHints,
        };
      }

      const confidentNormal = persistentGrant || idbVerdict === 'normal';
      // Context-only quota hints are reported through `reasons`/telemetry, never in the
      // user-facing method string (no probe names, ratios or byte figures).
      return {
        isPrivate: false,
        browserName,
        method: confidentNormal ? METHOD_STANDARD_STORAGE : METHOD_INCONCLUSIVE,
        // 'normal' is a confident negative; the deadband / any inconclusive probe
        // fails open with low confidence (and can never mean incognito).
        confidence: confidentNormal ? 'high' : 'low',
        idbHighVariance,
        quotaBytes,
        headroomGiB,
        idbDurabilityRatio: idbRatio,
        opfsFlushMs,
        storagePrivateHints,
      };
    } catch {
      return {
        isPrivate: false,
        browserName,
        method: METHOD_INCONCLUSIVE,
        confidence: 'low',
        quotaBytes,
        headroomGiB,
        idbDurabilityRatio: null,
        opfsFlushMs: null,
        storagePrivateHints,
      };
    }
  })().then((result) => {
    // Every return path — deterministic Firefox/WebKit branches, Chromium physics and
    // fail-open branches — is normalized here before the lock write, so the cached
    // verdict is always complete and low-confidence never means incognito.
    const finalized = finalizeIncognitoVerdict(result);
    // The session lock is written BEFORE the diagnostics branch, so enabling diagnostics never
    // changes verdict stability: without this, the flag silently skipped the only lock write and
    // every later load in the tab re-ran the noisy probes instead of reusing the high-confidence
    // verdict. Diagnostics must not alter behavior in any mode.
    writeIncognitoSessionLock(finalized);
    // Diagnostics are derived from the finalized verdict, never from any decision input.
    if (diag) {
      noteDiag('method', finalized.method);
      noteDiag('confidence', finalized.confidence);
      noteDiag('isPrivate', finalized.isPrivate);
      noteDiag('clientReportedIncognito', finalized.isPrivate);
      // Mirror the server's confidence gate (server.ts: low label / numeric < 0.9 is a
      // hard veto). This is a readout of an existing decision, never a new veto path.
      const lowVeto = finalized.confidence === 'low';
      noteDiag('lowConfidenceVeto', lowVeto);
      noteDiag('serverWouldVeto', lowVeto);
      // RS-J: evidence is captured FIRST and frozen with the threshold config; no ground-truth
      // label is derived from the detector's own output. Abstain reasons name the observed veto.
      evidence.verdict = {
        isPrivate: finalized.isPrivate,
        confidence: finalized.confidence,
        method: finalized.method,
      };
      if (finalized.confidence === 'low') evidence.abstainReason = 'low-confidence-fail-open';
      else if (evidence.opfs?.cspBlocked === true) evidence.abstainReason = 'opfs-worker-csp-blocked';
      evidence.thresholds = { ...INCOGNITO_THRESHOLD_CONFIG };
      evidence.configHash = INCOGNITO_THRESHOLD_HASH;
      noteDiag('evidence', evidence);
      return { ...finalized, diagnostics: diag };
    }
    return finalized;
  });

  return cachedIncognitoPromise;
}

const EMBEDDED_SHELL_PATTERN = /Electron|HeadlessChrome|; wv\)|FBAN|FBAV/i;

/**
 * A granted persistent-storage permission can only exist in a normal profile,
 * so it is decisive negative evidence.
 */
async function hasPersistedStorageGrant(): Promise<boolean> {
  const storage =
    typeof navigator !== 'undefined' ? (navigator.storage as StorageManager | undefined) : undefined;
  if (!storage || typeof storage.persisted !== 'function') return false;
  try {
    return await storage.persisted();
  } catch {
    return false;
  }
}

/**
 * An isolated / partitioned storage context (an opaque `null` origin, a sandboxed or
 * cross-origin frame) can reject OPFS and show RAM-backed IndexedDB timing WITHOUT being
 * a real private-browsing window. Such contexts must fail open — never `incognito: true`.
 */
function isIsolatedStorageContext(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    if (typeof location !== 'undefined' && location.origin === 'null') return true;
    // Any embedded frame has partitioned / delegated storage permissions, so it
    // must abstain even when it happens to be same-origin with the top window.
    const top = window.top;
    if (top && top !== window) return true;
  } catch {
    return false;
  }
  return false;
}

/**
 * Confidence / evidence plumbing around the engine verdict. Embedded shells
 * (Electron/WebView) often run on memory-backed storage in every mode, so the
 * engine verdict abstains there instead of producing a false positive.
 */
async function assessPrivateBrowsing(
  hasStoredIdentity: boolean,
  verdict: IncognitoDetectionResult
): Promise<PrivateBrowsingAssessment> {
  const reasons: string[] = [];
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isEmbeddedShell = EMBEDDED_SHELL_PATTERN.test(ua);
  const quotaMb =
    verdict.quotaBytes !== null ? Math.round(verdict.quotaBytes / (1024 * 1024)) : null;

  let likely = verdict.isPrivate;
  let logit = verdict.isPrivate ? 3.2 : -3.2;

  reasons.push(`Engine verdict: ${verdict.browserName} via ${verdict.method}`);

  if (isEmbeddedShell) {
    likely = false;
    logit = Math.log(0.05 / 0.95);
    reasons.push('Embedded shell runtime (Electron/WebView) — engine verdict abstained');
  } else if (verdict.headroomGiB !== null) {
    reasons.push(`Storage headroom ${verdict.headroomGiB.toFixed(2)} GiB`);
  }
  if (!isEmbeddedShell && verdict.idbDurabilityRatio !== null) {
    reasons.push(`IndexedDB strict commit ${verdict.idbDurabilityRatio.toFixed(2)}x relaxed`);
  }

  // Blocked first-party writes are ephemeral by definition.
  try {
    const probeKey = '__intel_pb_write__';
    localStorage.setItem(probeKey, '1');
    localStorage.removeItem(probeKey);
  } catch {
    logit += 2;
    likely = true;
    reasons.push('First-party storage write blocked');
  }

  // An identity that survived a previous load is evidence of a durable profile,
  // but a reload inside the same private window also carries one, so it only
  // nudges the verdict.
  if (hasStoredIdentity) {
    logit -= 0.8;
    reasons.push('Existing first-party identity present');
  }

  // A first-party identity cookie / recognition source is NOT an incognito input. It is
  // clearable by the page driver and carries no storage-physics information, so it is
  // deliberately not consulted here.

  const confidence = Number(
    Math.max(0.01, Math.min(0.99, 1 / (1 + Math.exp(-logit)))).toFixed(3)
  );
  return { likely, confidence, quotaMb, reasons };
}

/**
 * Private / Incognito browsing assessment.
 * Delegates the primary verdict to `detectIncognitoMode()` and layers the
 * durable-identity / first-party-storage evidence on top.
 */
export async function detectPrivateBrowsing(
  hasStoredIdentity: boolean
): Promise<PrivateBrowsingAssessment> {
  if (await hasPersistedStorageGrant()) {
    return {
      likely: false,
      confidence: 0,
      quotaMb: null,
      reasons: ['Persistent storage already granted (normal profile)'],
    };
  }
  return assessPrivateBrowsing(hasStoredIdentity, await detectIncognitoMode());
}

/**
 * Privacy-hardened classifier. Tor Browser (RFP), Firefox FPP/RFP, Brave shields and
 * Safari 26 ATFP deliberately reduce or randomise entropy. Those are privacy defences,
 * never anti-detect browser evidence. Used to exempt such runtimes from tampering rules.
 */
export function isPrivacyHardenedRuntime(
  userAgent: string,
  torConfirmed: boolean,
  browserLabel = ''
): boolean {
  if (torConfirmed) return true;
  const ua = userAgent || browserLabel || '';
  if (/Firefox\/|FxiOS\//i.test(ua)) return true;
  // Safari 26+ Automatic Transparent Fingerprinting Protection.
  if (/Version\/2[6-9](?:\.|$)/.test(ua) && /Safari\//i.test(ua) && !/Chrome|Chromium|Edg|OPR/i.test(ua)) {
    return true;
  }
  try {
    const brave = (navigator as unknown as {
      brave?: { isBrave?: unknown };
    }).brave;
    if (brave && typeof brave.isBrave === 'function') return true;
  } catch {
    // A hostile navigator proxy is not evidence.
  }
  return false;
}

/**
 * Additive provenance layered onto the security payload. All fields are context/telemetry:
 * none of them is a second bot verdict or a hardware-id anchor.
 */
export interface ClientProvenanceSignals extends ClientRuntimeSignals {
  /** Four-state GPU observation (explicit identifiers only). Never a VM verdict. */
  gpuObservation: GpuObservation;
  /** Canonical server reason ids mapped from STRONG collector CDP probes. */
  cdpReasonIds: string[];
  /** True only from the two-probe Runtime proof — a weak Error.name preview never sets this. */
  cdpAttached: boolean;
  /**
   * Additive, informational privacy-signature telemetry from `./privacySignatures`.
   * These are NOT the existing `privacySettings` risk signal: no consumer may feed them
   * into suspectScore, riskLevel, the 0-10 headline or any verdict.
   */
  privacy_settings?: boolean;
  privacy_hardened?: boolean;
  privacy_signature_ids?: string[];
  /** Additive, informational stealth evidence ids from `./stealthSignals` (never a verdict). */
  stealth_signal_ids?: string[];
  /**
   * Additive zero-PII motion attestation (see buildKinematicsPayload). Scalar
   * aggregates only — never coordinates, timestamps, key content or raw arrays.
   */
  kinematics: KinematicsAggregate;
  /* Additive normalized truth/stability mirrors — never verdict or score inputs. */
  gpu_truth_state?: ReturnType<typeof resolveGpuTruthState>['state'];
  gpu_answer_unreliable?: boolean;
  /** Honesty labels from the per-surface GPU audit (RS-C). Telemetry only, never scored. */
  gpu_honesty_labels?: string[];
  /** True when two GPU surfaces both reported a value and disagreed. Never a VM/bot verdict. */
  gpu_surface_divergence?: boolean;
  headless_mode?: 'shell' | 'new' | null;
  audio_stability_class?: 'stable' | 'noisy' | 'unavailable' | null;
  active_cdp_inspection?: boolean;
  confidence_stability_key?: string | null;
  /** Informational matchMedia/locale/timezone record — never scored or identity-bearing. */
  media_preferences?: Record<string, unknown>;
}

export type SecuritySignalsWithProvenance = SecuritySignals & ClientProvenanceSignals;

/** Hardware signals enriched with additive truth/stability probes (never score inputs). */
type CollectedHardwareSignals = HardwareSignals & {
  gpuClass?: string;
  gpuObservation?: GpuObservation;
  gpuTruth?: ReturnType<typeof resolveGpuTruthState>;
  shaderPrecisionProfile?: string;
  gpuSurfaceAudit?: WebGlSurfaceAudit;
  renderer_reported_unverified?: string | null;
  debugExtensionAvailable?: boolean;
  maskedVendor?: string;
  maskedRenderer?: string;
  unmaskedVendor?: string | null;
  unmaskedRenderer?: string | null;
  audioSum?: number | null;
  audioStabilityClass?: 'stable' | 'noisy' | 'unavailable';
  audioUsableForIdentity?: boolean;
  audioNoiseReasons?: string[];
  audioTamperingInconclusive?: boolean;
};

/* ------------------------------------------------------------------------------------------------
 * Additive privacy / stealth telemetry helpers
 *
 * Both resolvers are INFORMATIONAL. Their outputs are emitted beside the canonical verdicts but
 * are NEVER read by suspectScore, riskLevel, riskFactors or the single authoritative bot verdict.
 * Inputs are already-collected facts plus bounded, lightweight channel reads modelled on the
 * rebrowser/brotector taxonomy — no third-party SDK, no new heavy probe, no new UI. Probes whose
 * infrastructure is absent (cross-site iframes, a declared CSP) are skipped, never fabricated.
 * ---------------------------------------------------------------------------------------------- */

interface AdditivePrivacyEvidence {
  ua: string;
  browserLabel: string;
  torSignals: string[];
  torDetected: boolean;
  canvasNoiseDetected: boolean;
  maskedByPrivacyGpu: boolean;
  privacyHardenedRuntime: boolean;
  devtoolsDeviceEmulation: boolean;
  isBot: boolean;
  hardAutomationEvidence: string[];
  cdpReasonIds: string[];
  webdriver: boolean;
  stealthPluginDetected: boolean;
}

/** Builds `privacySignatures` input exclusively from facts already resolved above. */
function buildPrivacySignalsInput(evidence: AdditivePrivacyEvidence): PrivacySignalsInput {
  const hasTorSignal = (token: string): boolean => evidence.torSignals.includes(token);
  const gecko = /firefox|fxiOS|gecko/i.test(`${evidence.browserLabel} ${evidence.ua}`);
  let braveApi = false;
  try {
    const brave = (navigator as unknown as { brave?: { isBrave?: unknown } }).brave;
    braveApi = Boolean(brave && typeof brave.isBrave === 'function');
  } catch {
    // A hostile navigator proxy is not a vendor signature.
  }
  const safariAfp =
    /Version\/2[6-9](?:\.|$)/.test(evidence.ua) &&
    /Safari\//i.test(evidence.ua) &&
    !/Chrome|Chromium|Edg|OPR/i.test(evidence.ua);
  const automationArtifact =
    evidence.isBot ||
    evidence.webdriver ||
    evidence.stealthPluginDetected ||
    evidence.cdpReasonIds.length > 0;
  return {
    braveNavigator: braveApi || /\bbrave\b/i.test(evidence.browserLabel),
    firefoxRfpUtc: gecko && hasTorSignal('tor-browser-rfp-timezone-utc'),
    firefoxRfpRoundedViewport: gecko && hasTorSignal('tor-letterboxing-viewport'),
    firefoxRfpCoresCapped: gecko && hasTorSignal('tor-browser-rfp-hardware-clamp'),
    torLetterboxing: evidence.torDetected && hasTorSignal('tor-letterboxing-viewport'),
    safariAfp,
    reducedEntropy: evidence.privacyHardenedRuntime,
    // Only the precise four-state privacy mask counts as corroboration. SwiftShader maps to
    // `software_or_virtual` and is deliberately excluded (software-rasteriser exemption).
    hardwareMasked: evidence.maskedByPrivacyGpu,
    contradictionEvidence:
      evidence.devtoolsDeviceEmulation ||
      (evidence.isBot && evidence.hardAutomationEvidence.length > 0),
    // Diagnostic only: the resolver can never count this as a privacy signature.
    automationArtifact,
  };
}

interface LightweightStealthEvidence {
  ua: string;
  gpuRenderer: string;
  chromium: boolean;
  headlessShell: boolean;
  dockedDevTools: boolean;
  cdpRuntimeLeak: boolean;
  webdriver: boolean;
  frameworkGlobals: string[];
  playwrightMarkTargets: number;
  stealthReasons: string[];
}

/**
 * Collects lightweight stealth observations for `evaluateStealthSignals`. Every probe is bounded
 * and best-effort; every failure omits the observation rather than inventing one. The evaluator's
 * `detected` output is deliberately NOT consumed here: ids are additive telemetry only, so a
 * developer-tools bridge stays separated from the bot verdict and no DO alarm is raised.
 * Signed-good precedence remains with the evaluator's optional `verifiedGoodBot` argument (no
 * signed-good attestation exists in this collector, so it is left unset).
 */
function buildStealthObservations(evidence: LightweightStealthEvidence): StealthObservation[] {
  const observations: StealthObservation[] = [];
  const add = (id: StealthSignalId, observed: boolean, corroborated?: boolean): void => {
    if (observed) observations.push({ id, observed: true, corroborated });
  };

  // runtimeEnableLeak — three channels: the existing two-protocol CDP Runtime proof, a bounded
  // `error.name` getter round count, and framework-driver globals. On Chromium >1.5 name reads
  // per round is decisive; a docked DevTools layout caps the weak channel to a yellow hint.
  let extraNameReads = 0;
  if (!evidence.dockedDevTools && typeof window !== 'undefined' && typeof console !== 'undefined') {
    try {
      const descriptor = Object.getOwnPropertyDescriptor(Error.prototype, 'name');
      if (descriptor && descriptor.configurable) {
        let reads = 0;
        Object.defineProperty(Error.prototype, 'name', {
          configurable: true,
          enumerable: false,
          get() {
            reads += 1;
            return typeof descriptor.value === 'string' ? descriptor.value : 'Error';
          },
        });
        try {
          for (let round = 0; round < 2; round += 1) {
            console.debug(new Error('intel-runtime-enable-probe'));
          }
        } finally {
          Object.defineProperty(Error.prototype, 'name', descriptor);
        }
        extraNameReads = reads / 2;
      }
    } catch {
      extraNameReads = 0;
    }
  }
  add(
    'runtimeEnableLeak',
    evidence.cdpRuntimeLeak ||
      (evidence.chromium && extraNameReads > 1.5) ||
      evidence.frameworkGlobals.length > 0,
    false
  );

  // ipcFloodingProtection — 300 history.replaceState calls in a hidden same-origin iframe.
  // Chromium throttles history flooding, so an exception is inconclusive; only all 300 applied
  // is decisive. Chromium-only, bounded and synchronous; the frame is always removed.
  if (evidence.chromium && typeof document !== 'undefined' && typeof window !== 'undefined') {
    let frame: HTMLIFrameElement | null = null;
    try {
      frame = document.createElement('iframe');
      frame.style.cssText = 'position:absolute;left:-9999px;top:0;width:1px;height:1px;opacity:0;border:0';
      frame.setAttribute('aria-hidden', 'true');
      frame.src = 'about:blank';
      document.body.appendChild(frame);
      const child = frame.contentWindow;
      let applied = 0;
      if (child) {
        for (let i = 0; i < 300; i += 1) {
          child.history.replaceState(null, '', `#intel-ipc-${i}`);
          applied += 1;
        }
      }
      add('ipcFloodingProtection', applied === 300);
    } catch {
      // Throttled / blocked API — inconclusive, no observation fabricated.
    } finally {
      try {
        frame?.remove();
      } catch {
        // Frame already gone.
      }
    }
  }

  // documentInterception — reads navigation timing already collected by the browser. No new
  // network request and no fabricated values. The guard below IS the RED condition: a
  // committed document reporting transferSize>0 with an EMPTY nextHopProtocol, an EMPTY
  // deliveryType and workerStart===0 is a protocol-level impossibility that page scripts,
  // extensions and user settings cannot reproduce (only an interception of the document
  // delivery explains it). The confirmed/RED variant is therefore emitted as
  // corroborated:true — the observation escalates exactly like the other confirmed
  // signals (`stealthReasonId` maps it to the hard 'stealth.document-interception-protocol')
  // — instead of the plain medium id.
  if (
    evidence.chromium &&
    typeof performance !== 'undefined' &&
    typeof performance.getEntriesByType === 'function'
  ) {
    try {
      const nav = performance.getEntriesByType('navigation')[0] as unknown as
        | Record<string, unknown>
        | undefined;
      if (
        nav &&
        nav.nextHopProtocol === '' &&
        Number(nav.transferSize) > 0 &&
        nav.deliveryType === '' &&
        Number(nav.workerStart) === 0
      ) {
        add('documentInterception', true, true);
      }
    } catch {
      // Performance entries unavailable — omit.
    }
  }

  // storagePartitioning requires Chromium >= 148 plus cross-site iframe infrastructure that this
  // collector does not have. It is SKIPPED — never inferred from a UA version alone.

  // cdpBindingGlobals — yellow hint only: window functions with an empty name whose source is
  // native. `corroborated` is false so a bare bridge stays in the developer_tools tier and can
  // NEVER promote to a hard bot signal (CDP stays separated from DevTools).
  if (typeof window !== 'undefined') {
    try {
      const scope = window as unknown as Record<string, unknown>;
      const emptyNamedNative = Object.keys(scope).some((key) => {
        const value = scope[key];
        if (typeof value !== 'function' || (value as { name?: string }).name !== '') return false;
        try {
          return /\[native code\]/.test(Function.prototype.toString.call(value));
        } catch {
          return false;
        }
      });
      add('cdpBindingGlobals', emptyNamedNative, false);
    } catch {
      // Hostile global proxy — omit.
    }
  }

  // sourceUrlLeak / pwInitScripts — Puppeteer stack markers and Playwright init-script bindings.
  if (typeof window !== 'undefined') {
    try {
      const stack = new Error().stack || '';
      add('sourceUrlLeak', /pptr:|UtilityScript\./i.test(stack), false);
      const scope = window as unknown as Record<string, unknown>;
      add('pwInitScripts', '__pwInitScripts' in scope || '__playwright__binding__' in scope, false);
    } catch {
      // Omit on any scope error.
    }
  }

  // exposeFunctionLeak — distinctive binding globals left by page.exposeFunction (already
  // tracked by the passive trusted-input tracker, so no new listener is installed).
  add(
    'exposeFunctionLeak',
    evidence.frameworkGlobals.some((key) =>
      /playwright|puppeteer|__pw|cdc[_-]|webdriver/i.test(key)
    ) || evidence.playwrightMarkTargets > 0,
    false
  );

  // bypassCsp is only meaningful on a page that actually declares a CSP. Without one the probe
  // is omitted; no decisive client-side observable exists here, so nothing is fabricated.
  if (typeof document !== 'undefined') {
    try {
      void document.querySelector('meta[http-equiv="Content-Security-Policy"]');
    } catch {
      // Omit.
    }
  }

  // popupBlocking is a yellow-only hint with no decisive client observable — omitted.

  // headless-shell — explicit headless UA, desktop Chromium without window.chrome, or a denied
  // Notification permission (synchronous read only; requestPermission needs a gesture). A bare
  // SwiftShader renderer is a yellow VM hint and is NOT emitted here, preserving the exemption.
  let notificationDenied = false;
  if (typeof Notification !== 'undefined') {
    try {
      notificationDenied = Notification.permission === 'denied';
    } catch {
      // Omit.
    }
  }
  const noWindowChrome = /without a window\.chrome object/i.test(evidence.stealthReasons.join(' '));
  add(
    'chromeHeadlessShell',
    evidence.headlessShell || (evidence.chromium && (noWindowChrome || notificationDenied)),
    false
  );

  // marionette — navigator.webdriver, read from the already-computed authoritative probe.
  add('marionette', evidence.webdriver, false);

  return observations;
}

/**
 * Evaluates First-Party Security & Anomaly Signals ("Smart Signals") and computes an
 * explainable Suspect & Risk Score (0-10).
 */
export async function evaluateSecuritySignals(
  browserDevice: BrowserDeviceInfo,
  hardwareSignals: CollectedHardwareSignals,
  clientGeoHint: ClientGeoHint | null,
  hasStoredIdentity: boolean,
  options?: { uaChContradiction?: UaChContradiction }
): Promise<SecuritySignalsWithProvenance> {
  // 1. Automation & Headless Bot Detection (CDP bindings, native prototype checks).
  // Snapshot the CDP bridge once, up front, so the dwell decision and the authoritative
  // detector read the same probe result. A real person with DevTools open, an Electron shell
  // or an IDE webview gets the benefit of the bounded dwell / docked-host exemption; a
  // stealth runtime with no trusted input after the window is escalated below.
  const stealthSnapshot = detectStealthArtifacts(hardwareSignals.gpuRenderer);
  let uaSnapshot = '';
  try {
    uaSnapshot = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  } catch {
    // Hostile navigator proxy: leave the UA unknown.
  }
  const runtimeHostSnapshot = detectAutomationEnvironment(uaSnapshot, hardwareSignals.gpuRenderer);
  const bridgeSnapshot = collectCdpBridgeEvidence(stealthSnapshot, uaSnapshot);
  const exemptDockedHost =
    hasDockedDevToolsLayout() ||
    runtimeHostSnapshot.electron ||
    runtimeHostSnapshot.ideWebview;
  const dwellAwaited = await awaitCdpCorroborationWindow(
    bridgeSnapshot.length > 0 && !exemptDockedHost
  );
  // Fresh, post-interaction corroboration — never a value cached at page load.
  const humanSnapshot = measureHumanCorroboration(hardwareSignals.gpuRenderer);
  const botAssessment = detectBotAndAutomation(hardwareSignals.gpuRenderer, {
    stealth: stealthSnapshot,
    human: humanSnapshot,
    dwellAwaited,
    // Bare webdriver / bare CDP Runtime leaks are developer-tools telemetry on CDP-driven
    // headful Chrome. Only corroborated bridge / stealth / anti-detect evidence may escalate.
    bareWebdriverIsSoft: true,
    uaChContradiction: options?.uaChContradiction,
  });
  const botSignals: string[] = botAssessment.isBot
    ? (botAssessment.botSignals && botAssessment.botSignals.length > 0
        ? botAssessment.botSignals
        : [botAssessment.botReason])
    : [];

  // Map the collector's human-readable probe names onto canonical server reason ids. Weak
  // engine-dependent artifacts (notably the Error.prototype.name preview) map to null and can
  // never become a "CDP attached" claim; only the two-probe proof yields a CDP reason id.
  // A bare CDP Runtime.enable leak and a bare navigator.webdriver flag are developer-tools /
  // recognition telemetry, NOT escalation evidence, so their ids are dropped here as well.
  const cdpReasonIds = Array.from(
    new Set(
      [...stealthSnapshot.stealthReasons, ...bridgeSnapshot, ...botSignals]
        .map(mapCollectorProbeToReasonId)
        .filter(
          (id): id is string =>
            Boolean(id) &&
            id !== COLLECTOR_CDP_REASON_IDS.runtimeLeak &&
            id !== COLLECTOR_CDP_REASON_IDS.webdriverFlag
        )
    )
  );
  const clientRuntime = detectClientRuntime(uaSnapshot);
  // Resolve GPU truth BEFORE the observation so both fields read the same shared surfaces. The
  // per-surface guard is applied again here for legacy callers that supply no precomputed truth.
  const gpuTruth =
    hardwareSignals.gpuTruth ??
    (() => {
      const evaluated = resolveGpuTruthState({
        vendor: hardwareSignals.maskedVendor ?? hardwareSignals.gpuVendor,
        renderer: hardwareSignals.maskedRenderer ?? hardwareSignals.gpuRenderer,
        unmaskedVendor: hardwareSignals.unmaskedVendor ?? null,
        unmaskedRenderer: hardwareSignals.unmaskedRenderer ?? null,
        debugExtensionAvailable: hardwareSignals.debugExtensionAvailable ?? false,
        // Same platform persona as the primary path — the claimed-vs-observed GPU
        // contradiction rules need the OS persona even on this legacy fallback.
        claimedPlatformOs: /Windows/i.test(uaSnapshot)
          ? 'windows'
          : /iPhone|iPad/i.test(uaSnapshot)
          ? 'ios'
          : /Macintosh|Mac OS X/i.test(uaSnapshot)
          ? 'macos'
          : /Android/i.test(uaSnapshot)
          ? 'android'
          : /Linux|X11/i.test(uaSnapshot)
          ? 'linux'
          : undefined,
      });
      return hardwareSignals.gpuSurfaceAudit
        ? applyGpuSurfaceHonestyGuard(evaluated, hardwareSignals.gpuSurfaceAudit)
        : evaluated;
    })();
  const gpuObservation: GpuObservation =
    hardwareSignals.gpuObservation ??
    (() => {
      const observed = resolveGpuObservation(
        hardwareSignals.gpuVendor,
        hardwareSignals.gpuRenderer,
        hardwareSignals.gpuClass ?? ''
      );
      return observed === 'hardware_visible' && gpuTruth.answerUnreliable
        ? hardwareSignals.gpuClass && hardwareSignals.gpuClass !== 'na'
          ? 'masked_by_privacy'
          : 'observation_unavailable'
        : observed;
    })();

  // 2. VPN / Proxy & Network Classification (Task 1 classifier)
  const browserTimezone = browserDevice.timezone || 'Unavailable';
  const ipTimezone =
    clientGeoHint?.timezone && clientGeoHint.timezone !== 'Unknown'
      ? clientGeoHint.timezone
      : 'Unavailable';

  // Raw browser timezone is emitted above; the mismatch itself is derived ONLY by the
  // canonical alias-folding helper (no raw `!==` comparison).
  const timezoneMismatch = isCanonicalTimezoneMismatch(browserTimezone, ipTimezone);

  const classification = classifyIspNetwork(
    clientGeoHint?.isp ?? '',
    clientGeoHint?.org ?? '',
    clientGeoHint?.asn ?? ''
  );

  const isConsumerBroadband = classification.isConsumerBroadband;
  let brandName = classification.brandName;
  let networkType: NetworkType = classification.networkType;
  let ispNetworkReason = classification.matchedReason;
  // Consumer broadband can never be promoted to datacenter / hosting, even when the
  // IP intelligence provider flags the connection as proxy or VPN.
  let isDatacenterOrHosting = isConsumerBroadband ? false : classification.isDatacenterOrHosting;

  if (clientGeoHint?.isVpnOrHosting && !isConsumerBroadband) {
    brandName = 'VPN / Proxy Hosting';
    networkType = CLOUD_DATACENTER;
    isDatacenterOrHosting = true;
    ispNetworkReason = ispNetworkReason
      ? `${ispNetworkReason}; provider flagged VPN or hosting routing`
      : 'IP intelligence provider flagged hosting, proxy, or VPN routing';
  }

  const datacenterAsn = isDatacenterOrHosting;

  // GPU truth was resolved above from the single shared surface audit. Raw getParameter
  // strings are NEVER an unmasked physical-GPU claim: a masked or divergent answer stays
  // unreliable and cannot promote a SwiftShader/software renderer to VM proof.
  const debugRendererMasked =
    gpuTruth.state === 'masked' || hardwareSignals.debugExtensionAvailable === false;
  const maskedGpu =
    isMaskedOrUnavailableGpu(hardwareSignals.gpuVendor, hardwareSignals.gpuRenderer) ||
    debugRendererMasked ||
    gpuTruth.state === 'spoofed_suspect';
  // A masked debug extension is by itself enough to mark the answer unreliable; a software
  // rasteriser remains exempt (SwiftShader is a capability, not a hard VM / cloud verdict).
  const cloudOrMaskedGpu =
    gpuTruth.state !== 'software_renderer' &&
    (debugRendererMasked ||
      gpuTruth.state === 'spoofed_suspect' ||
      (datacenterAsn && maskedGpu));

  const vpnReasons: string[] = [];
  if (timezoneMismatch) {
    vpnReasons.push(`Browser timezone (${browserTimezone}) differs from IP timezone (${ipTimezone})`);
  }
  if (datacenterAsn && ispNetworkReason) {
    vpnReasons.push(ispNetworkReason);
  }
  if (cloudOrMaskedGpu) {
    vpnReasons.push('Cloud / Masked GPU environment');
  }
  // A timezone discrepancy is an orthogonal context axis, never VPN evidence. Only concrete
  // network/anonymity evidence (hosting/proxy ASN, provider-flagged VPN routing) may create a
  // VPN suspicion. `timezoneMismatch` stays intact below for vpnMethods/event output.
  const vpnSuspected = datacenterAsn;

  // 3. VM / Hypervisor & OS Identity Integrity (WebGL GPU + native accessors).
  // If the GPU answer is unreliable (canvas farbling or a masked/spoofed debug extension),
  // its strings cannot ground a VM verdict: re-run with the GPU identity neutralised so only
  // independent OS/UA evidence can still speak. SwiftShader remains a software capability.
  const gpuAnswerInvalid =
    debugRendererMasked || gpuTruth.state === 'spoofed_suspect' || Boolean(hardwareSignals.canvasNoise);
  const vmStatus = gpuAnswerInvalid
    ? detectVmAndIntegrity('', '', {
        screenResolution: browserDevice.screenResolution,
        datacenterAsn,
      })
    : detectVmAndIntegrity(hardwareSignals.gpuVendor, hardwareSignals.gpuRenderer, {
        screenResolution: browserDevice.screenResolution,
        datacenterAsn,
      });
  const tamperReasons: string[] = [];
  // A virtual machine / software rasterizer is an environment signal (the VM card), not
  // evidence of active tampering. Counting it as tamperDetected pushed plain SwiftShader
  // headless sessions into the 9/10 critical tier. Only OS/UA integrity breaks belong here.
  if (vmStatus.isOsTampered) {
    tamperReasons.push(vmStatus.vmReason);
  }
  const tamperDetected = vmStatus.isOsTampered;

  // 3b. Mobile emulator / iOS simulator evidence (Phase 3). The client-side derivation
  // uses the same predicates the server applies, so the `emulatorDetected` verdict is
  // produced even when the raw navigator probe above stayed silent. The OR keeps the
  // existing detector authoritative — nothing it flagged can be demoted here.
  const emulatorEvidence = detectEmulatorEvidence({
    platform: browserDevice.platform,
    maxTouchPoints: hardwareSignals.maxTouchPoints,
    gpuVendor: hardwareSignals.gpuVendor,
    gpuRenderer: hardwareSignals.gpuRenderer,
    screenResolution: browserDevice.screenResolution,
  });
  const emulatorDetected = vmStatus.emulatorDetected || emulatorEvidence.detected;
  const emulatorReason = vmStatus.emulatorDetected
    ? vmStatus.emulatorReason || emulatorEvidence.reason
    : emulatorEvidence.reason;

  // 4. Private Mode / Incognito Inspection (multi-engine physics)
  const incognito = await detectIncognitoMode();
  const emittedIncognitoDiagnostics = diagnosticsForEmission(incognito);
  const persistentStorageGrant = await hasPersistedStorageGrant();
  // The per-tab session lock is authoritative and already carries the first-party
  // persistent-marker veto (applied once, when the lock was first computed). Do NOT
  // re-apply an identity-based veto here: the app writes its own visitor token into
  // first-party storage on the first identify, so that token appears on the NEXT reload
  // and would flip a stable incognito verdict from yes to no — the exact reported bug.
  const incognitoVerified = incognito.isPrivate;
  const privateBrowsing = persistentStorageGrant
    ? {
        likely: false,
        confidence: 0,
        quotaMb:
          incognito.quotaBytes !== null
            ? Math.round(incognito.quotaBytes / (1024 * 1024))
            : null,
        reasons: ['Persistent storage already granted (normal profile)'],
      }
    : await assessPrivateBrowsing(hasStoredIdentity, incognito);
  const storageQuotaMb = privateBrowsing.quotaMb;
  // Stable verdict: `incognitoVerified` comes from the authoritative session lock and
  // already folds in the persistent-marker veto and the low-confidence fail-open rule.
  // It never reads the volatile localStorage write probe, so a reload or a storage
  // permission change cannot flip the incognito flag for this tab.
  const incognitoLikely = incognitoVerified;

  let localStorageAvailable = true;
  try {
    const probeKey = '__intel_storage_probe__';
    localStorage.setItem(probeKey, '1');
    localStorage.removeItem(probeKey);
  } catch {
    // Telemetry only — a blocked first-party write must never flip the incognito verdict.
    localStorageAvailable = false;
  }

  // Ephemeral-identity clearance is decided server-side (hardware ID recovery);
  // the browser only knows whether a stored identity exists, so this column stays
  // false here by design.
  const incognitoOrCleared = false;

  // Tor Browser client fingerprint (Gecko + RFP + letterboxing). Runs independently of the
  // server's exit-relay verdict: a Tor Browser user on a non-exit network still exposes RFP.
  const torBrowserClient = detectTorBrowserClient(
    browserDevice,
    hardwareSignals,
    incognito.method
  );

  // Browser tampering — DevTools Device Mode emulation and anti-detect browsers. Compares
  // engine, platform, touch, viewport and GPU invariants rather than trusting one getter.
  // Canvas attributes are collected here once and reused for both the event payload and the
  // verdict: per-read pixel noise (farbling) is active spoofing, not a privacy preference.
  const rawDeviceAttributes = await collectRawDeviceAttributes();
  const canvasNoiseDetected = Boolean(
    (rawDeviceAttributes as ({ canvas?: { noise?: boolean } } | null))?.canvas?.noise
  );
  const privacyHardened = isPrivacyHardenedRuntime(
    typeof navigator !== 'undefined' ? navigator.userAgent || '' : '',
    torBrowserClient.confirmed,
    browserDevice.browser
  );
  // Forward only observations that were actually collected on this path. Worker/shared/service
  // scopes and the silent-buffer trap are NOT probed here, so they stay absent rather than
  // being fabricated as false. (The cyclic-native audit IS collected above and forwarded via
  // `prototypeCyclicTrap`.) Every forwarded field is POINTS:0 shadow telemetry.
  let windowLanguages: string | null = null;
  try {
    const langs = typeof navigator !== 'undefined' ? navigator.languages : undefined;
    if (Array.isArray(langs) && langs.length > 0) windowLanguages = langs.join(',');
  } catch {
    // Omit when the scope is hostile.
  }
  const tampering = detectBrowserTampering({
    webglVendor: hardwareSignals.gpuVendor,
    webglRenderer: hardwareSignals.gpuRenderer,
    privacyHardened,
    entropyTelemetry: {
      shaderPrecisionProfile: hardwareSignals.shaderPrecisionProfile ?? null,
      audioRepeatReadDiverged: hardwareSignals.audioNoise ?? null,
    },
    tamperingLies: {
      window: {
        ua: typeof navigator !== 'undefined' ? navigator.userAgent || '' : null,
        platform: browserDevice.platform || null,
        cores: hardwareSignals.cpuCores ?? null,
        memory: hardwareSignals.deviceMemoryGb ?? null,
        languages: windowLanguages,
      },
      shaderPrecisionProfile: hardwareSignals.shaderPrecisionProfile ?? null,
      audioRepeatReadDiverged: hardwareSignals.audioNoise ?? null,
      audioPrivacyNoise: privacyHardened && Boolean(hardwareSignals.audioNoise),
      iframeContentWindowEqualsWindow: inspectorProbes.iframeContentWindowEqualsWindow,
      // `tamper.cyclic-native-absent` — the cyclic-prototype audit above, routed through
      // the existing POINTS:0 `prototypeCyclicTrap` shadow channel ('cyclic __proto__ trap
      // succeeded (Proxy-wrapped native)'). TAMPERING axis only, never the bot gate, and a
      // privacy-hardened runtime is exempt by construction: wrapper extensions are an
      // expected defence there, never spoofing evidence.
      prototypeCyclicTrap: !privacyHardened && inspectorProbes.tamperCyclicNativeAbsent === true,
    },
    canvasNoiseDetected,
    gpuAnswerUnreliable: gpuTruth.answerUnreliable,
    debugExtensionAvailable: hardwareSignals.debugExtensionAvailable ?? false,
    gpuTruthState: gpuTruth.state,
    gpuCapabilityClass: hardwareSignals.gpuClass ?? null,
  });

  // Forged UA-CH majors are stripped from every published version field. Route the claim
  // through the existing tampering / contradiction state instead of silently trusting it:
  // the reason is exposed on both the tamper list and the tampering details, but does not
  // become a second bot verdict or change the 0-10 score on its own.
  const uaChContradiction = options?.uaChContradiction ?? getUaChContradiction();
  if (uaChContradiction.detected) {
    for (const reason of uaChContradiction.reasons) {
      if (!tamperReasons.includes(reason)) tamperReasons.push(reason);
      if (!tampering.tampering_details.reasons.includes(reason)) {
        tampering.tampering_details.reasons.push(reason);
      }
    }
  }

  // The genuine-device gate adds hard evidence the generic detector cannot see:
  // a mobile UA over x86/desktop-GPU silicon. Escalate to a tampering verdict so
  // the Browser Tampering tile and Event JSON both reflect the emulation.
  if (
    browserDevice.devtoolsDeviceEmulation &&
    !tampering.tampering_details.devtools_device_emulation
  ) {
    tampering.tampering = true;
    tampering.tampering_confidence = 'high';
    tampering.tampering_ml_score = Math.max(0.842, tampering.tampering_ml_score);
    tampering.tampering_details.devtools_device_emulation = true;
    tampering.tampering_details.anomaly_score = Math.max(
      0.55,
      tampering.tampering_details.anomaly_score
    );
    tampering.tampering_details.reasons = [
      ...tampering.tampering_details.reasons,
      'Mobile user-agent on desktop x86/GPU hardware (DevTools device emulation)',
    ];
  }

  // Canvas/audio/shader noise is ambiguous on its own. A privacy-hardened runtime (Brave /
  // Safari AFP / Firefox RFP / Tor) is an expected source of farbling: it is reported as
  // privacy telemetry but NEVER scored as tampering. Only a hard contradiction — a fact
  // privacy hardening cannot explain — may turn noise into anti-detect evidence.
  const audioNoiseDetected = Boolean(hardwareSignals.audioNoise);
  const hardNoiseContradiction = Boolean(
    browserDevice.devtoolsDeviceEmulation ||
      vmStatus.isOsTampered ||
      botAssessment.isBot ||
      (tampering.tampering_details.hardAutomationEvidence ?? []).length > 0
  );
  const privacyNoiseVerdict = classifyPrivacyNoise({
    privacyHardened,
    canvasNoise: canvasNoiseDetected || Boolean(hardwareSignals.canvasNoise),
    audioNoise: audioNoiseDetected,
    shaderNoise: false,
    hardContradiction: hardNoiseContradiction,
    vendorSignature: privacyHardened ? 'privacy-hardened' : null,
  });
  const noiseExplanation = privacyNoiseVerdict.privacy_settings
    ? 'privacy-hardened canvas/audio noise (privacy signature, not tampering)'
    : 'canvas/audio read noise (no privacy signature; ambiguity-only telemetry)';
  if (canvasNoiseDetected || audioNoiseDetected) {
    if (!tampering.tampering_details.reasons.some((reason) => /canvas|audio/i.test(reason))) {
      tampering.tampering_details.reasons.push(noiseExplanation);
    }
  }
  if (!privacyNoiseVerdict.privacy_settings && (canvasNoiseDetected || audioNoiseDetected)) {
    // Unexplained, uniform per-read noise remains active-spoofing evidence.
    tampering.tampering = true;
    tampering.tampering_confidence = 'high';
    tampering.tampering_ml_score = Math.max(0.72, tampering.tampering_ml_score);
    tampering.tampering_details.anomaly_score = Math.max(
      0.6,
      tampering.tampering_details.anomaly_score
    );
  } else if (privacyNoiseVerdict.privacy_settings && !hardNoiseContradiction) {
    tampering.tampering_details.anti_detect_browser = false;
    tampering.tampering_details.privacy_hardened = true;
  }

  // Genuine Tor Browser / Firefox RFP confirmation gate.
  // RFP + letterboxing deliberately make `screen.width` disagree with a raw
  // `(device-width: Wpx)` media query — an intentional anti-fingerprinting measure, not
  // active spoofing. Suppress ONLY that RFP-induced anti-detect false positive when the
  // runtime is a confirmed Gecko/RFP browser and there is no independent protocol-level
  // proof of automation. Every real signal keeps its full weight.
  const independentRfpAutomationProof =
    botAssessment.isBot ||
    botAssessment.webdriver ||
    botAssessment.cdpDetected ||
    Boolean(botAssessment.stealthPluginDetected) ||
    (canvasNoiseDetected && !privacyNoiseVerdict.privacy_settings) ||
    browserDevice.devtoolsDeviceEmulation ||
    vmStatus.isOsTampered ||
    tampering.tampering_details.reasons.some((reason) =>
      /Navigator getter|non-native|HTTP User-Agent header/i.test(reason)
    );
  const rfpExempt = torBrowserClient.confirmed && !independentRfpAutomationProof;
  if (rfpExempt) {
    const rfpReason = /screen\.width disagrees with its own device-width media query/i;
    const survivingReasons = tampering.tampering_details.reasons.filter(
      (reason) => !rfpReason.test(reason)
    );
    if (survivingReasons.length !== tampering.tampering_details.reasons.length) {
      tampering.tampering_details.reasons = survivingReasons;
      tampering.tampering_details.anomaly_score = Math.max(
        0,
        Number((tampering.tampering_details.anomaly_score - 0.3).toFixed(2))
      );
      if (
        !survivingReasons.some((reason) =>
          /devtools|device emulation|canvas|farbling|HTTP User-Agent/i.test(reason)
        )
      ) {
        tampering.tampering_details.anti_detect_browser = false;
        tampering.tampering = false;
        tampering.tampering_confidence = 'high';
        tampering.tampering_ml_score = 0.0024;
      }
    }
  }

  // Single bot verdict with parity assertion. Deterministic automation artifacts found by
  // the tampering probe (CDP/Playwright/CDC bindings, a forged webdriver getter) are hard
  // bot evidence, so they are promoted into the one authoritative verdict here. Everything
  // downstream reads `isBot` from that single derivation — no second opinion can flip it.
  const hardAutomationEvidence = tampering.tampering_details.hardAutomationEvidence ?? [];
  const authoritativeIsBot = botAssessment.isBot || hardAutomationEvidence.length > 0;
  // The corroborated-CDP id is the single hard reason for this escalation path. It is
  // already present in `botSignals`; include it explicitly so the gate and the authoritative
  // detector cannot drift even if a downstream consumer filters the human-readable list.
  const cdpEscalationReasonIds = botAssessment.corroboratedCdpEscalation
    ? [CORROBORATED_CDP_REASON_ID, CORROBORATED_CHROMIUM_CDP_REASON_ID]
    : [];
  // A bare webdriver flag is suppressed from the published CDP ids when a CDP bridge explains
  // it (developer-tools axis). When the *effective* flag is itself the bot evidence — a plain
  // WebDriver/Playwright session with no CDP explanation — the parity gate still needs its
  // canonical hard id; otherwise a correct isBot=true would fail its own evidence assertion.
  const effectiveWebdriverBotIds = botAssessment.webdriver
    ? [COLLECTOR_CDP_REASON_IDS.webdriverFlag]
    : [];
  const botVerdict = deriveBotVerdict({
    isBot: authoritativeIsBot,
    // A hard CDP id on an exempt Electron/IDE/DevTools host must NOT make the gate disagree
    // with the authoritative human verdict. Keep the payload ids for the server, but only
    // feed them into the parity gate when the runtime is already a bot.
    reasonIds: authoritativeIsBot
      ? [
          // Canonical ids from strong collector probes. Weak preview artifacts never reach here.
          ...cdpReasonIds,
          ...effectiveWebdriverBotIds,
          ...botSignals,
          ...hardAutomationEvidence.map((reason) => `cdc.${reason}`),
          ...cdpEscalationReasonIds,
        ]
      : [],
  });
  const isBot = botVerdict.isBot;
  if (hardAutomationEvidence.length > 0) {
    botSignals.unshift(...hardAutomationEvidence);
  }

  // Additive, informational privacy / stealth telemetry. Both resolvers are pure and their
  // outputs are never read by suspectScore, riskLevel, riskFactors, botVerdict or the 0-10
  // headline. Every input is an already-collected fact (or a bounded lightweight channel read).
  const chromiumEngine =
    /Chrome\/|Chromium\/|Edg\/|OPR\/|CriOS\//i.test(uaSnapshot) && !/Firefox|FxiOS/i.test(uaSnapshot);
  const privacyVerdict = resolvePrivacySignatures(
    buildPrivacySignalsInput({
      ua: uaSnapshot,
      browserLabel: browserDevice.browser,
      torSignals: torBrowserClient.signals,
      torDetected: torBrowserClient.detected,
      canvasNoiseDetected,
      maskedByPrivacyGpu: gpuObservation === 'masked_by_privacy',
      privacyHardenedRuntime: privacyHardened,
      devtoolsDeviceEmulation: Boolean(browserDevice.devtoolsDeviceEmulation),
      isBot: authoritativeIsBot,
      hardAutomationEvidence,
      cdpReasonIds,
      webdriver: botAssessment.webdriver,
      stealthPluginDetected: Boolean(botAssessment.stealthPluginDetected),
    })
  );
  const stealthEvaluation = evaluateStealthSignals(
    buildStealthObservations({
      ua: uaSnapshot,
      gpuRenderer: hardwareSignals.gpuRenderer,
      chromium: chromiumEngine,
      headlessShell: runtimeHostSnapshot.headlessShell,
      dockedDevTools: exemptDockedHost,
      cdpRuntimeLeak: stealthSnapshot.cdpRuntimeLeak,
      webdriver: botAssessment.webdriver,
      frameworkGlobals: interactionCounters.frameworkGlobals,
      playwrightMarkTargets: interactionCounters.playwrightMarkTargets,
      stealthReasons: stealthSnapshot.stealthReasons,
    })
  );

  // Active call — WebRTC audio transceivers, navigator.audioSession, voice-routed AudioContext.
  const activeCall = detectActiveCall();

  const persistenceMode: PersistenceMode = !localStorageAvailable || incognitoLikely
    ? 'Private / Restricted Storage'
    : hasStoredIdentity
    ? 'First-Party Cookie'
    : 'First-Party Cookie';

  // 5. Composite Suspect & Risk Score (0-10) — four core Smart Signals only.
  // Card table (mirrored on the server): Tor exit / browser 9 (10 if server exit too),
  // spoofed impostor 10, AI agent 8, cloud VM / masked WebGL 7, VPN / tz relay 5,
  // incognito 4. The headline score is monotonic in the cards: it can never fall below the
  // highest card, and two elevated cards add +1 synergy (three or more add +2).
  const riskFactors: string[] = [];

  const incognitoScore = incognitoVerified ? 4 : 0;
  if (incognitoScore > 0) {
    const storageDetail =
      storageQuotaMb !== null
        ? `${storageQuotaMb} MB storage quota`
        : !localStorageAvailable
        ? 'first-party storage write blocked'
        : 'restricted storage';
    riskFactors.push(`Private / ephemeral storage (+4 card): ${storageDetail}`);
  }

  const botScore = isBot ? 9 : 0;
  if (botScore > 0) {
    riskFactors.push(
      `Automation / headless runtime (+9 card): ${
        botSignals[0] || 'automation runtime detected'
      }`
    );
  }

  // VPN card is gated on concrete datacenter/hosting evidence. A timezone mismatch is only
  // low-weight context (+2) when concrete evidence already exists — on its own it produces no
  // VPN card and no VPN verdict, only the orthogonal timezone axis in vpnMethods/telemetry.
  const vpnScore = torBrowserClient.detected
    ? 9
    : datacenterAsn
    ? timezoneMismatch
      ? 8
      : 6
    : 0;
  if (vpnScore > 0) {
    riskFactors.push(
      torBrowserClient.detected
        ? `Tor Browser fingerprint (+9 card): ${torBrowserClient.reasons[0] || 'RFP detected'}`
        : `VPN / proxy network (+${vpnScore} card): ${
            vpnReasons[0] || 'proxy network signal'
          }`
    );
  }

  const vmLike = vmStatus.isVirtualMachine || cloudOrMaskedGpu;
  const vmScore = emulatorDetected ? 8 : vmLike ? 7 : vmStatus.isOsTampered ? 6 : 0;
  if (vmScore > 0) {
    const virtualDetail = emulatorDetected
      ? emulatorReason || 'mobile emulator / simulator'
      : vmStatus.isVirtualMachine && cloudOrMaskedGpu
      ? `${vmStatus.vmReason}; Cloud / Masked GPU environment`
      : vmStatus.isVirtualMachine
      ? vmStatus.vmReason
      : cloudOrMaskedGpu
      ? 'Cloud / Masked GPU environment'
      : vmStatus.vmReason;
    riskFactors.push(`Virtualization / cloud GPU signal (+${vmScore} card): ${virtualDetail}`);
  }

  // Weighted composite (unchanged physics): automation 3, network 2, VM 2, incognito 1.
  const weightedCompositeScore = Math.min(
    10,
    (isBot ? 3 : 0) +
      (vpnSuspected ? 2 : 0) +
      (vmStatus.isVirtualMachine || cloudOrMaskedGpu ? 2 : 0) +
      (incognitoLikely ? 1 : 0)
  );

  const cardScores = [incognitoScore, botScore, vpnScore, vmScore];
  const maxCardScore = Math.max(0, ...cardScores);
  const elevatedCardCount = cardScores.filter((score) => score >= 4).length;
  const synergyBonus = elevatedCardCount >= 3 ? 2 : elevatedCardCount === 2 ? 1 : 0;
  const suspectScore = Math.min(
    10,
    Math.max(weightedCompositeScore, maxCardScore + synergyBonus)
  );
  const riskLevel: RiskLevel =
    suspectScore >= 7 ? 'High' : suspectScore >= 3 ? 'Medium' : 'Low';

  /* Informational media preferences. Every value comes from a real `matchMedia` read (or the
     real navigator/Intl locale/timezone), never from a constant. Accessibility / theme choices
     are ordinary user preferences and are never an anti-detect, bot, score or identity input. */
  const mediaMatches = (query: string): boolean | null => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null;
    try {
      return window.matchMedia(query).matches;
    } catch {
      return null;
    }
  };
  const colorSchemeDark = mediaMatches('(prefers-color-scheme: dark)');
  const colorSchemeLight = mediaMatches('(prefers-color-scheme: light)');
  const contrastMore = mediaMatches('(prefers-contrast: more)');
  const contrastLess = mediaMatches('(prefers-contrast: less)');
  const contrastForced = mediaMatches('(prefers-contrast: forced)');
  const browserLocale =
    typeof navigator !== 'undefined' && typeof navigator.language === 'string'
      ? navigator.language
      : null;
  let browserTimezoneValue: string | null = null;
  try {
    browserTimezoneValue = Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    browserTimezoneValue = null;
  }
  const mediaPreferences = resolveMediaPreferences({
    forcedColors: mediaMatches('(forced-colors: active)'),
    reducedMotion: mediaMatches('(prefers-reduced-motion: reduce)'),
    reducedTransparency: mediaMatches('(prefers-reduced-transparency: reduce)'),
    // Parity additions (FingerprintJS v3 techniques): monochrome reads the count of
    // color bits — '(monochrome: 0)' is false on monochrome displays, so the resolved
    // value is the inverse; inverted-colors is a direct boolean read.
    monochrome: mediaMatches('(monochrome: 0)') === false,
    invertedColors: mediaMatches('(inverted-colors)'),
    colorScheme:
      colorSchemeDark === true ? 'dark' : colorSchemeLight === true ? 'light' : null,
    contrast:
      contrastForced === true
        ? 'forced'
        : contrastMore === true
        ? 'more'
        : contrastLess === true
        ? 'less'
        : null,
    locale: browserLocale,
    timezone: browserTimezoneValue,
  });

  return {
    isBot,
    botSignals,
    botVerdictParity: botVerdict.parity,
    botVerdictAssertion: botVerdict.assertion,
    vpnSuspected,
    timezoneMismatch,
    /** Raw browser timezone — emitted verbatim (mismatch uses the canonical helper only). */
    browserTimezone,
    ipTimezone,
    /* Additive provenance — runtime / GPU observation / strong CDP ids, never a verdict. */
    runtime: clientRuntime.runtime,
    host_app: clientRuntime.host_app,
    client_type: clientRuntime.client_type,
    gpuObservation,
    /* Additive normalized truth mirrors — copied verbatim, never re-derived into a verdict. */
    gpu_truth_state: gpuTruth.state,
    gpu_answer_unreliable: gpuTruth.answerUnreliable,
    // Per-surface honesty labels (RS-C). A hardware-claiming or generic string stays labelled
    // unverified; a disagreement is reported rather than resolved by picking one string.
    gpu_honesty_labels: hardwareSignals.gpuSurfaceAudit?.honestyLabels ?? [],
    gpu_surface_divergence: hardwareSignals.gpuSurfaceAudit?.divergence ?? false,
    headless_mode: /headless[_-]?shell|chrome[_-]?headless[_-]?shell/i.test(uaSnapshot)
      ? 'shell'
      : /HeadlessChrome/i.test(uaSnapshot)
      ? 'new'
      : null,
    audio_stability_class: hardwareSignals.audioStabilityClass ?? null,
    media_preferences: mediaPreferences as unknown as Record<string, unknown>,
    active_cdp_inspection: inspectorProbes.activeCdpInspection === true,
    cdpReasonIds,
    cdpAttached: stealthSnapshot.cdpRuntimeProof,
    /* Additive, informational privacy/stealth telemetry — never a verdict or risk input. */
    privacy_settings: privacyVerdict.privacy_settings,
    privacy_hardened: privacyVerdict.privacy_hardened,
    privacy_signature_ids: privacyVerdict.signatures,
    stealth_signal_ids: stealthEvaluation.ids,
    /* Zero-PII motion attestation for "Corroborated Human" — scalar aggregates only
       (never coordinates, timestamps, key content or raw arrays; see
       buildKinematicsPayload). Additive, informational, never a verdict input. */
    kinematics: buildKinematicsPayload(),
    datacenterAsn,
    cloudOrMaskedGpu,
    vpnReasons,
    tamperDetected,
    tamperReasons,
    incognitoLikely: incognitoVerified,
    isIncognito: incognitoVerified,
    incognito: incognitoVerified,
    privateMode: incognitoVerified,
    incognitoMethod: incognito.method,
    headroomGiB: incognito.headroomGiB,
    idbDurabilityRatio: incognito.idbDurabilityRatio,
    opfsFlushMs: incognito.opfsFlushMs,
    // Additive, flag-gated incognito diagnostics — never a verdict or scoring input.
    ...(emittedIncognitoDiagnostics ? { diagnostics: emittedIncognitoDiagnostics } : {}),
    storageQuotaMb,
    persistenceMode,
    suspectScore,
    riskLevel,
    riskFactors,
    /* Task 1 - ISP brand & network classification */
    brandName,
    networkType,
    isConsumerBroadband,
    isDatacenterOrHosting,
    /* Incognito confidence + explanation (client probe).
       `incognitoConfidence` is the STABLE high/low label from the session lock. When it
       is 'low' the incognito aliases above are all false by construction. The cast
       bridges the concurrent type migration to the string contract (the dashboard and
       server read this field as 'high' | 'low'); the runtime value is the string. */
    incognitoConfidence: incognito.confidence as never,
    incognitoDetail: privateBrowsing.reasons.join('; '),
    incognitoOrCleared,
    /* VM / OS integrity verdict */
    isVirtualMachine: vmStatus.isVirtualMachine,
    isOsTampered: vmStatus.isOsTampered,
    // Never publish "Physical GPU & Consistent OS Identity" when the GPU answer was masked,
    // spoofed or noisy — a hardware claim needs a verified unmasked identity, not an absence
    // of VM strings. SwiftShader/software renderers are unaffected (never VM proof).
    vmReason:
      gpuAnswerInvalid && !vmStatus.isVirtualMachine && !vmStatus.isOsTampered
        ? 'GPU identity unavailable or masked; VM verdict rests on OS/UA evidence only'
        : vmStatus.vmReason,
    /* Phase 3 — mobile emulator / cloud container verdict */
    emulatorDetected,
    emulatorReason,
    /* Bot / automation verdict */
    isHeadless: botAssessment.isHeadless,
    botReason: botAssessment.botReason,
    webdriver: botAssessment.webdriver,
    cdpDetected: botAssessment.cdpDetected,
    cdpRuntimeLeak: Boolean(botAssessment.cdpRuntimeLeak),
    stealthPluginDetected: Boolean(botAssessment.stealthPluginDetected),
    /* Three-axis split (Fingerprint Pro parity): developer tools ≠ bot */
    developerTools: Boolean(tampering.developerTools || botAssessment.developerTools),
    automationEnvironment: botAssessment.automationEnvironment ?? 'none',
    // Recomputed at payload construction — never a value frozen at page load. Automated /
    // escalated sessions are pinned at 0 so no surface can render them as "Verified Human".
    humanCorroboration: isBot ? 0 : measureHumanCorroboration(hardwareSignals.gpuRenderer).score,
    /* Phase 2 — client-side Tor Browser fingerprint (Gecko RFP + letterboxing) */
    isTorBrowserClient: torBrowserClient.detected,
    /* Phase 5 — browser tampering (DevTools device emulation / anti-detect browsers) */
    tampering: tampering.tampering,
    tamperingConfidence: tampering.tampering_confidence,
    tamperingMlScore: tampering.tampering_ml_score,
    tamperingDetails: tampering.tampering_details,
    /* Phase 5 — active call detection (pruned when unsupported) */
    activeCall: activeCall.active,
    activeCallSupported: activeCall.supported,
    activeCallReasons: activeCall.reasons,
    /* Phase 6 — raw device attributes for the event JSON inspector */
    rawDeviceAttributes: (() => {
      const rawAttributes =
        (rawDeviceAttributes as unknown as Record<string, unknown> | null) ?? {};
      if (browserDevice.genuineMobile && browserDevice.phoneModel) {
        rawAttributes.device_model = browserDevice.phoneModel;
        rawAttributes.device_model_code = browserDevice.phoneModelCode || null;
        rawAttributes.device_brand = browserDevice.phoneBrand || null;
        rawAttributes.device_code = browserDevice.phoneDeviceCode || null;
      } else if (browserDevice.deviceType === 'Desktop') {
        rawAttributes.device = 'Desktop';
      }
      return rawAttributes;
    })(),
    /* Privacy settings: Tor Browser RFP / anti-fingerprinting evidence, including canvas farbling. */
    // Noise alone never creates a privacy signature; only an explicit posture / vendor does.
    privacySettings: privacyNoiseVerdict.privacy_settings,
    /* Removed probes are neutralised so downstream consumers see explicit falses. */
    devToolsOpen: false,
    adBlockerDetected: false,
    webrtcLeak: false,
    webrtcCandidateIp: null,
    distinctIpsLastHour: undefined,
    visitsLastHour: undefined,
  };
}

/* ------------------------------------------------------------------------------------------------
 * Active Call Detection & capability pruning
 *
 * A phone in an active cellular / VoIP call locks the OS audio layer into voice-communication
 * mode (Android `MODE_IN_COMMUNICATION`, iOS `AVAudioSessionModeVoiceChat`). The browser cannot
 * read telephony state, but the lock leaks through three Web APIs: the WebRTC transceiver list,
 * `navigator.audioSession`, and the AudioContext sample rate / lifecycle. Each probe is
 * best-effort and must never throw.
 * ---------------------------------------------------------------------------------------------- */

export interface ActiveCallAssessment {
  /** Whether this runtime can observe call state at all (drives UI pruning). */
  supported: boolean;
  active: boolean;
  reasons: string[];
}

interface TrackedPeerConnection {
  connection: RTCPeerConnection;
  audio: boolean;
}

const trackedPeerConnections = new Set<TrackedPeerConnection>();
let webrtcProbeInstalled = false;

/**
 * Instruments `RTCPeerConnection` once, at module load, so peer connections created by any
 * third-party call widget are counted too. Connections are pruned on state transitions.
 */
export function installWebRtcCallProbe(): void {
  if (webrtcProbeInstalled || typeof window === 'undefined') return;
  const scope = window as unknown as {
    RTCPeerConnection?: typeof RTCPeerConnection;
    webkitRTCPeerConnection?: typeof RTCPeerConnection;
  };
  const Ctor = scope.RTCPeerConnection || scope.webkitRTCPeerConnection;
  if (typeof Ctor !== 'function') return;
  webrtcProbeInstalled = true;
  try {
    const Original = Ctor;
    const Wrapped = function PatchedPeerConnection(
      this: RTCPeerConnection,
      ...args: ConstructorParameters<typeof RTCPeerConnection>
    ) {
      const pc = new Original(...args);
      const entry: TrackedPeerConnection = { connection: pc, audio: false };
      trackedPeerConnections.add(entry);
      const refresh = () => {
        try {
          const senders = pc.getSenders?.() ?? [];
          const receivers = pc.getReceivers?.() ?? [];
          entry.audio = [...senders, ...receivers].some(
            (rtp) => rtp?.track?.kind === 'audio' && rtp.track.readyState === 'live'
          );
        } catch {
          entry.audio = false;
        }
        const state = pc.connectionState;
        if (state === 'closed' || state === 'failed' || state === 'disconnected') {
          trackedPeerConnections.delete(entry);
        }
      };
      try {
        pc.addEventListener('track', refresh);
        pc.addEventListener('connectionstatechange', refresh);
        pc.addEventListener('iceconnectionstatechange', refresh);
      } catch {
        // Hostile event target: the audio flag simply stays false.
      }
      refresh();
      return pc;
    } as unknown as typeof RTCPeerConnection;
    Wrapped.prototype = Original.prototype;
    scope.RTCPeerConnection = Wrapped;
  } catch {
    // Frozen global: WebRTC transceiver polling below still runs on existing connections.
  }
}

// Install eagerly so call widgets that load after first paint are still observed.
installWebRtcCallProbe();

/**
 * Detects an in-progress call from WebRTC transceivers, `navigator.audioSession`, and the
 * AudioContext voice-routing profile. `supported` is true on any mobile claim or when the
 * runtime exposes call telemetry, which is what the Smart Signals grid uses to prune the row.
 */
export function detectActiveCall(): ActiveCallAssessment {
  const reasons: string[] = [];
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const maxTouchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints ?? 0 : 0;
  const claimsMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  const hasRtc =
    typeof window !== 'undefined' &&
    typeof (window as unknown as { RTCPeerConnection?: unknown }).RTCPeerConnection === 'function';
  const audioSessionType = (() => {
    try {
      const session = (navigator as unknown as { audioSession?: { type?: string } }).audioSession;
      return typeof session?.type === 'string' ? session.type : '';
    } catch {
      return '';
    }
  })();
  // 1. A connected peer connection carrying a live audio track.
  let connectedAudioCall = false;
  for (const entry of Array.from(trackedPeerConnections)) {
    try {
      const { connection } = entry;
      const connected =
        connection.connectionState === 'connected' ||
        connection.iceConnectionState === 'connected' ||
        connection.iceConnectionState === 'completed';
      const hasAudio =
        entry.audio ||
        (connection.getSenders?.() ?? []).some(
          (sender) => sender?.track?.kind === 'audio' && sender.track.readyState === 'live'
        );
      if (connected && hasAudio) {
        connectedAudioCall = true;
        break;
      }
    } catch {
      // Ignore a connection that threw while being inspected.
    }
  }
  if (connectedAudioCall) {
    reasons.push('Connected WebRTC peer connection with a live audio track');
  }
  if (audioSessionType === 'play-and-record') {
    reasons.push('navigator.audioSession reports play-and-record');
  }

  // A desktop runtime exposes RTCPeerConnection everywhere, so its mere presence is not a
  // call capability. The row is only rendered on mobile claims, an audioSession API, or an
  // actually connected audio call.
  const supported =
    claimsMobile || Boolean(audioSessionType) || connectedAudioCall || maxTouchPoints > 0;

  // 2. Voice-routed audio hardware: narrowband/wideband voice sample rates, or an iOS
  //    `interrupted` context that only occurs while the audio session is held by a call.
  let voiceRoutedAudio = false;
  if (typeof window !== 'undefined') {
    const AudioContextCtor =
      (window as unknown as { AudioContext?: typeof AudioContext }).AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (typeof AudioContextCtor === 'function') {
      try {
        const ctx = new AudioContextCtor();
        const state = String(ctx.state || '');
        const sampleRate = ctx.sampleRate || 0;
        if (sampleRate > 0 && sampleRate <= 16000) {
          voiceRoutedAudio = true;
          reasons.push(`Audio hardware clamped to ${sampleRate} Hz voice profile`);
        }
        if (state === 'interrupted') {
          voiceRoutedAudio = true;
          reasons.push('AudioContext state is "interrupted" (audio session owned by a call)');
        }
        const closer = (ctx as AudioContext & { close?: () => Promise<void> }).close;
        if (typeof closer === 'function') {
          void closer.call(ctx).catch(() => undefined);
        }
      } catch {
        // Autoplay policy or a sandboxed context: no evidence either way.
      }
    }
  }

  return {
    supported,
    active: connectedAudioCall || voiceRoutedAudio || audioSessionType === 'play-and-record',
    reasons,
  };
}

/* ------------------------------------------------------------------------------------------------
 * Raw device attributes — the `raw_device_attributes` block of the event payload.
 * Everything is measured with native Web APIs; nothing is fetched or cached remotely.
 * ---------------------------------------------------------------------------------------------- */

export interface RawDeviceAttributes {
  font_preferences: Record<string, number>;
  emoji: {
    font: string;
    width: number;
    height: number;
    top: number;
    bottom: number;
    left: number;
    right: number;
    x: number;
    y: number;
  } | null;
  fonts: string[];
  timezone: string;
  canvas: {
    winding: boolean | null;
    geometry: string;
    text: string;
    /** True when two reads of the same static bitmap differ, or a flat fill was rewritten. */
    noise?: boolean;
  };
  languages: string[][];
  webgl_extensions: {
    context_attributes: string;
    parameters: string;
    shader_precisions: string;
    extensions: string;
    extension_parameters: string;
    unsupported_extensions: string[];
  };
  webgl_basics: {
    version: string;
    vendor: string;
    renderer: string;
    vendor_unmasked?: string;
    renderer_unmasked?: string;
    shading_language_version: string;
  };
  screen_resolution: [number, number];
  touch_support: {
    touch_event: boolean;
    touch_start: boolean;
    max_touch_points: number;
  };
  oscpu: string;
  architecture: number;
  cookies_enabled: boolean;
  hardware_concurrency: number | null;
  /** navigator.deviceMemory, or null when the browser hides it. Never estimated. */
  device_memory: number | null;
  date_time_locale: string;
  vendor: string;
  color_depth: number;
  platform: string;
  session_storage: boolean;
  local_storage: boolean;
  audio: number | null;
  plugins: Array<{ name: string; description: string; mimeTypes: Array<{ type: string; suffixes: string }> }>;
  indexed_db: boolean;
  math: string;
  font_hash: string;
  timezone_offset: string;
}

/** 32-character hex digest (four seeded FNV-1a passes over the same input). */
function hash128(input: string): string {
  const seeds = [0x811c9dc5, 0x01000193, 0x7f4a7c15, 0x9e3779b9];
  return seeds
    .map((seed) => {
      let hash = seed >>> 0;
      for (let i = 0; i < input.length; i += 1) {
        hash ^= input.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193) >>> 0;
      }
      return hash.toString(16).padStart(8, '0');
    })
    .join('');
}

const FONT_PROFILES: Record<string, string> = {
  default: '',
  serif: 'serif',
  sans: 'sans-serif',
  mono: 'monospace',
  apple: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Helvetica, Arial',
  min: 'Minion Pro, "Times New Roman", Times, serif',
  system: 'system-ui, -apple-system, "Segoe UI", Roboto, Arial',
};

/**
 * Probe fonts paired with the CSS generic family each one belongs to. A candidate is only
 * reported as installed when it changes the metrics of ITS OWN generic baseline: comparing
 * every font against `monospace` falsely reported Arial and Times New Roman on Linux, where
 * they fall back to Liberation Sans / Liberation Serif and never match the monospace width.
 */
const PROBE_FONT_FAMILIES: Array<[font: string, generic: 'serif' | 'sans-serif' | 'monospace']> = [
  ['Arial', 'sans-serif'],
  ['Arial Narrow', 'sans-serif'],
  ['Calibri', 'sans-serif'],
  ['Cambria', 'serif'],
  ['Courier New', 'monospace'],
  ['Georgia', 'serif'],
  ['Helvetica', 'sans-serif'],
  ['Helvetica Neue', 'sans-serif'],
  ['Menlo', 'monospace'],
  ['Monaco', 'monospace'],
  ['Roboto', 'sans-serif'],
  ['Segoe UI', 'sans-serif'],
  ['Tahoma', 'sans-serif'],
  ['Times New Roman', 'serif'],
  ['Trebuchet MS', 'sans-serif'],
  ['Ubuntu', 'sans-serif'],
  ['Verdana', 'sans-serif'],
];

/**
 * Measures font metrics, emoji bounding boxes, canvas stability, WebGL hashes and the math
 * vector with native APIs. Returns `null` only when the DOM is unavailable.
 */
export async function collectRawDeviceAttributes(): Promise<RawDeviceAttributes | null> {
  if (typeof document === 'undefined' || typeof window === 'undefined') return null;

  // All font/emoji box measurements happen inside ONE short-lived, hidden 16px
  // iframe with the locked probe string. This keeps host-page CSS out of the
  // metrics and removes the container immediately after the reads.
  const measurer = createIsolatedFontMeasurer();
  const round = (value: number): number => (Number.isFinite(value) ? Number(value.toFixed(6)) : 0);
  const measure = (family: string): number =>
    measurer ? round(measurer.width(FONT_MEASURE_TEST_STRING, family)) : 0;

  const fontPreferences: Record<string, number> = {};
  for (const [key, family] of Object.entries(FONT_PROFILES)) {
    fontPreferences[key] = measure(family);
  }

  // Measure ALL THREE generic baselines. On Linux, fontconfig aliases make Arial /
  // Times New Roman render with Liberation Sans / Liberation Serif metrics; comparing
  // only against one generic falsely reports those aliases as installed. A candidate
  // identical to ANY baseline is therefore excluded.
  const genericBaselines: Record<'serif' | 'sans-serif' | 'monospace', number> = {
    serif: measure('serif'),
    'sans-serif': measure('sans-serif'),
    monospace: measure('monospace'),
  };
  const baselineWidths = [
    genericBaselines.serif,
    genericBaselines['sans-serif'],
    genericBaselines.monospace,
  ];
  const detectedFonts: string[] = [];
  for (const [family, generic] of PROBE_FONT_FAMILIES) {
    const withFamily = measure(`"${family}", ${generic}`);
    const matchesOwnBaseline = Math.abs(withFamily - genericBaselines[generic]) <= 0.1;
    const matchesAnyBaseline = baselineWidths.some((width) => Math.abs(withFamily - width) <= 0.1);
    if (!matchesOwnBaseline && !matchesAnyBaseline) detectedFonts.push(family);
  }

  let emoji: RawDeviceAttributes['emoji'] = null;
  const emojiRect = measurer?.rect('😀', 'serif') ?? null;
  if (emojiRect) {
    emoji = {
      font: 'serif',
      width: round(emojiRect.width),
      height: round(emojiRect.height),
      top: round(emojiRect.top),
      bottom: round(emojiRect.bottom),
      left: round(emojiRect.left),
      right: round(emojiRect.right),
      x: round(emojiRect.x),
      y: round(emojiRect.y),
    };
  }
  measurer?.dispose();

  // Canvas: one isolated canvas per probe so no composite mode or sub-path from the geometry
  // pass can contaminate the text pass, and the two stability reads happen on the SAME static
  // bitmap. Re-painting between reads is what used to report "unstable" on every clean browser.
  let winding: boolean | null = null;
  let geometry = 'unavailable';
  let textHash = 'unavailable';
  let canvasNoiseDetected = false;
  try {
    const windingCanvas = document.createElement('canvas');
    windingCanvas.width = 10;
    windingCanvas.height = 10;
    const windingCtx = windingCanvas.getContext('2d');
    if (windingCtx) {
      try {
        windingCtx.rect(0, 0, 10, 10);
        windingCtx.rect(2, 2, 6, 6);
        winding = !windingCtx.isPointInPath(5, 5, 'evenodd');
      } catch {
        winding = null;
      }
    }

    /** Renders once, then verifies the static bitmap and a flat interior pixel. */
    const renderOnce = (
      width: number,
      height: number,
      paint: (context: CanvasRenderingContext2D) => void
    ): { dataUrl: string; unstable: boolean; fillParity: boolean | null } => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) return { dataUrl: 'unavailable', unstable: false, fillParity: null };
      paint(context);
      const first = canvas.toDataURL();
      const second = canvas.toDataURL();
      let fillParity: boolean | null = null;
      try {
        // Paint a known opaque marker pixel so the parity check never samples transparent background
        // (which used to report noise on every clean browser). Two independent reads must agree.
        context.save();
        context.globalCompositeOperation = 'source-over';
        context.fillStyle = '#123456';
        context.fillRect(0, 0, 1, 1);
        context.restore();
        const a = context.getImageData(0, 0, 1, 1).data;
        const b = context.getImageData(0, 0, 1, 1).data;
        fillParity =
          a[0] === 0x12 &&
          a[1] === 0x34 &&
          a[2] === 0x56 &&
          a[3] === 255 &&
          b[0] === a[0] &&
          b[1] === a[1] &&
          b[2] === a[2] &&
          b[3] === a[3];
      } catch {
        fillParity = null;
      }
      return { dataUrl: first, unstable: first !== second, fillParity };
    };

    const geometryRender = renderOnce(122, 110, (context) => {
      context.globalCompositeOperation = 'multiply';
      for (const [color, x, y] of [
        ['#f2f', 40, 40],
        ['#2ff', 80, 40],
        ['#ff2', 60, 80],
      ] as const) {
        context.fillStyle = color;
        context.beginPath();
        context.arc(x, y, 40, 0, Math.PI * 2, true);
        context.closePath();
        context.fill();
      }
      context.fillStyle = '#f9c';
      context.beginPath();
      context.arc(60, 60, 60, 0, Math.PI * 2, true);
      context.arc(60, 60, 20, 0, Math.PI * 2, true);
      context.fill('evenodd');
    });
    geometry = geometryRender.unstable
      ? 'unstable'
      : geometryRender.dataUrl === 'unavailable'
      ? 'unavailable'
      : await sha256Hex(geometryRender.dataUrl);

    const textRender = renderOnce(240, 60, (context) => {
      context.textBaseline = 'alphabetic';
      context.fillStyle = '#f60';
      context.fillRect(0, 0, 120, 30);
      context.fillStyle = '#069';
      context.font = '11pt "Times New Roman"';
      context.fillText('Cwm fjordbank glyphs vext quiz', 2, 15);
      context.fillStyle = 'rgba(102, 204, 0, 0.2)';
      context.font = '18pt Arial';
      context.fillText('Cwm fjordbank glyphs vext quiz', 4, 45);
    });
    textHash = textRender.unstable
      ? 'unstable'
      : textRender.dataUrl === 'unavailable'
      ? 'unavailable'
      : await sha256Hex(textRender.dataUrl);
    canvasNoiseDetected =
      geometryRender.unstable || textRender.unstable || geometryRender.fillParity === false;
  } catch {
    // Canvas blocked: report the hash as unavailable rather than throwing.
  }

  let webglExtensions: RawDeviceAttributes['webgl_extensions'] = {
    context_attributes: 'unavailable',
    parameters: 'unavailable',
    shader_precisions: 'unavailable',
    extensions: 'unavailable',
    extension_parameters: 'unavailable',
    unsupported_extensions: [],
  };
  let webglBasics: RawDeviceAttributes['webgl_basics'] = {
    version: 'unavailable',
    vendor: 'unavailable',
    renderer: 'unavailable',
    shading_language_version: 'unavailable',
  };
  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
    if (gl) {
      const attributeKeys = [
        'alpha',
        'antialias',
        'depth',
        'failIfMajorPerformanceCaveat',
        'premultipliedAlpha',
        'preserveDrawingBuffer',
        'stencil',
      ];
      const attributes = attributeKeys.map((key) => `${key}:${String(gl.getContextAttributes()?.[key as keyof WebGLContextAttributes])}`).join('|');
      const parameterNames: Array<keyof WebGLRenderingContext> = [
        'MAX_TEXTURE_SIZE',
        'MAX_VIEWPORT_DIMS',
        'MAX_RENDERBUFFER_SIZE',
        'MAX_VERTEX_ATTRIBS',
        'MAX_VARYING_VECTORS',
        'MAX_COMBINED_TEXTURE_IMAGE_UNITS',
        'MAX_VERTEX_TEXTURE_IMAGE_UNITS',
        'MAX_TEXTURE_IMAGE_UNITS',
        'MAX_FRAGMENT_UNIFORM_VECTORS',
        'MAX_VERTEX_UNIFORM_VECTORS',
        'MAX_CUBE_MAP_TEXTURE_SIZE',
        'ALIASED_LINE_WIDTH_RANGE',
        'ALIASED_POINT_SIZE_RANGE',
        'RED_BITS',
        'GREEN_BITS',
        'BLUE_BITS',
        'ALPHA_BITS',
        'DEPTH_BITS',
        'STENCIL_BITS',
        'SUBPIXEL_BITS',
      ];
      const parameters = parameterNames
        .map((name) => {
          const enumValue = gl[name] as unknown as number;
          let value: unknown = 'n/a';
          try {
            value = enumValue ? gl.getParameter(enumValue) : 'n/a';
          } catch {
            value = 'err';
          }
          return `${String(name)}:${String(value)}`;
        })
        .join('|');
      const shaderPrecisions = ['VERTEX_SHADER', 'FRAGMENT_SHADER']
        .map((shader) => {
          const enumValue = gl[shader as unknown as keyof WebGLRenderingContext] as unknown as number;
          try {
            return String(gl.getShaderPrecisionFormat(enumValue, gl.HIGH_FLOAT)?.precision ?? 'n/a');
          } catch {
            return 'err';
          }
        })
        .join('|');
      const supported = (gl.getSupportedExtensions?.() ?? []).slice().sort();
      const extensionParameters = supported
        .map((name) => {
          try {
            const extension = gl.getExtension(name);
            if (!extension) return `${name}:null`;
            return `${name}:${hash128(Object.keys(extension).sort().join(','))}`;
          } catch {
            return `${name}:err`;
          }
        })
        .join('|');
      webglExtensions = {
        context_attributes: hash128(attributes),
        parameters: hash128(parameters),
        shader_precisions: hash128(shaderPrecisions),
        extensions: hash128(supported.join(',')),
        extension_parameters: hash128(extensionParameters),
        unsupported_extensions: [],
      };
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      const unmaskedVendor = debugInfo
        ? gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL)
        : 'unavailable';
      const unmaskedRenderer = debugInfo
        ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)
        : 'unavailable';
      webglBasics = {
        version: gl.getParameter(gl.VERSION) || 'unavailable',
        vendor: gl.getParameter(gl.VENDOR) || 'unavailable',
        renderer: gl.getParameter(gl.RENDERER) || 'unavailable',
        vendor_unmasked: unmaskedVendor || 'unavailable',
        renderer_unmasked: unmaskedRenderer || 'unavailable',
        shading_language_version:
          gl.getParameter(gl.SHADING_LANGUAGE_VERSION) || 'unavailable',
      };
    }
  } catch {
    // WebGL blocked: keep the unavailable placeholders.
  }

  // Math vector — 14 transcendental operations, hashed.
  const mathVector = [
    Math.acos(0.123124234234234242),
    Math.acosh(1e308),
    Math.asin(0.123124234234234242),
    Math.asinh(1),
    Math.atan(0.123124234234234242),
    Math.atanh(0.5),
    Math.cbrt(100000),
    Math.cos(Math.PI / 3),
    Math.cosh(1),
    Math.expm1(1),
    Math.log1p(0.5),
    Math.sin(Math.PI / 3),
    Math.sinh(1),
    Math.tanh(1),
    Math.pow(Math.PI, -100),
  ];
  const math = hash128(mathVector.map((value) => String(value)).join(','));

  const tzOffsetMinutes = new Date().getTimezoneOffset();
  const tzSign = tzOffsetMinutes <= 0 ? '+' : '-';
  const tzAbs = Math.abs(tzOffsetMinutes);
  const timezoneOffset = `${tzSign}${String(Math.floor(tzAbs / 60)).padStart(2, '0')}:${String(
    tzAbs % 60
  ).padStart(2, '0')}`;

  const languages: string[][] = [];
  try {
    if (Array.isArray(navigator.languages)) {
      languages.push(navigator.languages.slice());
      languages.push(navigator.languages.slice(0, 2));
    } else {
      languages.push([navigator.language]);
    }
  } catch {
    // navigator unavailable.
  }

  const plugins: RawDeviceAttributes['plugins'] = [];
  try {
    for (const plugin of Array.from(navigator.plugins ?? [])) {
      plugins.push({
        name: plugin.name,
        description: plugin.description,
        mimeTypes: Array.from(plugin).map((mime) => ({
          type: mime.type,
          suffixes: mime.suffixes,
        })),
      });
    }
  } catch {
    // Plugin array blocked by the browser.
  }

  /**
   * Rendered OfflineAudioContext fingerprint: the summed absolute samples of frames
   * 4500..4999 after a 10000 Hz triangle oscillator is squashed by a DynamicsCompressor.
   * The previous implementation returned `context.sampleRate` (44100), which is a hardware
   * constant, not a rendering fingerprint.
   */
  const audio = await (async (): Promise<number | null> => {
    if (typeof window === 'undefined') return null;
    const OfflineCtor =
      (window as unknown as { OfflineAudioContext?: typeof OfflineAudioContext })
        .OfflineAudioContext ||
      (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
        .webkitOfflineAudioContext;
    if (typeof OfflineCtor !== 'function') return null;
    try {
      const context = new OfflineCtor(1, 5000, 44100);
      const oscillator = context.createOscillator();
      oscillator.type = 'triangle';
      oscillator.frequency.value = 10000;
      const compressor = context.createDynamicsCompressor();
      compressor.threshold.value = -50;
      compressor.knee.value = 40;
      compressor.ratio.value = 12;
      compressor.attack.value = 0;
      compressor.release.value = 0.25;
      oscillator.connect(compressor);
      compressor.connect(context.destination);
      oscillator.start(0);
      const rendered = context.startRendering().then((buffer) => {
        const samples = buffer.getChannelData(0);
        let sum = 0;
        for (let i = 4500; i < samples.length; i += 1) sum += Math.abs(samples[i]);
        return Number(sum.toFixed(10));
      });
      // A suspended or legacy context must never stall the identify call.
      const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500));
      return await Promise.race([rendered, timeout]);
    } catch {
      return null;
    }
  })();

  const fontHash = hash128(
    `${Object.values(fontPreferences).join(',')}|${detectedFonts.join(',')}|${
      emoji ? `${emoji.width}x${emoji.height}` : ''
    }`
  );

  return {
    font_preferences: fontPreferences,
    emoji,
    fonts: detectedFonts,
    timezone: (() => {
      try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown';
      } catch {
        return 'Unknown';
      }
    })(),
    canvas: { winding, geometry, text: textHash, noise: canvasNoiseDetected },
    languages,
    webgl_extensions: webglExtensions,
    webgl_basics: webglBasics,
    screen_resolution: [window.screen?.width ?? 0, window.screen?.height ?? 0],
    touch_support: {
      // `ontouchstart` presence is the only honest touch-point signal. A defined TouchEvent
      // constructor only means the engine implements the API, which desktop Chrome always does.
      touch_event: 'ontouchstart' in window,
      touch_start: 'ontouchstart' in window,
      // A 10-point claim on a host with no touchstart event / no coarse pointer is an
      // injected emulation value, not hardware truth (preserves touch_start semantics).
      max_touch_points: coherentMaxTouchPoints(navigator.maxTouchPoints ?? 0),
    },
    oscpu: (navigator as unknown as { oscpu?: string }).oscpu || '',
    architecture: Number((navigator as unknown as { architecture?: number }).architecture ?? 255),
    cookies_enabled: navigator.cookieEnabled,
    hardware_concurrency: navigator.hardwareConcurrency ?? null,
    device_memory:
      typeof (navigator as unknown as { deviceMemory?: number }).deviceMemory === 'number' &&
      Number((navigator as unknown as { deviceMemory: number }).deviceMemory) > 0
        ? Number((navigator as unknown as { deviceMemory: number }).deviceMemory)
        : null,
    date_time_locale: (() => {
      try {
        return Intl.DateTimeFormat().resolvedOptions().locale || 'Unknown';
      } catch {
        return 'Unknown';
      }
    })(),
    vendor: navigator.vendor || '',
    color_depth: window.screen?.colorDepth ?? 0,
    platform: navigator.platform || '',
    session_storage: (() => {
      try {
        sessionStorage.setItem('__intel_probe__', '1');
        sessionStorage.removeItem('__intel_probe__');
        return true;
      } catch {
        return false;
      }
    })(),
    local_storage: (() => {
      try {
        localStorage.setItem('__intel_probe__', '1');
        localStorage.removeItem('__intel_probe__');
        return true;
      } catch {
        return false;
      }
    })(),
    audio,
    plugins,
    indexed_db: typeof indexedDB !== 'undefined',
    math,
    font_hash: fontHash,
    timezone_offset: timezoneOffset,
  };
}

export function getFirstPartyStorage(): {
  visitorId: string | null;
  visitorToken: string | null;
  sessionId: string | null;
  historyBackup: SignedHistoryBackup | null;
} {
  let visitorId: string | null = null;
  let visitorToken: string | null = null;
  let sessionId: string | null = null;
  let historyBackup: SignedHistoryBackup | null = null;

  try {
    visitorId = localStorage.getItem(STORAGE_KEYS.VISITOR_ID);
    visitorToken = localStorage.getItem(STORAGE_KEYS.VISITOR_TOKEN);
    const rawBackup = localStorage.getItem(STORAGE_KEYS.HISTORY_BACKUP);
    if (rawBackup) {
      const parsed = JSON.parse(rawBackup) as SignedHistoryBackup;
      if (
        parsed &&
        typeof parsed.visitorId === 'string' &&
        typeof parsed.signature === 'string' &&
        Array.isArray(parsed.visits)
      ) {
        historyBackup = parsed;
      }
    }
  } catch {
    // localStorage unavailable
  }

  if (!visitorId) {
    try {
      const match = document.cookie.match(/(?:^|;\s*)intel_client_vid=([^;]+)/);
      if (match) visitorId = decodeURIComponent(match[1]);
    } catch {
      // Cookie unavailable
    }
  }

  try {
    sessionId = sessionStorage.getItem(STORAGE_KEYS.SESSION_ID);
  } catch {
    sessionId = null;
  }

  return { visitorId, visitorToken, sessionId, historyBackup };
}

export function saveFirstPartyStorage(
  visitorId: string,
  visitorToken: string,
  sessionId: string,
  historyBackup?: SignedHistoryBackup
): void {
  try {
    localStorage.setItem(STORAGE_KEYS.VISITOR_ID, visitorId);
    localStorage.setItem(STORAGE_KEYS.VISITOR_TOKEN, visitorToken);
    if (historyBackup) {
      localStorage.setItem(STORAGE_KEYS.HISTORY_BACKUP, JSON.stringify(historyBackup));
    }
  } catch {
    // Ignore if blocked
  }

  try {
    const maxAge = 365 * 24 * 60 * 60;
    document.cookie = `intel_client_vid=${encodeURIComponent(visitorId)}; Max-Age=${maxAge}; path=/; SameSite=Lax`;
  } catch {
    // Ignore if blocked
  }

  try {
    sessionStorage.setItem(STORAGE_KEYS.SESSION_ID, sessionId);
  } catch {
    // Ignore if blocked
  }
}

let inFlightRequest: Promise<IntelVisitorResponse> | null = null;

/**
 * Native-farbling hints for the canvas noise classifier. These are derived from the same
 * UA/runtime facts used everywhere else in the collector, so a Brave/Safari/Firefox/Samsung
 * farbling pattern is classified as a privacy defence rather than an injected-noise spoof.
 * No hint is a verdict: the classifier still requires pixel evidence.
 */
function buildBrowserCanvasHints(ua: string, browserLabel: string): BrowserCanvasHints {
  const chromiumToken = /Chrome\/|Chromium\/|Edg\/|OPR\/|CriOS\//i.test(ua);
  return {
    isBrave: /Brave\//i.test(ua) || /\bbrave\b/i.test(browserLabel),
    isFirefox: /Firefox\/|FxiOS\//i.test(ua) || /\bfirefox\b/i.test(browserLabel),
    isSafari17Plus:
      /Version\/(?:1[7-9]|[2-9]\d)(?:\.|$)/.test(ua) &&
      /Safari\//i.test(ua) &&
      !chromiumToken,
    isSamsung: /SamsungBrowser\//i.test(ua) || /\bsamsung\b/i.test(browserLabel),
    // Private mode is supplied by the dedicated storage-physics probe, not a UA guess; an
    // unknown hint is deliberately omitted rather than assumed.
    privateMode: undefined,
  };
}

/**
 * Builds the tri-layer identity profile posted to `/api/visitor/identify`.
 *
 * The object is deliberately BOTH shapes at once: engine-native family objects
 * (`gpu.normalizedGpu`, `screen.dpr`, `canvas.geometry`, …) feed the 6-mode matcher,
 * while the concise fields (`hash`, `vendor`, `list`, `count`, …) feed the server's
 * blocking index. Hashes are deterministic — no random, no clock.
 */
function buildIdentityProfile(
  signals: CollectedSignals,
  clientGeoHint: ClientGeoHint | null,
  hardwareFingerprint: string,
  browserFingerprint: string,
  cpuArchitecture: string,
  audioUsableForIdentity = true
): Record<string, unknown> {
  const ua = normalizeIdentity({
    userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
    platform: typeof navigator !== 'undefined' ? navigator.platform : '',
    maxTouchPoints: typeof navigator !== 'undefined' ? navigator.maxTouchPoints : 0,
  });
  const screen = signals.systemEntropy.screen;
  const media = signals.systemEntropy.mediaDeviceCounts;
  const gpu = signals.webglGpuIdentity;
  const timezoneName = signals.systemEntropy.timezone ?? '';
  const timezoneOffset = signals.systemEntropy.timezoneOffset ?? 0;
  const gpuVendor = signals.webglBasics.vendorUnmasked ?? signals.webglBasics.vendor ?? '';
  const gpuRenderer =
    signals.webglBasics.rendererUnmasked ?? signals.webglBasics.renderer ?? '';
  const canvasHash = hashStrings([signals.canvas.geometry, signals.canvas.text]);
  const webglHash = hashStrings([
    signals.webglExtensions.extensions ?? '',
    signals.webglExtensions.parameters ?? '',
    signals.webglExtensions.shaderPrecisions ?? '',
  ]);
  // A noisy/instrumented audio probe is excluded from identity anchors. The exact stable
  // float survives byte-for-byte via `audioAnchorValue`; no rounding is ever applied.
  const audioSum = audioUsableForIdentity
    ? audioAnchorValue(signals.audio.sum as number)
    : null;
  const audioHash = audioUsableForIdentity
    ? hashStrings([String(audioSum ?? ''), String(signals.audio.audioBaseLatency ?? '')])
    : '';
  const emojiRectHash = hashStrings([
    String(signals.emoji.width ?? ''),
    String(signals.emoji.height ?? ''),
    String(signals.emoji.x ?? ''),
    String(signals.emoji.y ?? ''),
  ]);
  const mediaKinds = [
    (media.audioinput ?? 0) > 0 ? 'audioinput' : '',
    (media.audiooutput ?? 0) > 0 ? 'audiooutput' : '',
    (media.videoinput ?? 0) > 0 ? 'videoinput' : '',
  ].filter(Boolean);
  const languages =
    typeof navigator !== 'undefined'
      ? Array.from(new Set([navigator.language, ...(navigator.languages || [])]))
          .filter((value): value is string => typeof value === 'string' && value.length > 0)
          .slice(0, 10)
      : [];
  const browserMajor = Number.parseInt(ua.browser_major_version, 10);
  const osVersionMajor = Number.parseInt(ua.os_version, 10);

  return {
    hardwareFingerprint,
    browserFingerprint,
    browser: { family: ua.browser_name, major: ua.browser_major_version },
    os: { family: ua.os },
    net: { asn: clientGeoHint?.asn ?? null },
    languages,
    screen: {
      width: screen.width,
      height: screen.height,
      dpr: screen.pixelRatio ?? 1,
      colorDepth: screen.colorDepth,
      // No `touch` here: maxTouchPoints is volatile capability context. It must not enter the
      // identity profile (simhash512 / 6-mode matcher / block keys), or a touch-screen toggle
      // would split the visitor into a new identity.
    },
    timezone: timezoneName,
    timezoneSignals: { name: timezoneName, offsetMinutes: timezoneOffset },
    gpu: {
      vendor: gpuVendor,
      renderer: gpuRenderer,
      normalizedGpu: gpu.normalizedGpu ?? '',
      invariantLimitsHash: gpu.invariantLimits
        ? hashStrings([JSON.stringify(gpu.invariantLimits)])
        : '',
    },
    cpu: {
      arch: cpuArchitecture,
      architecture: cpuArchitecture,
      cores: signals.systemEntropy.hardwareConcurrency,
      memoryGb: signals.systemEntropy.deviceMemory,
      osFamily: ua.os,
    },
    fonts: {
      count: signals.fonts.installed.length,
      list: signals.fonts.installed,
      hash: signals.fonts.fontHash,
      platformClass: signals.fonts.platformClassGuess,
    },
    mediaDevices: {
      audioIn: media.audioinput,
      audioOut: media.audiooutput,
      video: media.videoinput,
      count: (media.audioinput ?? 0) + (media.audiooutput ?? 0) + (media.videoinput ?? 0),
      kinds: mediaKinds,
    },
    canvas: {
      geometry: signals.canvas.geometry,
      text: signals.canvas.text,
      stabilized: signals.canvasNoise.stabilizedGeometryHash ?? '',
      hash: canvasHash,
    },
    webgl: {
      extensionsHash: signals.webglExtensions.extensions ?? '',
      paramsHash: signals.webglExtensions.parameters ?? '',
      shaderPrecisionHash: signals.webglExtensions.shaderPrecisions ?? '',
      extensionsList: signals.webglExtensions.supportedExtensions,
      hash: webglHash,
      vendor: gpuVendor,
      renderer: gpuRenderer,
    },
    audio: {
      // `null` / empty hash for noisy audio: the raw float must never mint a new identity.
      sum: audioSum,
      baseLatency: audioUsableForIdentity ? signals.audio.audioBaseLatency : null,
      hash: audioHash,
      usableForIdentity: audioUsableForIdentity,
    },
    fontPrefs: {
      widths: signals.fontPreferences.widths,
      emojiRectHash,
      hash: hashStrings([JSON.stringify(signals.fontPreferences.widths), emojiRectHash]),
      families: [],
    },
    misc: {
      mathHash: signals.math.mathHash,
      errorStackHash: signals.math.errorStackHash,
      // Preserved as resolver evidence only — never used to set the automation verdict.
      canvasNoise: signals.canvasNoise.classification,
      canvasNoiseFlags: signals.canvasNoise.flags,
      automationReasonIds: signals.automation.reasonIds,
    },
    versions: {
      browserFamily: ua.browser_name,
      browserMajor: Number.isFinite(browserMajor) ? browserMajor : 0,
      osVersionMajor: Number.isFinite(osVersionMajor) ? osVersionMajor : 0,
    },
  };
}

/**
 * Deployable WebGPU entropy slice: static `adapter.info`, device features and four limit
 * counters, plus timestamp-query availability. Bounded and additive — no atomic-contention /
 * DrawnApart timing identity (that research path is unstable and is deliberately omitted).
 * Called only AFTER the canvas/WebGL probes have finished, because WebGL can perturb canvas.
 * Never throws; a missing adapter or a timeout yields `null` rather than fabricated numbers.
 */
interface WebGpuEntropyTelemetry {
  available: boolean;
  info?: { vendor: string; architecture: string; device: string; description: string };
  features?: string[];
  /** Only counters the device actually reported — never zero-filled placeholders. */
  limits?: Partial<
    Record<
      | 'maxComputeWorkgroupSizeX'
      | 'maxComputeWorkgroupSizeY'
      | 'maxComputeWorkgroupSizeZ'
      | 'maxComputeWorkgroupsPerDimension',
      number
    >
  >;
  timestamp_query?: boolean;
}

async function collectWebGpuEntropy(): Promise<WebGpuEntropyTelemetry | null> {
  if (typeof navigator === 'undefined') return null;
  const gpu = (navigator as unknown as {
    gpu?: {
      requestAdapter?: () => Promise<{
        info?: {
          vendor?: string;
          architecture?: string;
          device?: string;
          description?: string;
        } | null;
        requestDevice?: () => Promise<{
          features?: unknown;
          limits?: unknown;
        }>;
      } | null>;
    };
  }).gpu;
  if (!gpu || typeof gpu.requestAdapter !== 'function') return null;

  const WEBGPU_BUDGET_MS = 250;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), WEBGPU_BUDGET_MS);
  });
  try {
    return await Promise.race([
      (async (): Promise<WebGpuEntropyTelemetry | null> => {
        try {
          const adapter = await gpu.requestAdapter?.();
          if (!adapter || typeof adapter.requestDevice !== 'function') return null;
          const device = await adapter.requestDevice();
          const result: WebGpuEntropyTelemetry = { available: true };
          try {
            const info = adapter.info;
            if (info && typeof info === 'object') {
              result.info = {
                vendor: typeof info.vendor === 'string' ? info.vendor : '',
                architecture: typeof info.architecture === 'string' ? info.architecture : '',
                device: typeof info.device === 'string' ? info.device : '',
                description: typeof info.description === 'string' ? info.description : '',
              };
            }
          } catch {
            // Adapter info is often empty/restricted; omit rather than guess.
          }
          try {
            const features = device.features;
            const list =
              features && typeof (features as Iterable<string>)[Symbol.iterator] === 'function'
                ? Array.from(features as Iterable<string>)
                    .filter((name): name is string => typeof name === 'string')
                    .sort()
                : [];
            if (list.length > 0) result.features = list;
            result.timestamp_query =
              typeof (features as { has?: (name: string) => boolean })?.has === 'function'
                ? Boolean((features as { has: (name: string) => boolean }).has('timestamp-query'))
                : list.includes('timestamp-query');
          } catch {
            // Feature enumeration unavailable — omit both fields.
          }
          try {
            const raw = (device.limits ?? {}) as Record<string, unknown>;
            const limits: NonNullable<WebGpuEntropyTelemetry['limits']> = {};
            for (const key of [
              'maxComputeWorkgroupSizeX',
              'maxComputeWorkgroupSizeY',
              'maxComputeWorkgroupSizeZ',
              'maxComputeWorkgroupsPerDimension',
            ] as const) {
              const value = raw[key];
              if (typeof value === 'number' && Number.isFinite(value)) limits[key] = value;
            }
            if (Object.keys(limits).length > 0) result.limits = limits;
          } catch {
            // Limit enumeration unavailable — omit.
          }
          return result;
        } catch {
          return null;
        }
      })(),
      deadline,
    ]);
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Additive worker-scope triangulation. ServiceWorker and SharedWorker scopes need an active
 * registration / owned script that this collector does not have, so they are abstained from;
 * a short-lived same-origin Blob DedicatedWorker is the bounded fallback. `brands` is the only
 * STRONG field; userAgent, platform, languages and hardwareConcurrency are SOFT (0.5) and
 * `language`/`languages` are never counted as a hard contradiction (Chrome legitimately switches
 * engine language). Purely informational — no verdict or risk input.
 */
interface WorkerTriangulationTelemetry {
  available: boolean;
  strong: boolean;
  soft: boolean;
  strong_fields: string[];
  soft_fields: string[];
  /**
   * C1 dedicated-Worker variant (`cdp.runtime.enable.worker`): true only when the worker's
   * uncaught `__cdp_probe_worker__` ReferenceError reported an EMPTY script URL — the same
   * Runtime.enable tell as the window probe, observed in the worker realm. false = the
   * error was seen with a normal source or never surfaced (mirrors the window probe's
   * safety-timeout "not flagged"); null = worker blocked, deadline hit, or the result
   * message never arrived (inconclusive). Weight 0, corroborating only.
   */
  cdpRuntimeEnable: boolean | null;
}

async function collectWorkerTriangulation(): Promise<WorkerTriangulationTelemetry | null> {
  if (
    typeof Worker === 'undefined' ||
    typeof navigator === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    return null;
  }
  const source = [
    'self.onmessage=function(){var n=navigator,u=n.userAgentData;',
    'self.postMessage({',
    'userAgent:n.userAgent||"",',
    'platform:n.platform||"",',
    'hardwareConcurrency:(typeof n.hardwareConcurrency==="number"?n.hardwareConcurrency:null),',
    'deviceMemory:(typeof n.deviceMemory==="number"?n.deviceMemory:null),',
    'brands:(u&&Array.isArray(u.brands))?u.brands.map(function(b){return b.brand;}):[],',
    'languages:Array.isArray(n.languages)?n.languages.slice():[]',
    '});',
    // C1 dedicated-Worker rerun. Mirrors the window probe exactly: a temporary error
    // handler, `eval` of the probe token on a zero timer inside a swallowing try/catch,
    // and the uncaught-error SOURCE posted back. With CDP Runtime.enable active the
    // exception is attributed to the CDP evaluation realm (empty source); a plain worker
    // reports the blob URL. The handler only claims our own marker so an unrelated
    // worker error still surfaces normally, and an internal safety timer reports
    // "no error" so the main thread can distinguish "checked, not flagged" from
    // "result never arrived".
    'var cdpReported=false;',
    'self.onerror=function(m,s){',
    'if(String(m).indexOf("__cdp_probe_worker__")<0)return false;',
    'cdpReported=true;',
    'self.postMessage({cdpErrorSource:(typeof s==="string"?s:"")});',
    'return true;};',
    'setTimeout(function(){try{eval("__cdp_probe_worker__");}catch(e){}},0);',
    'setTimeout(function(){if(!cdpReported)self.postMessage({cdpErrorSource:null});},100);',
    '};',
  ].join('');

  const compare = (
    data: Record<string, unknown>
  ): Omit<WorkerTriangulationTelemetry, 'cdpRuntimeEnable'> => {
    const strongFields: string[] = [];
    const softFields: string[] = [];
    const windowNav = navigator as unknown as Record<string, unknown>;
    const uaData = (navigator as unknown as {
      userAgentData?: { brands?: Array<{ brand?: string }> };
    }).userAgentData;
    const windowBrands = (uaData?.brands ?? [])
      .map((entry) => entry.brand)
      .filter((brand): brand is string => typeof brand === 'string')
      .sort();
    const workerBrands = Array.isArray(data.brands)
      ? (data.brands as unknown[]).filter((b): b is string => typeof b === 'string').sort()
      : [];
    if (
      windowBrands.length > 0 &&
      workerBrands.length > 0 &&
      JSON.stringify(windowBrands) !== JSON.stringify(workerBrands)
    ) {
      strongFields.push('brands');
    }
    // UserAgent / platform / languages / hardwareConcurrency / deviceMemory are SOFT only.
    // Language / languages are deliberately excluded from hard contradictions.
    for (const field of ['userAgent', 'platform', 'languages', 'hardwareConcurrency', 'deviceMemory']) {
      const workerValue = data[field];
      const windowValue = windowNav[field];
      if (typeof workerValue === 'string' && typeof windowValue === 'string' && workerValue !== windowValue) {
        softFields.push(field);
      } else if (typeof workerValue === 'number' && typeof windowValue === 'number' && workerValue !== windowValue) {
        softFields.push(field);
      }
    }
    return {
      available: true,
      strong: strongFields.length > 0,
      soft: softFields.length > 0,
      strong_fields: strongFields,
      soft_fields: softFields,
    };
  };

  let url: string | null = null;
  let worker: Worker | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
    const blobWorker = new Worker(url);
    worker = blobWorker;
    // Two worker messages are expected: the navigator telemetry and the C1 uncaught-error
    // source. The race settles when both arrived, at the deadline (partial telemetry
    // preserved, missing C1 result degrading to null), or never after an escaped error.
    let triangulation: Omit<WorkerTriangulationTelemetry, 'cdpRuntimeEnable'> | null = null;
    let cdpErrorSource: string | null | undefined; // undefined = result not yet reported
    const finalize = (): WorkerTriangulationTelemetry | null => {
      if (!triangulation) return null;
      return {
        ...triangulation,
        cdpRuntimeEnable: cdpErrorSource === undefined ? null : cdpErrorSource === '',
      };
    };
    const settled = new Promise<WorkerTriangulationTelemetry | null>((resolve) => {
      blobWorker.onmessage = (event: MessageEvent) => {
        const data = event.data;
        if (!data || typeof data !== 'object') return;
        const record = data as Record<string, unknown>;
        if ('cdpErrorSource' in record) {
          // The worker reported its uncaught-error source (or "none" as null).
          cdpErrorSource = typeof record.cdpErrorSource === 'string' ? record.cdpErrorSource : null;
        } else {
          triangulation = compare(record);
        }
        if (triangulation && cdpErrorSource !== undefined) resolve(finalize());
      };
      // An error that escaped the worker's own handler means the probe is unreliable —
      // abstain entirely rather than trust a partial result.
      blobWorker.onerror = () => resolve(null);
      blobWorker.postMessage('probe');
    });
    const deadline = new Promise<WorkerTriangulationTelemetry | null>((resolve) => {
      timer = setTimeout(() => resolve(finalize()), 200);
    });
    return await Promise.race([settled, deadline]);
  } catch {
    // Workers unavailable / blocked — abstain.
    return null;
  } finally {
    if (timer) clearTimeout(timer);
    try {
      worker?.terminate();
    } catch {
      // Already terminated.
    }
    if (url) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // Ignore.
      }
    }
  }
}

/**
 * ActiveText is a Chrome >= 138 light-scheme signal: Windows resolves `ActiveText` to
 * rgb(0,102,204), Linux/macOS to rgb(255,0,0). Forced-colors and dark schemes abstain. A browser
 * claiming Windows but resolving red is only a 0.5 SOFT warning — never a hard verdict.
 */
function collectActiveTextHint(): Record<string, unknown> | null {
  if (typeof document === 'undefined' || typeof window === 'undefined') return null;
  try {
    const matchMedia = typeof window.matchMedia === 'function' ? window.matchMedia.bind(window) : null;
    if (matchMedia?.('(forced-colors: active)').matches) return null;
    if (matchMedia?.('(prefers-color-scheme: dark)').matches) return null;
    const chromeMajor = Number.parseInt(
      (navigator.userAgent.match(/Chrome\/(\d+)/) || [])[1] || '',
      10
    );
    if (!Number.isFinite(chromeMajor) || chromeMajor < 138) return null;
    const probe = document.createElement('span');
    probe.style.cssText = 'forced-color-adjust:none;color:ActiveText;position:absolute;left:-9999px';
    probe.textContent = 'x';
    document.body.appendChild(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    const windowsBlue = /rgb\(\s*0\s*,\s*102\s*,\s*204\s*\)/.test(color);
    const red = /rgb\(\s*255\s*,\s*0\s*,\s*0\s*\)/.test(color);
    const claimsWindows =
      /Windows/i.test(navigator.platform || '') || /Windows NT/i.test(navigator.userAgent || '');
    return {
      supported: true,
      color: color || null,
      windows_blue: windowsBlue,
      ...(claimsWindows && red ? { warning_soft: 0.5 } : {}),
    };
  } catch {
    return null;
  }
}

/**
 * Additive cross-browser incognito CORROBORATION context only. It mirrors facts the verdict has
 * already resolved (engine length, brand, method, IDB/OPFS probes) and documents the deliberate
 * guards — no absolute OPFS threshold, IDB treated as corroborating with fail-open. It never
 * changes `isPrivate`, the persistent-marker veto, confidence or any risk field.
 */
function buildIncognitoCorroboration(incog: IncognitoDetectionResult): Record<string, unknown> {
  const engineLength = getEngineErrorLength();
  const engineFamily =
    engineLength === 51
      ? 'v8'
      : engineLength === 25
      ? 'spidermonkey'
      : engineLength === 43 || engineLength === 44
      ? 'jsc'
      : 'unknown';
  let brand: 'brave' | 'edge' | 'opera' | 'chrome' | 'unknown' = 'unknown';
  if (engineFamily === 'v8') {
    try {
      const nav = navigator as unknown as {
        brave?: { isBrave?: unknown };
        userAgent?: string;
      };
      if (nav.brave && typeof nav.brave.isBrave === 'function') brand = 'brave';
      else if (/Edg\//i.test(nav.userAgent || '')) brand = 'edge';
      else if (/OPR\//i.test(nav.userAgent || '')) brand = 'opera';
      else brand = 'chrome';
    } catch {
      brand = 'unknown';
    }
  }
  return {
    engine_family: engineFamily,
    brand,
    method: incog.method,
    confidence: incog.confidence,
    idb_durability_ratio: incog.idbDurabilityRatio,
    opfs_flush_ms: incog.opfsFlushMs,
    // Documented resolver guards — informational facts, never decision inputs.
    opfs_absolute_threshold_used: false,
    idb_corroborating_only: true,
  };
}

export async function identifyCurrentVisitor(options?: {
  manualRefresh?: boolean;
}): Promise<IntelVisitorResponse> {
  if (inFlightRequest && !options?.manualRefresh) {
    return inFlightRequest;
  }

  const execute = async (): Promise<IntelVisitorResponse> => {
    // One flag snapshot and one UA-CH contradiction snapshot per identify call. Neither
    // telemetry latch nor a stale observation can leak into a manual refresh.
    const sharedProbesEnabled = isSharedProbesEnabled();
    const uaChSnapshot = newUaChContradictionSnapshot();
    activeUaChContradiction = uaChSnapshot;
    if (options?.manualRefresh) invalidateSharedProbeCache();
    const [browserDevice, clientGeoHint, clientHints, grantedGeolocation] = await Promise.all([
      collectBrowserDeviceInfo(sharedProbesEnabled, uaChSnapshot),
      collectClientGeoHint(),
      collectClientHints(uaChSnapshot),
      collectGrantedGeolocation(),
    ]);
    const stored = getFirstPartyStorage();
    // The legacy hardware probe and the new tri-layer collectors run concurrently, so the
    // added wall-clock cost is the slower of the two — never the sum. Both are total.
    const browserCanvasHints = buildBrowserCanvasHints(
      typeof navigator !== 'undefined' ? navigator.userAgent || '' : '',
      browserDevice.browser
    );
    const [hardwareSignals, collectedSignals, storedIdentity] = await Promise.all([
      collectHardwareSignals(browserDevice, sharedProbesEnabled),
      collectAllSignals({ timeouts: 1200, browserHints: browserCanvasHints }).catch(() => null),
      loadStoredIdentity().catch(() => ({ identity: null, sources: [], storage_healed: false })),
    ]);
    const identitySessionId = getSessionId().sessionId;
    const securitySignals = await evaluateSecuritySignals(
      browserDevice,
      hardwareSignals,
      clientGeoHint,
      Boolean(stored.visitorId && stored.visitorToken),
      { uaChContradiction: uaChSnapshot }
    );

    const pageLoadId = options?.manualRefresh
      ? 'manual_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8)
      : CURRENT_PAGE_LOAD_ID;

    // Module-cached / session-locked: this is the same verdict that started at module load.
    // Do not re-veto with `stored.visitorId/visitorToken`: those are written by the first
    // identify into first-party storage and would flip the answer on the next reload. The
    // persistent-marker veto was already folded into the lock when it was first computed.
    const incog = await detectIncognitoMode();
    const incognitoVerified = incog.isPrivate;
    // Recompute the diagnostics flag at emit time: a verdict computed under ?intelDiag=1
    // must not publish diagnostics once the flag is switched off.
    const emittedDiagnostics = diagnosticsForEmission(incog);

    // Phase 4 — sealed request envelope: one-time nonce + SHA-256 over the canonical
    // string the server recomputes. Crypto failures degrade to an empty signature
    // (unverifiable) instead of throwing.
    const envelopeTimestamp = Date.now();
    const envelopeNonce = generateEnvelopeNonce();
    const envelopeUserAgent = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
    const envelopePlatform = typeof navigator !== 'undefined' ? navigator.platform || '' : '';
    const envelopeScreenResolution = browserDevice.screenResolution || '';
    const envelopeTimezone = browserDevice.timezone || '';
    const envelopeCanonical = `INTEL_ENVELOPE_V1|${envelopeTimestamp}|${envelopeNonce}|${hardwareSignals.hardwareId}|${envelopeUserAgent}|${envelopePlatform}|${envelopeScreenResolution}|${envelopeTimezone}`;
    const envelopeSignature = await sha256EnvelopeSignature(envelopeCanonical);
    const securityEnvelope: SecurityEnvelope = {
      timestamp: envelopeTimestamp,
      nonce: envelopeNonce,
      signature: envelopeSignature,
      userAgent: envelopeUserAgent,
      platform: envelopePlatform,
      screenResolution: envelopeScreenResolution,
      timezone: envelopeTimezone,
      protocol: 'INTEL_ENVELOPE_V1',
    };

    // Tri-layer fingerprints: deterministic hashes over the hardware-only and browser-only
    // signal families. The server resolver indexes on these; the canonical visitorId /
    // hardwareId above are untouched.
    // Touch capability (navigator.maxTouchPoints / ontouchstart) is volatile context, not a
    // stable hardware anchor. computeHardwareFingerprint() folds the whole `screen` family into
    // the device digest, so neutralize maxTouchPoints at the call site: toggling touch must not
    // split the visitor. The raw value is still available as capability context (device
    // detection, emulator evidence, event JSON `touch_start`); it is simply excluded from the
    // identity hash and the identity profile.
    const identityHardwareFingerprint = collectedSignals
      ? computeHardwareFingerprint({
          ...collectedSignals,
          systemEntropy: {
            ...collectedSignals.systemEntropy,
            // DST / travel changes the raw minute offset. It stays as context in the payload
            // but is neutralised here so it can never split the stable hardware identity.
            timezoneOffset: null,
            screen: { ...collectedSignals.systemEntropy.screen, maxTouchPoints: null },
          },
        })
      : hardwareSignals.hardwareId;
    const identityBrowserFingerprint = collectedSignals
      ? computeBrowserFingerprint({
          ...collectedSignals,
          systemEntropy: {
            ...collectedSignals.systemEntropy,
            // Storage usage churns with every cache/write; it is context, never a digest input.
            // The quota figure is retained as low-volatility context.
            storageQuota: collectedSignals.systemEntropy.storageQuota
              ? {
                  usage: null,
                  quota: collectedSignals.systemEntropy.storageQuota.quota,
                }
              : null,
          },
        })
      : hardwareSignals.canvasHash;
    const identityProfile = collectedSignals
      ? buildIdentityProfile(
          collectedSignals,
          clientGeoHint,
          identityHardwareFingerprint,
          identityBrowserFingerprint,
          hardwareSignals.architecture,
          hardwareSignals.audioUsableForIdentity !== false
        )
      : null;

    // Additive entropy telemetry — re-emitted verbatim from probes that already ran. No hash is
    // recomputed and no risk is re-derived. The WebGPU slice runs only here, AFTER canvas/WebGL
    // (WebGL can perturb canvas), is bounded to 250 ms, and is the static deployable slice only.
    const webGpuEntropy = await collectWebGpuEntropy();
    const workerTriangulation = await collectWorkerTriangulation();
    const activeText = collectActiveTextHint();
    // C1 dedicated-Worker variant (`cdp.runtime.enable.worker`): the empty-source
    // uncaught-error tell observed inside the Blob Worker realm. It joins the published
    // reason ids below as weight-0 developer_tools telemetry (the `cdp.` prefix rule and
    // the exact DEVELOPER_TOOLS entries in verdict.ts / botVerifier.ts both classify it
    // so) — corroborating evidence only, never a verdict on its own.
    const workerCdpReasonIds =
      workerTriangulation?.cdpRuntimeEnable === true ? ['cdp.runtime.enable.worker'] : [];
    const additiveEntropy = collectedSignals
      ? {
          fontPreferences: {
            widths: collectedSignals.fontPreferences.widths,
            widthsExactIntegers: collectedSignals.fontPreferences.widthsExactIntegers,
          },
          emoji: {
            font: collectedSignals.emoji.font,
            width: collectedSignals.emoji.width,
            height: collectedSignals.emoji.height,
            x: collectedSignals.emoji.x,
            y: collectedSignals.emoji.y,
          },
          webglShaderPrecisionHash: collectedSignals.webglExtensions.shaderPrecisions,
          webglLimits: collectedSignals.webglGpuIdentity.invariantLimits,
          webgpu: webGpuEntropy,
          workerTriangulation,
          activeText,
          canvas: {
            geometry: collectedSignals.canvas.geometry,
            text: collectedSignals.canvas.text,
            noise: collectedSignals.canvasNoise.classification,
            flags: collectedSignals.canvasNoise.flags,
          },
          audio: {
            // The already-rendered float is mirrored verbatim; it is never re-derived here.
            sum: collectedSignals.audio.sum,
            baseLatency: collectedSignals.audio.audioBaseLatency,
            code: collectedSignals.audio.code,
          },
          screen: collectedSignals.systemEntropy.screen,
          colorGamut: hardwareSignals.colorGamut,
          hdrSupported: hardwareSignals.hdrSupported,
        }
      : null;
    // Additive timing — emitted ONLY from timings the orchestrator actually recorded. A skipped
    // or timed-out collector produces no fabricated number.
    const recordedTimings = collectedSignals?.meta?.timingsMs;
    const recordedTotalDuration = collectedSignals?.meta?.totalDurationMs ?? null;
    const loadGetTiming =
      recordedTimings && typeof recordedTimings === 'object' && Object.keys(recordedTimings).length > 0
        ? {
            source: 'signals.meta',
            timings_ms: recordedTimings,
            ...(typeof recordedTotalDuration === 'number' && Number.isFinite(recordedTotalDuration)
              ? { total_duration_ms: recordedTotalDuration }
              : {}),
          }
        : null;
    // Additive, flag-gated timing shadow. Computed ONLY when diagnostics are on: the default
    // path calls no helper, reads no clock and allocates no shadow object. `load_get_timing`
    // above is built from the same recorded timings and is left byte-for-byte untouched.
    const timingShadow = emittedDiagnostics ? buildTimingShadow(recordedTimings) : undefined;

    // Additive, flag-gated FJS-v5 parity snapshot. Pure and descriptive only: it reads the
    // already-collected signal objects and never probes, hashes into an identity, or scores.
    const fjsV5ParityShadow = emittedDiagnostics
      ? buildFjsV5ParitySnapshot({
          fonts: collectedSignals?.fonts,
          fontPreferences: collectedSignals?.fontPreferences,
          emoji: collectedSignals?.emoji,
          math: collectedSignals?.math,
          location: clientGeoHint,
        })
      : undefined;

    // Fresh, post-interaction corroboration on EVERY identify payload — never a value
    // cached at page load. Mirrored at top level for the server verdict state machine and
    // inspector telemetry as well as inside `securitySignals`.
    const freshHuman = measureHumanCorroboration(hardwareSignals.gpuRenderer);
    const freshInteractionEvidence = getInteractionEvidence();
    // Domain-separated stability key for the (visitor_id, hardware_id) pair. It is derived
    // ONLY from durable identity anchors — never from bot, audio, privacy or score inputs —
    // so a confidence tier keyed by it cannot move when volatile probes change.
    const confidenceStabilityKey = (
      await sha256Hex(
        `INTEL_CONFIDENCE_STABILITY_V1|${stored.visitorId ?? ''}|${hardwareSignals.hardwareId}`
      )
    ).slice(0, 16);
    // Additive, browser-fix-only proximity. IP city is deliberately never passed here.
    const proximityField = grantedGeolocation.hexProximity
      ? proximityBodyField({
          proximity: grantedGeolocation.hexProximity,
          reason: 'ok',
        })
      : undefined;

    const response = await fetch('/api/visitor/identify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-intel-signature': envelopeSignature,
        'x-intel-nonce': envelopeNonce,
        'x-intel-timestamp': String(envelopeTimestamp),
      },
      credentials: 'same-origin',
      body: JSON.stringify({
        pageLoadId,
        storedVisitorId: stored.visitorId,
        storedVisitorToken: stored.visitorToken,
        clientSessionId: stored.sessionId,
        clientHistoryBackup: stored.historyBackup,
        browserDevice,
        hardwareSignals,
        securitySignals,
        // The flag-gated diagnostic mirror is emitted once, here, additively.
        ...(emittedDiagnostics ? { diagnostics: emittedDiagnostics } : {}),
        identityProfile,
        // Additive entropy/timing mirrors — informational only, never a verdict or rank input.
        ...(additiveEntropy ? { entropyTelemetry: additiveEntropy } : {}),
        ...(loadGetTiming ? { load_get_timing: loadGetTiming } : {}),
        // Additive, flag-gated timing shadow — present ONLY under intelDiag=1 or the session
        // flag. No verdict, rank, digest or scoring path ever reads this field.
        ...(timingShadow ? { timing_shadow: timingShadow } : {}),
        ...(fjsV5ParityShadow
          ? { fjs_v5_parity_shadow: fjsV5ParityShadow }
          : {}),
        hardwareFingerprint: identityHardwareFingerprint,
        browserFingerprint: identityBrowserFingerprint,
        sessionId: stored.sessionId || identitySessionId,
        storageHealed: storedIdentity.storage_healed,
        clientGeoHint,
        // High-entropy UA-CH values; the server's own `Sec-CH-UA*` headers outrank them.
        clientHints,
        securityEnvelope,
        /* Additive provenance (Tranche 0-1). Mirrors the security-signals copy so either
           payload path can consume it. Electron is reported as `runtime: 'electron'`, never
           as Chromium; the GPU observation is a four-state bucket, not a VM verdict. */
        runtime: securitySignals.runtime,
        host_app: securitySignals.host_app,
        client_type: securitySignals.client_type,
        gpuObservation: securitySignals.gpuObservation,
        gpu_truth_state: securitySignals.gpu_truth_state,
        gpu_answer_unreliable: securitySignals.gpu_answer_unreliable,
        gpu_honesty_labels: securitySignals.gpu_honesty_labels,
        gpu_surface_divergence: securitySignals.gpu_surface_divergence,
        audio_stability_class: securitySignals.audio_stability_class,
        media_preferences: securitySignals.media_preferences,
        active_cdp_inspection: securitySignals.active_cdp_inspection,
        confidence_stability_key: confidenceStabilityKey,
        // Permission-gated browser geolocation. Never IP-city proximity.
        geolocationPermission: grantedGeolocation.geolocationPermission,
        grantedGeolocation: grantedGeolocation.grantedGeolocation,
        geolocationAccuracyM: grantedGeolocation.geolocationAccuracyM,
        accuracy_m: grantedGeolocation.geolocationAccuracyM,
        ...(proximityField ?? {}),
        browserTimezone: securitySignals.browserTimezone,
        // Additive, informational privacy/stealth telemetry mirrored from securitySignals.
        privacy_settings: securitySignals.privacy_settings,
        privacy_hardened: securitySignals.privacy_hardened,
        privacy_signature_ids: securitySignals.privacy_signature_ids,
        stealth_signal_ids: securitySignals.stealth_signal_ids,
        /* Zero-PII motion attestation (mirrored from securitySignals). The block contains
           ONLY rounded scalar aggregates — no coordinates, no timestamps, no key values,
           no raw event/point arrays ever reach serialization here (see
           buildKinematicsPayload for the invariant). Additive, informational. */
        kinematics: securitySignals.kinematics,
        // Volatile values are kept as CONTEXT only — never folded into a digest or identity key.
        // The raw browser UTC offset also stays in `rawDeviceAttributes.timezone_offset`.
        storageQuotaContext: collectedSignals?.systemEntropy.storageQuota ?? null,
        cdpReasonIds: [...securitySignals.cdpReasonIds, ...workerCdpReasonIds],
        inspectorSignals: {
          // Only STRONG two-probe CDP proof may claim an attached bridge. The weak
          // Error.prototype.name preview is telemetry in `inspectorProbes` only.
          cdpAttached: securitySignals.cdpAttached,
          devtoolsActiveVerified: false,
          viewportContractionNormalized: false,
        },
        // Fresh interaction evidence / human corroboration (recomputed above on every call).
        humanCorroboration: securitySignals.isBot ? 0 : freshHuman.score,
        humanCorroborationChecks: freshHuman.checks,
        interactionEvidence: freshInteractionEvidence,
        inspectorProbes: { ...inspectorProbes },
        // Top-level mirrors so no server-side spelling path can miss the verdict.
        // All aliases derive from the same authoritative session lock; `incognito` is
        // forced false whenever the stable confidence is 'low'.
        incognito: incognitoVerified,
        isIncognito: incognitoVerified,
        isPrivate: incognitoVerified,
        incognitoLikely: incognitoVerified,
        privateMode: incognitoVerified,
        incognitoMethod: incog.method,
        // Additive cross-browser corroboration context — never a verdict or risk input.
        incognitoCorroboration: buildIncognitoCorroboration(incog),
        // 'high' for a genuine incognito verdict (the decisive storage-denial gate);
        // 'low' verdicts are always emitted as false above.
        incognitoConfidence: incog.confidence,
        idbDurabilityRatio: incog.idbDurabilityRatio,
        opfsFlushMs: incog.opfsFlushMs,
        // Additive, flag-gated diagnostics — absent unless intelDiag=1 or the session
        // key is set NOW. Never consumed by any verdict or risk path.
        ...(emittedDiagnostics ? { diagnostics: emittedDiagnostics } : {}),
      }),
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      throw new Error(errBody.error || `Request failed with status ${response.status}`);
    }

    const data = (await response.json()) as IntelVisitorResponse;
    saveFirstPartyStorage(
      data.visitorId,
      data.visitorToken,
      data.statistics.currentSessionId,
      data.historyBackup
    );
    // Waterfall heal: mirror the server-issued canonical identity into IndexedDB + the
    // non-HttpOnly client cookie, so an evicted localStorage still recovers it next visit.
    await persistIdentity({
      visitor_id: data.visitorId,
      hardware_fingerprint: identityHardwareFingerprint,
      browser_fingerprint: identityBrowserFingerprint,
      created_at: new Date().toISOString(),
    }).catch(() => false);
    return data;
  };

  inFlightRequest = execute().finally(() => {
    inFlightRequest = null;
  });

  return inFlightRequest;
}

// Start the storage-physics probe as soon as the module loads — before App mounts, so the
// main-thread timing is not skewed by the first paint and initial network activity.
if (typeof window !== 'undefined' && typeof indexedDB !== 'undefined') {
  void detectIncognitoMode().catch(() => undefined);
}
