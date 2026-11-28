/**
 * Three-state VM / hardware integrity resolver (pure, additive, dependency-free).
 *
 * This module is a pure evaluator: it imports nothing from the server, the Worker, or any
 * third-party SDK, never mutates its inputs, and never throws. It exists so the VM/hardware
 * trust rules can be reasoned about and tested in isolation; wiring its verdict into a
 * request path is a caller concern (it stays free of I/O by contract).
 *
 * Trust model (deliberately conservative — false positives are worse than abstention):
 *   - `virtual_machine` is tri-state:
 *       `true`  — direct hypervisor evidence, OR >= 2 independent signals agree
 *                 (a software rasteriser + at least one environment-coherence signal:
 *                 low cores/memory, atypical audio, elevated frame jitter, weak WebGPU
 *                 limits). The assertion is published as
 *                 `virtualisation_assertion: 'virtualisation_confirmed'` (S00/P06).
 *       `false` — real manufacturer silicon AND no virtualization signal of any kind
 *                 fired (`'physical_asserted'`). A plain 'no' is NEVER emitted when a
 *                 virtualization signal fired.
 *       `null`  — withheld (`'likely_not_proven'`): fewer than 2 independent signals,
 *                 absence of evidence, or a coherence signal blocking a physical 'no'.
 *   - SwiftShader / llvmpipe / any software rasteriser sets `software_renderer: true`.
 *     ALONE it is NOT virtual-machine proof (`virtual_machine` stays `null`); with
 *     corroborating environment-coherence signals it now ASSERTS the VM verdict above
 *     instead of degrading to a "virtualisation likely" hedge.
 *   - VMware / VirtualBox / QEMU / Parallels / VirtIO (and kin) are direct hypervisor
 *     signatures and yield `classification: 'hypervisor'`.
 *   - Absence of evidence yields `classification: 'unknown'` with `virtual_machine: null`.
 *     A physical verdict is NEVER asserted from the mere absence of VM evidence; when it is
 *     emitted at all it requires positive silicon evidence and its confidence is capped below
 *     `high` (GPU strings are spoofable claims, not anchors).
 *   - Numeric/WebGPU signals are coherence corroboration only: they add reasons, confirm a
 *     software-rasteriser verdict and lower the confidence of a physical verdict, but can
 *     never create a VM verdict on their own.
 *
 * There is intentionally no risk score and no 0-10 weighting anywhere in this module.
 */

export type VmIntegrityConfidence = 'high' | 'medium' | 'low';
export type VmIntegrityClassification = 'hypervisor' | 'software_renderer' | 'physical' | 'unknown';

/**
 * S00/P06 — the machine-readable VM assertion, promoted from the shadow semantics:
 *   - 'virtualisation_confirmed' — `virtual_machine: true` (direct hypervisor evidence or
 *     >= 2 independent agreeing signals);
 *   - 'physical_asserted' — `virtual_machine: false` (silicon, no virtualization signal);
 *   - 'likely_not_proven' — `virtual_machine: null` (withheld / not provable).
 */
export type VmVirtualisationAssertion =
  | 'virtualisation_confirmed'
  | 'physical_asserted'
  | 'likely_not_proven';

export interface VmIntegrityInput {
  gpuVendor?: string;
  gpuRenderer?: string;
  webgpuLimits?: Record<string, unknown>;
  audioSampleRate?: number;
  audioOutputLatency?: number;
  maxChannelCount?: number;
  cores?: number;
  memory?: number;
  renderedFramesJitter?: number;
}

export interface VmIntegrityResult {
  virtual_machine: boolean | null;
  software_renderer: boolean;
  confidence: VmIntegrityConfidence;
  classification: VmIntegrityClassification;
  reasons: string[];
  /** S00/P06 — machine-readable assertion matching `virtual_machine` (additive field). */
  virtualisation_assertion: VmVirtualisationAssertion;
}

interface SignatureRule {
  pattern: RegExp;
  label: string;
}

/** Direct hypervisor GPU signatures. No /g flag — `.test` must be stateless. */
const HYPERVISOR_SIGNATURES: ReadonlyArray<SignatureRule> = [
  { pattern: /vmware|svga3d/i, label: 'VMware SVGA3D virtual GPU' },
  { pattern: /virtualbox|\bvbox\b/i, label: 'Oracle VirtualBox virtual GPU' },
  { pattern: /qemu|\bkvm\b|virtio|virgl|bochs/i, label: 'QEMU / KVM / VirtIO virtual GPU' },
  { pattern: /parallels/i, label: 'Parallels virtual GPU' },
  { pattern: /hyper-?v|microsoft remote display/i, label: 'Microsoft Hyper-V remote display' },
  { pattern: /citrix|\bxen\b/i, label: 'Citrix / Xen virtual GPU' },
];

