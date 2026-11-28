/**
 * Signal orchestrator — runs every collector under a per-collector timeout
 * (never throws, always returns CollectedSignals) and computes the tri-layer
 * digests:
 *
 *   - hardware fingerprint: ONLY hardware-bound families. Stable across
 *     Chrome/Safari/Firefox/Brave on the same machine ("Benny the Doorman"
 *     hardware-vs-engine tagging): webgl_gpu_identity, timezone, fonts,
 *     media_devices — 4 hardware families. Re-basis v2 removed the spoofable
 *     platform + architecture families (navigator.hardwareConcurrency,
 *     deviceMemory, platform getters) and screen width/height from the
 *     hardware digest and every SimHash input.
 *   - browser fingerprint: all engine-bound families (what the engine does,
 *     not what the hardware is): audio, audio_base_latency, canvas,
 *     webgl_params/extensions/precisions, font_preferences, emoji (css_probe
 *     analog), math, error_stack_engine, speech_voices, storage_quota,
 *     apple_pay, screen_frame — the ~20 engine families.
 *
 * Note: the blueprint folds screen geometry into the hardware digest (Benny
 * tags `screen` as engine-bound); the re-basis keeps only display capability
 * (colorDepth/pixelRatio/maxTouchPoints) there and documents the divergence.
 * UA strings never leave the client — only the digests do.
 */

import { getCanvasFingerprint } from './canvas';
import { classifyCanvasNoise } from './canvasClassifier';
import { collectFontSignals } from './fonts';
import { collectFontPreferenceSignals } from './fontPreferences';
import { collectEmojiSignals } from './emoji';
import { getWebglBasics, getWebglExtensions, getWebglGpuIdentity } from './webgl';
import { collectAudioSignals, collectAudioBaseLatency } from './audio';
import { collectMathSignals } from './math';
import { collectSystemEntropySignals } from './systemEntropy';
import { collectAutomationSignals, startKinematicsTracker } from './automation';
import { stableHash32, stableStringify, errorMessage } from './hash';
import { loadSources, type Component, type MaybePromise, type Source } from './loader';
import type {
  AudioSignals,
  AutomationSignals,
  BrowserCanvasHints,
  CanvasNoiseReport,
  CanvasSignals,
  CollectedSignals,
  EmojiSignals,
  FontPreferenceSignals,
  FontSignals,
  KinematicsTracker,
  MathSignals,
  SystemEntropySignals,
  WebglBasics,
  WebglExtensions,
  WebglGpuIdentity,
} from './types';

export const DEFAULT_TIMEOUT_MS = 1500;

export interface CollectAllOptions {
  /** Per-collector wall-clock budget in ms (default 1500). */
  timeouts?: number;
  /** Native-farbling hints for the canvas noise classifier. */
  browserHints?: BrowserCanvasHints;
  /** Sec-CH-UA brand list (server header) for the S7 headless mismatch probe. */
  secChBrands?: string[];
}

function nowMs(): number {
  try {
    return performance.now();
  } catch {
    return Date.now();
  }
}

interface Timings {
  record: Record<string, number>;
}

/** Runs a collector under a timeout; on timeout or error returns a fallback
 * payload annotated with the failure reason. Never rejects. */
async function withTimeout<T>(
  name: string,
  timings: Timings,
  task: () => T | Promise<T>,
  timeoutMs: number,
  fallbackFactory: () => T
): Promise<T> {
  const started = nowMs();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const result = await Promise.race([
      Promise.resolve().then(task),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`timeout after ${timeoutMs}ms`)), timeoutMs);
      }),
    ]);
    return result;
  } catch (error) {
    const fallback = fallbackFactory();
    const marker = fallback as { error?: string };
    if (!marker.error) marker.error = errorMessage(error);
    return fallback;
  } finally {
    if (timer) clearTimeout(timer);
    timings.record[name] = Math.round(nowMs() - started);
  }
}

