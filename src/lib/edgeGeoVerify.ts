/**
 * Edge-geo signature verification — pure, non-throwing, zero I/O.
 *
 * WHY THIS EXISTS:
 *   Edge-collected geo evidence is signed with an HMAC-SHA-256 key ring so a stale
 *   key can be retired without invalidating in-flight payloads. This module is the
 *   single, dependency-light verifier for those signatures. It only ever answers
 *   "was this exact payload signed by one of the supplied keys?" — it never reads
 *   env, never touches the network, a clock, a timer, or an SDK, and never throws.
 *
 * GUARANTEES (same vocabulary as `collectorTimingShadow.ts`):
 *   - PURE / NON-THROWING / ZERO SIDE EFFECTS: hostile input fails closed to
 *     `false`; caller objects are never mutated (the key ring is copied at
 *     factory time); no module-level mutable state.
 *   - The whole ring is evaluated even after a match, so *which* key matched is
 *     not observable through short-circuit timing (same rule as the backup
 *     signature verifier in `server.ts`).
 *   - Only Node built-ins (`crypto`, `buffer`) are imported.
 */

import crypto from 'crypto';
import { Buffer } from 'buffer';

/** Byte/hex length of a SHA-256 digest. */
const SHA256_HEX_LENGTH = 64;

/** Hex-only check; the exact digest length is checked separately. */
const HEX_SIGNATURE = /^[0-9a-fA-F]+$/;

/**
 * Build a verifier bound to a snapshot of the key ring.
 *
 * Returns a verifier that always answers `false` (never throws) when the ring is
 * empty, not an array, or contains any non-string entry.
 */
export function makeEdgeGeoVerifier(
  keys: string[]
): (payload: string, signature: string) => boolean {
  const deny = (): boolean => false;

  let ring: string[] = [];
  try {
    if (!Array.isArray(keys)) return deny;
    for (const key of keys) {
      if (typeof key !== 'string') return deny;
      ring.push(key);
    }
  } catch {
    return deny;
  }
  if (ring.length === 0) return deny;

  return function verifyEdgeGeoSignature(payload: string, signature: string): boolean {
    try {
      // Non-string inputs and malformed/non-hex signatures fail closed.
      if (typeof payload !== 'string' || typeof signature !== 'string') return false;
      if (signature.length !== SHA256_HEX_LENGTH) return false;
      if (!HEX_SIGNATURE.test(signature)) return false;

      // Safe now: the signature is exactly 64 hex characters.
      const supplied = Buffer.from(signature, 'hex');
      let matched = false;

      for (const key of ring) {
        // No encoding argument: HMAC covers the exact UTF-8 bytes of `payload`.
        const digestHex = crypto.createHmac('sha256', key).update(payload).digest('hex');
        const candidate = Buffer.from(digestHex, 'hex');

        // Length precheck: timingSafeEqual throws on mismatched buffer lengths.
        if (candidate.length !== supplied.length) continue;

        const equal = crypto.timingSafeEqual(candidate, supplied);
        // Evaluate every key: accumulate instead of returning early.
        if (equal) matched = true;
      }

      return matched;
    } catch {
      // Defensive backstop: no malformed key/signature may escape as a throw.
      return false;
    }
  };
}

/** One-shot convenience wrapper around {@link makeEdgeGeoVerifier}. */
export function verifyEdgeGeoHmac(
  keys: string[],
  payload: string,
  signature: string
): boolean {
  return makeEdgeGeoVerifier(keys)(payload, signature);
}