/** Software rasterisers. SwiftShader is the canonical example and stays VM-exempt. */
const SOFTWARE_SIGNATURES: ReadonlyArray<SignatureRule> = [
  { pattern: /swiftshader|subzero|0x0000c0de/i, label: 'SwiftShader software rasteriser' },
  { pattern: /llvmpipe|softpipe|mesa offscreen/i, label: 'Mesa software rasteriser (llvmpipe/softpipe)' },
  { pattern: /software rasterizer|software renderer|software rendering/i, label: 'generic software rasteriser' },
  { pattern: /basic render driver|microsoft basic render/i, label: 'Microsoft Basic Render Driver (software)' },
  { pattern: /apple software renderer/i, label: 'Apple software renderer' },
];

/** Real manufacturer silicon. Used only to permit a (capped-confidence) physical verdict. */
const SILICON_SIGNATURES: ReadonlyArray<SignatureRule> = [
  { pattern: /nvidia|geforce|quadro|\brtx\b|\bgtx\b/i, label: 'NVIDIA silicon' },
  { pattern: /radeon|\bamd\b/i, label: 'AMD Radeon silicon' },
  { pattern: /\bintel\b|iris|uhd graphics|hd graphics|arc graphics/i, label: 'Intel silicon' },
  { pattern: /apple m[1-9]|apple gpu/i, label: 'Apple Silicon' },
  { pattern: /adreno|mali|powervr|videocore|imagination/i, label: 'mobile GPU silicon' },
];

function safeText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function safeNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

/** Read a property defensively — a hostile object may expose a throwing getter. */
function getField(bag: unknown, key: string): unknown {
  try {
    if (bag && typeof bag === 'object') return (bag as Record<string, unknown>)[key];
  } catch {
    // Hostile getter — treat the field as absent.
  }
  return undefined;
}

function readText(bag: unknown, key: string): string {
  try {
    return safeText(getField(bag, key));
  } catch {
    return '';
  }
}

function readNumber(bag: unknown, key: string): number | null {
  try {
    return safeNumber(getField(bag, key));
  } catch {
    return null;
  }
}

function findMatch(signature: string, rules: ReadonlyArray<SignatureRule>): string | null {
  for (const rule of rules) {
    try {
      if (rule.pattern.test(signature)) return rule.label;
    } catch {
      // A malformed pattern must never take down the resolver.
    }
  }
  return null;
}

function withheld(reasons: string[]): VmIntegrityResult {
  return {
    virtual_machine: null,
    software_renderer: false,
    confidence: 'low',
    classification: 'unknown',
    reasons: reasons.length ? reasons : ['VM verdict withheld: no usable evidence'],
    virtualisation_assertion: 'likely_not_proven',
  };
}

/**
 * Resolve a three-state VM / hardware integrity verdict from the supplied signals.
 *
 * The function is total: any hostile or non-shaped input degrades to `unknown` rather than
 * throwing. Numeric signals are coherence corroboration only: they never set
 * `virtual_machine` to `true` on their own, but together with a software-rasteriser
 * signature they complete the >= 2-independent-signal assertion
 * ('virtualisation_confirmed') and they withhold a plain physical 'no' when they fire.
 */