// Fallback payloads (typed minimal shapes; error text is added by withTimeout).
const fallbackCanvas = (): CanvasSignals => ({
  winding: null,
  geometry: '',
  text: '',
  geometryUnstable: null,
  textUnstable: null,
  geometryDataUrl: null,
  textDataUrl: null,
});
const fallbackCanvasNoise = (): CanvasNoiseReport => ({
  classification: null,
  maxChannelDelta: null,
  stabilizedGeometryHash: null,
  flags: [],
});
const fallbackFonts = (): FontSignals => ({ installed: [], fontHash: '', platformClassGuess: 'unknown' });
const fallbackFontPreferences = (): FontPreferenceSignals => ({
  widths: { default: null, apple: null, serif: null, sans: null, mono: null, min: null, system: null },
  widthsExactIntegers: false,
});
const fallbackEmoji = (): EmojiSignals => ({
  font: null,
  width: null,
  height: null,
  top: null,
  bottom: null,
  left: null,
  right: null,
  x: null,
  y: null,
});
const fallbackWebglBasics = (): WebglBasics => ({
  version: null,
  vendor: null,
  renderer: null,
  shadingLanguageVersion: null,
  vendorUnmasked: null,
  rendererUnmasked: null,
});
const fallbackWebglExtensions = (): WebglExtensions => ({
  contextAttributes: null,
  parameters: null,
  shaderPrecisions: null,
  extensions: null,
  extensionParameters: null,
  supportedExtensions: [],
  unsupportedExtensions: [],
});
const fallbackWebglGpuIdentity = (): WebglGpuIdentity => ({
  normalizedGpu: null,
  normalizedGpuHash: null,
  invariantLimits: null,
});
const fallbackAudio = (): AudioSignals => ({
  sum: null,
  code: -2,
  audioBaseLatency: null,
  listenerForwardXMaxValue: null,
  biquadGainMaxValue: null,
  compressorAttackDefault: null,
  oscillatorDetuneMax: null,
});
const fallbackMath = (): MathSignals => ({
  values: {},
  mathHash: '',
  errorStackFunctions: [],
  errorStackHash: '',
});
const fallbackSystemEntropy = (): SystemEntropySignals => ({
  timezone: null,
  timezoneOffset: null,
  deviceMemory: null,
  hardwareConcurrency: null,
  screen: { width: null, height: null, colorDepth: null, pixelRatio: null, maxTouchPoints: null },
  mediaDeviceCounts: { audioinput: null, audiooutput: null, videoinput: null },
  storageQuota: null,
  applePayAvailable: null,
  speechVoicesCount: null,
  permissions: { geolocation: null, notifications: null, camera: null, microphone: null },
});
const fallbackAutomation = (): AutomationSignals => ({
  reasonIds: [],
  weakReasonIds: [],
  agentName: null,
  shapes: [],
});

/* -------------------------------------------------------------------------- */
/* Two-phase source path — FingerprintJS v5 `load()` / `getComponents()`       */
/* -------------------------------------------------------------------------- */

/** Shared context handed to every source of one `loadAll()` call. */
export interface SignalSourceOptions {
  /** One shared cache per load; sources may cross-reference values by key. */
  cache: Record<string, unknown>;
  /** Collector options forwarded from `loadAll`. */
  options: CollectAllOptions;
  /** Started at load time so behavior during phase 1 is captured too. */
  kinematics: KinematicsTracker;
}

function flagEnabled(value: unknown): boolean {
  return value === true || value === 'true' || value === 1 || value === '1';
}

/**
 * Reads the `FP_TWO_PHASE_SOURCES` switch (default OFF). A `globalThis` value
 * wins so Node/tsx tests can toggle it; Vite `import.meta.env` is the fallback
 * for browser builds.
 */
