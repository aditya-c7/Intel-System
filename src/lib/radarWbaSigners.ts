/* eslint-disable */
/**
 * REVIEWED PLACEHOLDER — not generated data.
 *
 * This module is compiled by `npm run sync:radar` (scripts/build-radar-signers.mjs) from the
 * Cloudflare Radar bots catalogue. The arrays below are intentionally EMPTY until a sync is
 * run with a CLOUDFLARE_API_TOKEN that has Radar read access; without that token the build
 * script prints an actionable warning and leaves this reviewed placeholder untouched.
 *
 * The interface definitions here are the schema the generator emits — they are kept in sync
 * by scripts/build-radar-signers.mjs (renderModule). This file is PURE: no I/O, no platform
 * APIs, safe to import from the Worker, the server and the browser.
 *
 * TRUST MODEL
 * - Only bots publishing a valid public HTTPS signatureAgentUrl are included.
 * - domain_well_known: the agent URL was an origin (or the exact well-known path); the
 *   directory is that origin's /.well-known/http-message-signatures-directory.
 * - exact_uri: the agent URL had an explicit path; that exact URL is the directory. A
 *   well-known path is never appended to a path URL.
 * - keys: [] means the directory was temporarily unreachable or had no acceptable keys at
 *   sync time, NOT that the agent is untrusted. Absence of data is never proof of identity.
 * - Categories are mapped into the canonical AgentCategory taxonomy from ./agentRegistry.
 */
import type { AgentCategory } from './agentRegistry';

export type RadarTrustScope = 'domain_well_known' | 'exact_uri';

/** Minimal build-time JWK: RFC 7638 thumbprint plus only the members needed for verification. */
export interface RadarSignerKey {
  kty: 'OKP' | 'RSA';
  crv?: 'Ed25519';
  x?: string;
  n?: string;
  e?: string;
  kid?: string;
  jkt: string;
  alg?: 'EdDSA' | 'PS512';
  nbf?: number;
  exp?: number;
}

export interface RadarWbaSigner {
  agentId: string;
  operator: string;
  trustScope: RadarTrustScope;
  canonicalAgentUri: string;
  directoryUrl: string;
  directoryHosts: readonly string[];
  category: AgentCategory;
  keys: readonly RadarSignerKey[];
}

export interface RadarAgentMeta {
  id: string;
  slug: string;
  name: string;
  operator: string;
  kind: string;
  category: string;
  canonicalCategory: AgentCategory;
  userAgentPatterns: readonly string[];
}

/** Radar-derived Web Bot Auth signers, sorted by agentId. Empty in the reviewed placeholder. */
export const RADAR_WBA_SIGNERS: readonly RadarWbaSigner[] = [];

/** Source metadata for the same agents, sorted by id. Empty in the reviewed placeholder. */
export const RADAR_AGENT_META: readonly RadarAgentMeta[] = [];
