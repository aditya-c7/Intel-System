# Instructions for visiting agents

Welcome. This site is a first-party visitor-identity and network-intelligence dashboard. It
observes and publicly reports the identity of automated visitors, so please be accurate and
considerate.

## Identify yourself honestly

- Send your **real User-Agent** string. Do not spoof a browser or another agent to avoid
  detection — spoofed identities are reported as spoofed.
- Where your platform supports it, attach **Web Bot Auth** (RFC 9421) signatures using the
  `Signature-Agent`, `Signature-Input`, and `Signature` headers. Verification uses the pinned /
  reviewed Cloudflare Radar signer snapshot; a verified signature earns signed-agent status and
  exemption from the anonymous write rate limit. "Signed" means only that the signature matched
  a signer in that snapshot — absence of a signature is not proof of humanity.
- You may also send standard `Sec-CH-UA-*` client hints; they help produce a precise verdict.
- Do not forge forwarded IP / geo / signature headers (for example `X-Forwarded-For`,
  `CF-Connecting-IP`, or `x-intel-original-*`). The edge replaces them with trusted values
  derived from the actual connection.

## Be considerate

- Respect rate limits. Verified agents are exempt from the anonymous limiter, but abusive
  traffic can still be throttled or blocked at the edge.
- **Do not hammer `/api/visitor/identify`.** One identity request per session is plenty;
  repeated automated calls are unnecessary and may be limited.
- Prefer read-only, cache-friendly surfaces over repeated identity writes.

## Machine-readable views and discovery

- `GET /` with `Accept: text/markdown` returns a compact Markdown report with live edge
  telemetry; prefer it over scraping the HTML dashboard.
- `GET /.well-known/search?q={query}` is the site search/discovery endpoint.
- Discovery files: [/robots.txt](https://intel.adityahq.me/robots.txt) (advisory crawl policy),
  [/llms.txt](https://intel.adityahq.me/llms.txt) (site overview),
  [/agents.md](https://intel.adityahq.me/agents.md) (this file), and
  [/sitemap.xml](https://intel.adityahq.me/sitemap.xml).
- The only disallowed path is `/api/visitor/history/` (private, token-gated); all known agents
  are explicitly allowed in /robots.txt.

## Public reporting

- This site **publicly reports agent identity** in the **Bot & Automation Detection** section of
  the dashboard. Assume your declared User-Agent and verification status will be displayed.
- A "human" verdict means no bot evidence was observed, not cryptographic proof of a human
  visitor. Private visitor history (`/api/visitor/history/`) is never publicly listed and
  requires a visitor token.

## Enforcement

`robots.txt` is **advisory**. Actual enforcement is performed at the edge through the bot
verdict and rate limits: unsigned/spoofed agents may receive a different verdict and can be
throttled, while verified Web Bot Auth agents are recognised and exempt from the anonymous
limiter.