export function twoPhaseSourcesEnabled(): boolean {
  const fromGlobal = (globalThis as { FP_TWO_PHASE_SOURCES?: unknown }).FP_TWO_PHASE_SOURCES;
  if (fromGlobal !== undefined) return flagEnabled(fromGlobal);
  try {
    const env = (import.meta as unknown as { env?: Record<string, unknown> }).env;
    if (env) {
      const fromEnv = env.FP_TWO_PHASE_SOURCES ?? env.VITE_FP_TWO_PHASE_SOURCES;
      if (fromEnv !== undefined) return flagEnabled(fromEnv);
    }
  } catch {
    // `import.meta.env` does not exist outside Vite; the global flag is the switch.
  }
  return false;
}

interface CanvasGroup {
  canvas: CanvasSignals;
  noise: CanvasNoiseReport;
}

function cacheValue<T>(ctx: SignalSourceOptions, key: string, value: T): T {
  ctx.cache[key] = value;
  return value;
}

type SourceLoadResult<T> = T | (() => MaybePromise<T>);

/**
 * Runs one maybe-async stage under a wall-clock budget. On timeout/error it
 * resolves to the SAME annotated fallback the legacy `withTimeout` produces
 * (identical factory + identical `error` marker), so a never-settling stage
 * can no longer hang the whole collection.
 */
function raceWithTimeout<T>(
  task: () => MaybePromise<T>,
  timeoutMs: number,
  fallbackFactory: () => T
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`timeout after ${timeoutMs}ms`)), timeoutMs);
  });
  return Promise.race([Promise.resolve().then(task), deadline]).then(
    (value) => {
      if (timer) clearTimeout(timer);
      return value;
    },
    (error: unknown) => {
      if (timer) clearTimeout(timer);
      const fallback = fallbackFactory();
      const marker = fallback as { error?: string };
      if (!marker.error) marker.error = errorMessage(error);
      return fallback;
    }
  );
}

/**
 * Time-bounds BOTH stages of a source without flattening its shape: a final
 * value stays a final value, a second-stage getter stays a getter (now bounded
 * too). The generic timeout lives here in the orchestrator, never in the
 * FingerprintJS-faithful loader primitives.
 */
function withSourceTimeout<TValue>(
  source: Source<SignalSourceOptions, TValue>,
  timeoutMs: number,
  fallbackFactory: () => TValue
): Source<SignalSourceOptions, TValue> {
  return (options: SignalSourceOptions) =>
    raceWithTimeout<SourceLoadResult<TValue>>(
      () => source(options),
      timeoutMs,
      fallbackFactory
    ).then((loadResult) => {
      if (typeof loadResult === 'function') {
        const getter = loadResult as () => MaybePromise<TValue>;
        return () => raceWithTimeout<TValue>(getter, timeoutMs, fallbackFactory);
      }
      return loadResult;
    });
}

/**
 * Built-in sources in FIXED DECLARATION ORDER. Async sources come first so
 * they overlap the synchronous ones; the automation source is two-stage and
 * reads its phase-1 dependencies from the shared cache at get time.
 */
