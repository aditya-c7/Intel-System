/**
 * Additive, evidence-based resolver for the Chromium IndexedDB commit-durability probe.
 *
 * Observed live distributions (headless Chromium 156, 8 samples, 2026-11-22):
 *   incognito: 0.531 / 0.88 / 1.067 / 1.183
 *   normal:    2.701 / 6.087 / 6.631 / 7.464
 *
 * The old decision required OPFS corroboration for a decisive IDB ratio, but OPFS worker flush
 * is unavailable (`null`) on modern Chromium, so even a clean 0.531 ratio was vetoed. An
 * intermediate revision let a *strong* RAM signature (ratio <= 1.4) stand on its own; the live
 * benchmark then showed a NORMAL saved profile misfiring into that band (fresh-profile storage
 * effects), producing a false "You are incognito" on every load. Re-basis (incognito
 * determinism v2): a RAM-backed verdict is never self-sufficient — it requires the measured
 * strict/relaxed ratio AND a second corroborating requirement, either the OPFS/error path or a
 * measured persistent-storage-grant absence. When neither corroborates, the band fails open to
 * an honest, low-confidence `ram_band_unverified` (never incognito). Independent OPFS /
 * auxiliary private-mode corroboration still upgrades an otherwise inconclusive deadband
 * verdict, and the hard vetoes and deadband are unchanged.
 *
 * Pure, total, non-throwing, no side effects. Does not alter the 0-10 risk headline, verdict
 * tiers, bot parity or any existing scoring path.
 */

export interface IdbDurabilityInput {
  /** Trimmed-median strict/relaxed commit ratio, or null when inconclusive. */
  ratio?: number | null;
  /** True when the probe reported a wide trimmed spread / too few rounds. */
  highVariance?: boolean | null;
  /** Hard veto: a granted persistent-storage privilege exists only in a normal profile. */
  persistedGrant?: boolean | null;
  /** Hard veto: opaque/partitioned storage contexts must abstain. */
  isolatedContext?: boolean | null;
  /** Any independent OPFS / auxiliary private-mode corroboration. */
  opfsCorroboration?: boolean | null;
  /**
   * Second corroboration vector: `storage.persisted()` was MEASURED and returned false.
   * True only when the check actually ran; an unchecked/absent probe must pass
   * null/undefined (unknown absence is not evidence).
   */
  persistedGrantAbsent?: boolean | null;
}

export interface IdbDurabilityTruth {
  /** Whether the IDB evidence alone establishes an off-the-record profile. */
  incognito: boolean;
  /** 'high' for a decisive ratio, 'low' for deadband/inconclusive (never incognito). */
  confidence: 'high' | 'low';
  /** Machine-readable rule identifier, surfaced only in shadow diagnostics. */
  rule:
    | 'strong_ram_signature'
    | 'corroborated_private'
    | 'disk_backed'
    | 'deadband'
    | 'ram_band_unverified'
    | 'vetoed'
    | 'inconclusive';
  /** Which second requirement corroborated a `strong_ram_signature` verdict (null otherwise). */
  corroboratedBy: 'opfs_error_path' | 'persisted_grant_absence' | null;
  reasons: string[];
}

/**
 * Strong RAM-backed signature. Live incognito samples cluster at 0.531-1.183 while normal
 * profiles measure 2.701-7.464, so 1.40 cleanly separates them with a >2x safety margin.
 */
export const STRONG_RAM_RATIO_MAX = 1.4;
/** Original Chromium private-side deadband boundary, retained as a published threshold constant. */
export const IDB_PRIVATE_RATIO_MAX = 1.12;
/** Disk-backed boundary; slightly widened so the 1.40-1.60 band still fails open. */
export const IDB_NORMAL_RATIO_MIN = 1.6;

function bool(value: unknown): boolean {
  return value === true;
}

/**
 * Whether the first-party persistent-marker veto should override a private verdict.
 *
 * A private window keeps its first-party cookie/localStorage for the lifetime of that private
 * session, so every page after the first carries the marker. The veto must not erase a private
 * verdict that rests on the OPFS/error path — independent storage physics that a normal
 * profile cannot produce. A `strong_ram_signature` corroborated ONLY by the persistent-grant
 * absence is NOT exempt: most normal profiles also have no persistence grant, so a durable
 * first-party marker (a long-lived saved profile) always outvotes that weaker vector. This is
 * the incognito-determinism guarantee: a normal saved profile must never read incognito.
 * Normal disk-backed profiles (ratio above the strong RAM boundary), the uncorroborated RAM
 * band, deadband/inconclusive probes and all hard vetoes keep the original marker behavior.
 * Total: all reads are guarded and any failure falls back to applying the veto.
 */