export function resolveVmIntegrity(input: VmIntegrityInput = {}): VmIntegrityResult {
  try {
    const bag: unknown = input && typeof input === 'object' ? input : {};
    const vendor = readText(bag, 'gpuVendor');
    const renderer = readText(bag, 'gpuRenderer');
    const signature = `${vendor} ${renderer}`.trim().toLowerCase();
    const reasons: string[] = [];

    const limits = getField(bag, 'webgpuLimits');
    const cores = readNumber(bag, 'cores');
    const memory = readNumber(bag, 'memory');
    const audioSampleRate = readNumber(bag, 'audioSampleRate');
    const audioOutputLatency = readNumber(bag, 'audioOutputLatency');
    const maxChannelCount = readNumber(bag, 'maxChannelCount');
    const jitter = readNumber(bag, 'renderedFramesJitter');
    const webgpuMaxTexture = readNumber(limits, 'maxTextureDimension2D');
    const webgpuMaxBuffer = readNumber(limits, 'maxBufferSize');

    // Weak, non-decisive environment hints. They are collected for attribution only.
    const weakNotes: string[] = [];
    if (cores !== null && cores > 0 && cores <= 2) weakNotes.push(`low core count (${cores})`);
    if (memory !== null && memory >= 0 && memory <= 2) weakNotes.push(`low memory (${memory}GB)`);
    if (
      audioSampleRate !== null &&
      audioSampleRate > 0 &&
      audioSampleRate !== 44100 &&
      audioSampleRate !== 48000
    ) {
      weakNotes.push(`atypical audio sample rate (${audioSampleRate}Hz)`);
    }
    if (audioOutputLatency !== null && (audioOutputLatency <= 0 || audioOutputLatency > 0.5)) {
      weakNotes.push(`atypical audio output latency (${audioOutputLatency}s)`);
    }
    if (maxChannelCount !== null && (maxChannelCount <= 0 || maxChannelCount > 32)) {
      weakNotes.push(`atypical max channel count (${maxChannelCount})`);
    }
    if (jitter !== null && jitter > 0.05) weakNotes.push(`elevated rendered-frame jitter (${jitter})`);
    if (webgpuMaxTexture !== null && webgpuMaxTexture > 0 && webgpuMaxTexture < 4096) {
      weakNotes.push(`low WebGPU maxTextureDimension2D (${webgpuMaxTexture})`);
    }
    if (webgpuMaxBuffer !== null && webgpuMaxBuffer > 0 && webgpuMaxBuffer < 268435456) {
      weakNotes.push(`low WebGPU maxBufferSize (${webgpuMaxBuffer})`);
    }
    if (weakNotes.length) {
      reasons.push(`Weak environment hints (never a VM or physical claim on their own): ${weakNotes.join('; ')}`);
    }

    const vmLabel = findMatch(signature, HYPERVISOR_SIGNATURES);
    const swLabel = findMatch(signature, SOFTWARE_SIGNATURES);
    const siliconLabel = findMatch(signature, SILICON_SIGNATURES);
    const software_renderer = swLabel !== null;

    // 1. Direct hypervisor evidence wins. A software rasteriser may coexist (e.g. a VMware
    //    GPU fallBack), so the software flag is retained but does not drive the VM verdict.
    if (vmLabel) {
      reasons.push(`Hypervisor GPU signature matched: ${vmLabel}`);
      if (software_renderer) {
        reasons.push(`Software rasteriser also present (${swLabel}); recorded, VM verdict driven by hypervisor signature`);
      }
      reasons.push('virtualisation_confirmed: hypervisor GPU signature (direct evidence)');
      return {
        virtual_machine: true,
        software_renderer,
        confidence: 'high',
        classification: 'hypervisor',
        reasons,
        virtualisation_assertion: 'virtualisation_confirmed',
      };
    }

    // 2. Software rasteriser. ALONE it is the preserved SwiftShader exemption (never VM
    //    proof on its own). Corroborated by at least one independent environment-coherence
    //    signal, TWO independent signals agree and the verdict is ASSERTED
    //    ('virtualisation_confirmed') instead of degrading to a "virtualisation likely"
    //    hedge (S00/P06 promotion).
    if (swLabel) {
      reasons.push(`Software rasteriser signature matched: ${swLabel}`);
      if (siliconLabel) {
        reasons.push(`A manufacturer-sounding token (${siliconLabel}) was seen but is overridden by the software rasteriser signature`);
      }
      if (weakNotes.length > 0) {
        reasons.push(
          `virtualisation_confirmed: software rasteriser + ${weakNotes.length} independent environment-coherence signal(s) agree (>= 2 independent signals)`
        );
        return {
          virtual_machine: true,
          software_renderer: true,
          confidence: 'high',
          classification: 'software_renderer',
          reasons,
          virtualisation_assertion: 'virtualisation_confirmed',
        };
      }
      reasons.push('likely_not_proven: software rendering alone is NOT virtual-machine proof; virtual_machine withheld as null');
      return {
        virtual_machine: null,
        software_renderer: true,
        confidence: 'high',
        classification: 'software_renderer',
        reasons,
        virtualisation_assertion: 'likely_not_proven',
      };
    }

    // 3. Physical, but only on positive silicon evidence — never on absence of VM evidence.
    //    Confidence is capped below 'high' because GPU strings are spoofable claims.
    if (siliconLabel) {
      reasons.push(`Manufacturer GPU silicon reported: ${siliconLabel}`);
      if (weakNotes.length) {
        // A coherence signal fired, so a plain 'no' is never emitted — the VM question is
        // withheld ('likely_not_proven') while the silicon still classifies the hardware.
        reasons.push('likely_not_proven: environment-coherence signals fired, so virtual_machine is withheld rather than a plain physical "no"');
        reasons.push('Constrained/atypical environment hints lower confidence; physical verdict is not asserted confidently');
        return {
          virtual_machine: null,
          software_renderer: false,
          confidence: 'low',
          classification: 'physical',
          reasons,
          virtualisation_assertion: 'likely_not_proven',
        };
      }
      reasons.push('Physical verdict capped at medium confidence; hypervisor/software strings are spoofable claims, not anchors');
      return {
        virtual_machine: false,
        software_renderer: false,
        confidence: 'medium',
        classification: 'physical',
        reasons,
        virtualisation_assertion: 'physical_asserted',
      };
    }

    // 4. No usable evidence — abstain. Absence of VM evidence is never a physical claim.
    reasons.push('No hypervisor, software-rasteriser, or manufacturer-silicon signature found');
    reasons.push('Absence of VM evidence is never a confident physical claim; verdict withheld as unknown');
    return withheld(reasons);
  } catch {
    return withheld(['Resolver guard: hostile input caused an internal error; verdict withheld as unknown']);
  }
}