const signalSources = {
  audio: async (): Promise<AudioSignals> => {
    const signals = await collectAudioSignals();
    signals.audioBaseLatency = await collectAudioBaseLatency();
    return signals;
  },
  canvas: (ctx: SignalSourceOptions): CanvasGroup =>
    cacheValue(ctx, 'canvasGroup', (() => {
      const canvas = getCanvasFingerprint();
      const noise = classifyCanvasNoise(canvas, ctx.options.browserHints);
      return { canvas, noise };
    })()),
  fonts: (ctx: SignalSourceOptions): FontSignals => cacheValue(ctx, 'fonts', collectFontSignals()),
  fontPreferences: (ctx: SignalSourceOptions): FontPreferenceSignals =>
    cacheValue(ctx, 'fontPreferences', collectFontPreferenceSignals()),
  emoji: (): EmojiSignals => collectEmojiSignals(),
  webglBasics: (ctx: SignalSourceOptions): WebglBasics => cacheValue(ctx, 'webglBasics', getWebglBasics()),
  webglExtensions: (): WebglExtensions => getWebglExtensions(),
  webglGpuIdentity: (ctx: SignalSourceOptions): WebglGpuIdentity =>
    cacheValue(ctx, 'webglGpuIdentity', getWebglGpuIdentity()),
  math: (): Promise<MathSignals> => collectMathSignals(),
  systemEntropy: (): Promise<SystemEntropySignals> => collectSystemEntropySignals(),
  automation: (ctx: SignalSourceOptions) => async (): Promise<AutomationSignals> => {
    const fonts = ctx.cache.fonts as FontSignals | undefined;
    const fontPreferences = ctx.cache.fontPreferences as FontPreferenceSignals | undefined;
    const webglBasics = ctx.cache.webglBasics as WebglBasics | undefined;
    const webglGpuIdentity = ctx.cache.webglGpuIdentity as WebglGpuIdentity | undefined;
    return collectAutomationSignals({
      fontsInstalled: fonts?.installed,
      fontWidthsExact: fontPreferences?.widthsExactIntegers,
      rendererUnmasked: webglBasics?.rendererUnmasked ?? webglGpuIdentity?.normalizedGpu,
      secChBrands: ctx.options.secChBrands,
    });
  },
} satisfies Record<string, Source<SignalSourceOptions, unknown>>;

/** A component error is mapped onto the same annotated fallback the legacy path uses. */
function unwrapComponent<T>(component: Component<T> | undefined, fallbackFactory: () => T): T {
  if (component && 'value' in component) return component.value;
  const fallback = fallbackFactory() as { error?: string };
  if (component && 'error' in component) {
    if (!fallback.error) fallback.error = errorMessage(component.error);
  } else {
    fallback.error = 'source returned no component';
  }
  return fallback as T;
}

/**
 * Whole-payload fallback for the two-phase catch-all. The legacy path never
 * throws, so a rejected `getComponents()` must still resolve to a full
 * CollectedSignals whose errors are the REAL error text, not a fabricated one.
 */
function allFallbackSignals(error: unknown, started: number): CollectedSignals {
  const annotate = <T>(fallback: T): T => {
    const marker = fallback as { error?: string };
    if (!marker.error) marker.error = errorMessage(error);
    return fallback;
  };
  return {
    canvas: annotate(fallbackCanvas()),
    canvasNoise: annotate(fallbackCanvasNoise()),
    fonts: annotate(fallbackFonts()),
    fontPreferences: annotate(fallbackFontPreferences()),
    emoji: annotate(fallbackEmoji()),
    webglBasics: annotate(fallbackWebglBasics()),
    webglExtensions: annotate(fallbackWebglExtensions()),
    webglGpuIdentity: annotate(fallbackWebglGpuIdentity()),
    audio: annotate(fallbackAudio()),
    math: annotate(fallbackMath()),
    systemEntropy: annotate(fallbackSystemEntropy()),
    automation: annotate(fallbackAutomation()),
    meta: {
      collectedAt: new Date().toISOString(),
      totalDurationMs: Math.round(nowMs() - started),
      timingsMs: {},
    },
  };
}

/**
 * Phase 1 — start every source (one shared cache) and return `getComponents()`.
 * Phase 2 — `getComponents()` assembles the same `CollectedSignals` shape as
 * `collectAllSignals`, so neither digests nor the payload key set change.
 */