export function shouldApplyMarkerVeto(
  markerPresent: boolean | null | undefined,
  truth: IdbDurabilityTruth,
  ratio: number | null | undefined
): boolean {
  try {
    if (markerPresent !== true) return false;
    if (!truth || typeof truth !== 'object') return true;
    if (
      truth.incognito === true &&
      truth.rule === 'strong_ram_signature' &&
      truth.corroboratedBy === 'opfs_error_path' &&
      typeof ratio === 'number' &&
      Number.isFinite(ratio) &&
      ratio <= STRONG_RAM_RATIO_MAX
    ) {
      return false;
    }
    return true;
  } catch {
    return true;
  }
}

export function resolveIdbDurabilityTruth(input: IdbDurabilityInput = {}): IdbDurabilityTruth {
  let source: Record<string, unknown> = {};
  try {
    if (input && typeof input === 'object') source = { ...input };
  } catch {
    source = {};
  }
  let ratio: number | null = null;
  let highVariance = false;
  let persistedGrant = false;
  let isolatedContext = false;
  let opfsCorroboration = false;
  let persistedGrantAbsent = false;
  try {
    const raw = source.ratio;
    if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) ratio = raw;
    highVariance = bool(source.highVariance);
    persistedGrant = bool(source.persistedGrant);
    isolatedContext = bool(source.isolatedContext);
    opfsCorroboration = bool(source.opfsCorroboration);
    persistedGrantAbsent = bool(source.persistedGrantAbsent);
  } catch {
    ratio = null;
    highVariance = false;
    persistedGrant = false;
    isolatedContext = false;
    opfsCorroboration = false;
    persistedGrantAbsent = false;
  }
  const reasons: string[] = [];

  // Hard vetoes are evaluated first and are never overridden by timing evidence.
  if (persistedGrant || isolatedContext) {
    reasons.push(persistedGrant ? 'persistent-storage grant veto' : 'isolated/partitioned storage context veto');
    return { incognito: false, confidence: 'low', rule: 'vetoed', corroboratedBy: null, reasons };
  }

  if (ratio === null) {
    reasons.push('no finite IDB durability ratio');
    return { incognito: false, confidence: 'low', rule: 'inconclusive', corroboratedBy: null, reasons };
  }

  if (ratio <= STRONG_RAM_RATIO_MAX) {
    // Incognito determinism v2: a RAM-backed ratio is never self-sufficient. It needs a
    // second corroborating requirement — the OPFS/error path, or a MEASURED absence of a
    // persistent-storage grant. Without one, the band fails open (a normal saved profile
    // must never read incognito from this vector alone).
    if (opfsCorroboration || persistedGrantAbsent) {
      const corroboratedBy = opfsCorroboration ? 'opfs_error_path' : 'persisted_grant_absence';
      reasons.push(
        `strict/relaxed ratio ${ratio} <= ${STRONG_RAM_RATIO_MAX}: RAM-backed off-the-record store` +
          ` corroborated by ${corroboratedBy === 'opfs_error_path' ? 'the OPFS/error path' : 'a measured persistent-grant absence'}`
      );
      return { incognito: true, confidence: 'high', rule: 'strong_ram_signature', corroboratedBy, reasons };
    }
    reasons.push(
      `ratio ${ratio} <= ${STRONG_RAM_RATIO_MAX} but neither the OPFS/error path nor a measured ` +
        `persistent-grant absence corroborates it`
    );
    return { incognito: false, confidence: 'low', rule: 'ram_band_unverified', corroboratedBy: null, reasons };
  }

  // Independent private-mode corroboration is decisive in the otherwise inconclusive deadband.
  // Evaluate it before the disk-backed branch so a corroborated private verdict is never
  // collapsed into disk_backed/high; the strong-RAM branch above already returns above.
  if (!highVariance && opfsCorroboration && ratio <= IDB_NORMAL_RATIO_MIN) {
    reasons.push(
      `ratio ${ratio} in deadband (<= ${IDB_NORMAL_RATIO_MIN}) with independent private-mode corroboration`
    );
    return { incognito: true, confidence: 'high', rule: 'corroborated_private', corroboratedBy: 'opfs_error_path', reasons };
  }

  if (ratio > IDB_NORMAL_RATIO_MIN) {
    reasons.push(`strict/relaxed ratio ${ratio} > ${IDB_NORMAL_RATIO_MIN}: disk-backed profile`);
    return { incognito: false, confidence: 'high', rule: 'disk_backed', corroboratedBy: null, reasons };
  }

  reasons.push(
    `ratio ${ratio} in deadband${highVariance ? ' with high variance' : ''} and no decisive corroboration`
  );
  return { incognito: false, confidence: 'low', rule: 'deadband', corroboratedBy: null, reasons };
}