export function loadAll(options?: CollectAllOptions): () => Promise<CollectedSignals> {
  const started = nowMs();
  const timeoutMs = options?.timeouts ?? DEFAULT_TIMEOUT_MS;
  const ctx: SignalSourceOptions = {
    cache: {},
    options: options ?? {},
    kinematics: startKinematicsTracker(),
  };

  // Pre-seed the shared cache with the legacy fallbacks. `cacheValue` only
  // writes on success, so without this a throwing/timeouting font or WebGL
  // source leaves automation reading `undefined` and re-invoking a failed
  // probe. Every automation dependency now always has a valid fallback.
  ctx.cache.canvasGroup = { canvas: fallbackCanvas(), noise: fallbackCanvasNoise() };
  ctx.cache.fonts = fallbackFonts();
  ctx.cache.fontPreferences = fallbackFontPreferences();
  ctx.cache.webglBasics = fallbackWebglBasics();
  ctx.cache.webglGpuIdentity = fallbackWebglGpuIdentity();

  // Every source's load AND second-stage getter is now time-bounded by the
  // caller's `timeouts` budget (default DEFAULT_TIMEOUT_MS). Declaration
  // order is preserved so component keys / digests stay identical.
  const sources = {
    audio: withSourceTimeout<AudioSignals>(signalSources.audio, timeoutMs, fallbackAudio),
    canvas: withSourceTimeout<CanvasGroup>(signalSources.canvas, timeoutMs, () => ({
      canvas: fallbackCanvas(),
      noise: fallbackCanvasNoise(),
    })),
    fonts: withSourceTimeout<FontSignals>(signalSources.fonts, timeoutMs, fallbackFonts),
    fontPreferences: withSourceTimeout<FontPreferenceSignals>(signalSources.fontPreferences, timeoutMs, fallbackFontPreferences),
    emoji: withSourceTimeout<EmojiSignals>(signalSources.emoji, timeoutMs, fallbackEmoji),
    webglBasics: withSourceTimeout<WebglBasics>(signalSources.webglBasics, timeoutMs, fallbackWebglBasics),
    webglExtensions: withSourceTimeout<WebglExtensions>(signalSources.webglExtensions, timeoutMs, fallbackWebglExtensions),
    webglGpuIdentity: withSourceTimeout<WebglGpuIdentity>(signalSources.webglGpuIdentity, timeoutMs, fallbackWebglGpuIdentity),
    math: withSourceTimeout<MathSignals>(signalSources.math, timeoutMs, fallbackMath),
    systemEntropy: withSourceTimeout<SystemEntropySignals>(signalSources.systemEntropy, timeoutMs, fallbackSystemEntropy),
    automation: withSourceTimeout<AutomationSignals>(signalSources.automation, timeoutMs, fallbackAutomation),
  };
  const getComponents = loadSources(sources, ctx, []);

  // Memoize the final promise: a second getter call returns the identical
  // result instead of draining kinematics again and losing reasons.
  let memoized: Promise<CollectedSignals> | undefined;

  return function getComponentsAsSignals(): Promise<CollectedSignals> {
    if (!memoized) {
      memoized = (async (): Promise<CollectedSignals> => {
        let result: CollectedSignals | undefined;
        try {
          const components = await getComponents();
          const timingsMs: Record<string, number> = {};
          for (const key of Object.keys(components) as (keyof typeof components)[]) {
            timingsMs[key] = components[key].duration;
          }

          const canvasGroup = unwrapComponent(components.canvas, () => ({
            canvas: fallbackCanvas(),
            noise: fallbackCanvasNoise(),
          }));

          result = {
            canvas: canvasGroup.canvas,
            canvasNoise: canvasGroup.noise,
            fonts: unwrapComponent(components.fonts, fallbackFonts),
            fontPreferences: unwrapComponent(components.fontPreferences, fallbackFontPreferences),
            emoji: unwrapComponent(components.emoji, fallbackEmoji),
            webglBasics: unwrapComponent(components.webglBasics, fallbackWebglBasics),
            webglExtensions: unwrapComponent(components.webglExtensions, fallbackWebglExtensions),
            webglGpuIdentity: unwrapComponent(components.webglGpuIdentity, fallbackWebglGpuIdentity),
            audio: unwrapComponent(components.audio, fallbackAudio),
            math: unwrapComponent(components.math, fallbackMath),
            systemEntropy: unwrapComponent(components.systemEntropy, fallbackSystemEntropy),
            automation: unwrapComponent(components.automation, fallbackAutomation),
            meta: {
              collectedAt: new Date().toISOString(),
              totalDurationMs: Math.round(nowMs() - started),
              timingsMs,
            },
          };
        } catch (error) {
          // The legacy path never throws; keep that contract on this path too.
          result = allFallbackSignals(error, started);
        } finally {
          // Always stop/drain kinematics, on success, timeout and catch-all
          // failure paths alike. Nested finally guarantees stop() even if
          // drain() itself throws.
          let reasons: string[] = [];
          try {
            reasons = ctx.kinematics.drain();
          } finally {
            ctx.kinematics.stop();
          }
          if (result) {
            result.automation.reasonIds = Array.from(
              new Set([...result.automation.reasonIds, ...reasons])
            );
          }
        }
        return result!;
      })();
    }
    return memoized;
  };
}

/**
 * Runs every collector. Best results occur after DOM ready (collectors
 * attach elements to document.body). Each collector is independent and
 * individually timeout-bounded; a slow or failing collector never blocks or
 * poisons the others.
 */
export async function collectAllSignals(opts?: CollectAllOptions): Promise<CollectedSignals> {
  // Flag-gated two-phase path. When OFF (the default) the legacy body below is
  // unchanged and behavior is byte-identical to before this loader existed.
  if (twoPhaseSourcesEnabled()) {
    return loadAll(opts)();
  }

  const timeoutMs = opts?.timeouts ?? DEFAULT_TIMEOUT_MS;
  const timings: Timings = { record: {} };
  const started = nowMs();
  const kinematics = startKinematicsTracker();

  // Batch 1 — independent collectors run concurrently.
  const [canvasGroup, fonts, fontPreferences, emoji, webglBasics, webglExtensions, webglGpuIdentity, audio, math, systemEntropy] =
    await Promise.all([
      withTimeout(
        'canvas',
        timings,
        () => {
          const canvas = getCanvasFingerprint();
          const noise = classifyCanvasNoise(canvas, opts?.browserHints);
          return { canvas, noise };
        },
        timeoutMs,
        () => ({ canvas: fallbackCanvas(), noise: fallbackCanvasNoise() })
      ),
      withTimeout('fonts', timings, () => collectFontSignals(), timeoutMs, fallbackFonts),
      withTimeout(
        'fontPreferences',
        timings,
        () => collectFontPreferenceSignals(),
        timeoutMs,
        fallbackFontPreferences
      ),
      withTimeout('emoji', timings, () => collectEmojiSignals(), timeoutMs, fallbackEmoji),
      withTimeout('webglBasics', timings, () => getWebglBasics(), timeoutMs, fallbackWebglBasics),
      withTimeout('webglExtensions', timings, () => getWebglExtensions(), timeoutMs, fallbackWebglExtensions),
      withTimeout('webglGpuIdentity', timings, () => getWebglGpuIdentity(), timeoutMs, fallbackWebglGpuIdentity),
      withTimeout(
        'audio',
        timings,
        async () => {
          const signals = await collectAudioSignals();
          signals.audioBaseLatency = await collectAudioBaseLatency();
          return signals;
        },
        timeoutMs,
        fallbackAudio
      ),
      withTimeout('math', timings, () => collectMathSignals(), timeoutMs, fallbackMath),
      withTimeout(
        'systemEntropy',
        timings,
        () => collectSystemEntropySignals(),
        timeoutMs,
        fallbackSystemEntropy
      ),
    ]);

  // Batch 2 — automation consumes batch-1 outputs (fonts, font widths,
  // renderer string, Sec-CH-UA brands).
  const automation = await withTimeout(
    'automation',
    timings,
    () =>
      collectAutomationSignals({
        fontsInstalled: fonts.installed,
        fontWidthsExact: fontPreferences.widthsExactIntegers,
        rendererUnmasked: webglBasics.rendererUnmasked ?? webglGpuIdentity.normalizedGpu,
        secChBrands: opts?.secChBrands,
      }),
    timeoutMs,
    fallbackAutomation
  );

  // Fold kinematic behavior evidence into the automation reasons. Nested
  // finally guarantees stop() runs even if drain() throws; output is unchanged.
  let kinematicReasons: string[];
  try {
    kinematicReasons = kinematics.drain();
  } finally {
    kinematics.stop();
  }
  automation.reasonIds = Array.from(new Set([...automation.reasonIds, ...kinematicReasons]));

  return {
    canvas: canvasGroup.canvas,
    canvasNoise: canvasGroup.noise,
    fonts,
    fontPreferences,
    emoji,
    webglBasics,
    webglExtensions,
    webglGpuIdentity,
    audio,
    math,
    systemEntropy,
    automation,
    meta: {
      collectedAt: new Date().toISOString(),
      totalDurationMs: Math.round(nowMs() - started),
      timingsMs: timings.record,
    },
  };
}

function readScreenFrame(): Record<string, number | null> {
  // Re-basis v2: availWidth/availHeight and outerWidth/outerHeight are removed from every
  // digest and SimHash input (spoofable getters / window-chrome state, S15/S04/S05). Only
  // the engine-bound inner viewport survives, in the browser digest exclusively.
  const frame: Record<string, number | null> = {};
  try {
    frame.innerWidth = typeof window.innerWidth === 'number' ? window.innerWidth : null;
  } catch {
    frame.innerWidth = null;
  }
  try {
    frame.innerHeight = typeof window.innerHeight === 'number' ? window.innerHeight : null;
  } catch {
    frame.innerHeight = null;
  }
  return frame;
}

/**
 * HARDWARE-BOUND digest (32-char hex) — re-basis v2. Stable across browsers on
 * the same machine and UNCHANGED by phone emulation that fakes navigator
 * getters.
 *
 * REMOVED (v2, spoofable under emulation / privacy tooling — S15/S04/S05):
 *   - platform family (navigator.platform + UA-CH platform/architecture/
 *     bitness/mobile — trivially forged getters)
 *   - architecture family (navigator.hardwareConcurrency + navigator.deviceMemory
 *     — fake getters polluted the hash)
 *   - screen width/height from the media_devices envelope (window geometry is
 *     not machine identity)
 *
 * KEPT / ANCHORED (4 families):
 *  1. webgl_gpu_identity — normalized GPU model + invariant limits
 *     (max texture/cubemap/renderbuffer sizes, viewport dims, 3D texture
 *     size, array texture layers, aliased point size range); the WebGL
 *     shaderPrecisionProfile stays anchored in the engine-bound digest
 *  2. timezone           — IANA timezone + minutes offset
 *  3. fonts              — sorted installed-font list (font metrics hash)
 *  4. media_devices      — device counts + display capability only
 *     (colorDepth/pixelRatio/maxTouchPoints; width/height removed)
 *
 * Downstream effect (approved one-time rotation): every stored hardware_id
 * computed with the removed fields rotates exactly once when clients ship this
 * digest; identity resolution treats the unseen hash as an honest cold start.
 */
export function computeHardwareFingerprint(signals: CollectedSignals): string {
  const payload = {
    webgl_gpu_identity: {
      normalizedGpu: signals.webglGpuIdentity.normalizedGpu,
      invariantLimits: signals.webglGpuIdentity.invariantLimits,
    },
    timezone: {
      timezone: signals.systemEntropy.timezone,
      timezoneOffset: signals.systemEntropy.timezoneOffset,
    },
    fonts: {
      installed: signals.fonts.installed,
    },
    media_devices: {
      counts: signals.systemEntropy.mediaDeviceCounts,
      // Display capability only: width/height are engine/window state, not
      // machine identity, and are excluded from the re-basis.
      screen: {
        colorDepth: signals.systemEntropy.screen.colorDepth,
        pixelRatio: signals.systemEntropy.screen.pixelRatio,
        maxTouchPoints: signals.systemEntropy.screen.maxTouchPoints,
      },
    },
  };
  return stableHash32(stableStringify(payload));
}

/**
 * ENGINE-BOUND digest (32-char hex) over the engine families — differ per
 * browser even on identical hardware:
 *
 *  canvas (geometry+text hashes), webgl_params (limit parameters + context
 *  attributes), webgl extensions, webgl shader precisions, webgl
 *  extension parameters, masked vendor/renderer strings, audio sum + static
 *  ranges + base latency, font preference widths, emoji rect, math values,
 *  error-stack engine, speech voices count, storage quota, apple pay,
 *  screen frame (engine-bound inner viewport only — avail/outer geometry was
 *  removed from all digest + SimHash inputs in the v2 re-basis).
 */
export function computeBrowserFingerprint(signals: CollectedSignals): string {
  const payload = {
    canvas: {
      geometry: signals.canvas.geometry,
      text: signals.canvas.text,
    },
    webgl: {
      basics: {
        version: signals.webglBasics.version,
        vendor: signals.webglBasics.vendor,
        renderer: signals.webglBasics.renderer,
        shadingLanguageVersion: signals.webglBasics.shadingLanguageVersion,
      },
      contextAttributes: signals.webglExtensions.contextAttributes,
      parameters: signals.webglExtensions.parameters,
      extensions: signals.webglExtensions.extensions,
      shaderPrecisions: signals.webglExtensions.shaderPrecisions,
      extensionParameters: signals.webglExtensions.extensionParameters,
    },
    audio: {
      sum: signals.audio.sum,
      ranges: {
        listenerForwardXMaxValue: signals.audio.listenerForwardXMaxValue,
        biquadGainMaxValue: signals.audio.biquadGainMaxValue,
        compressorAttackDefault: signals.audio.compressorAttackDefault,
        oscillatorDetuneMax: signals.audio.oscillatorDetuneMax,
      },
      audioBaseLatency: signals.audio.audioBaseLatency,
    },
    font_preferences: signals.fontPreferences,
    emoji: signals.emoji,
    math: {
      values: signals.math.values,
      errorStackHash: signals.math.errorStackHash,
    },
    speech_voices: signals.systemEntropy.speechVoicesCount,
    storage_quota: signals.systemEntropy.storageQuota,
    apple_pay: signals.systemEntropy.applePayAvailable,
    screen_frame: readScreenFrame(),
  };
  return stableHash32(stableStringify(payload));
}

// Convenience re-exports for host-app consumers.
export { getCanvasFingerprint, measureCanvasWinding } from './canvas';
export { classifyCanvasNoise } from './canvasClassifier';
export { collectFontSignals } from './fonts';
export { collectFontPreferenceSignals } from './fontPreferences';
export { collectEmojiSignals } from './emoji';
export { getWebglBasics, getWebglExtensions, getWebglGpuIdentity, normalizeGpuRenderer } from './webgl';
export { collectAudioSignals, collectAudioBaseLatency } from './audio';
export { collectMathSignals } from './math';
export { collectSystemEntropySignals } from './systemEntropy';
export { collectAutomationSignals, startKinematicsTracker } from './automation';
export {
  stableHash32,
  stableStringify,
  hashBytes32,
  hashStrings,
  sha256Bytes,
} from './hash';
export type {
  AudioSignals,
  AutomationCollectArgs,
  AutomationSignals,
  BrowserCanvasHints,
  CanvasNoiseClassification,
  CanvasNoiseReport,
  CanvasSignals,
  CollectedSignals,
  EmojiSignals,
  FontPreferencePreset,
  FontPreferenceSignals,
  FontSignals,
  KinematicsTracker,
  MathSignals,
  SystemEntropySignals,
  WebglBasics,
  WebglExtensions,
  WebglGpuIdentity,
  WebglInvariantLimits,
} from './types';
