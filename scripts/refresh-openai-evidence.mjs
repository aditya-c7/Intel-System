import { createHash } from 'node:crypto';
import { rename, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCidr, parseFeed, parseIpAddress } from '../src/lib/officialBotFeeds.ts';

const signer = 'https://chatgpt.com';
const directory = new URL('/.well-known/http-message-signatures-directory', signer);
const registrant = 'ORG-OA1485-RIPE';
const ripeSearch = new URL('https://rest.db.ripe.net/search.json');
ripeSearch.search = new URLSearchParams([
  ['source', 'RIPE'],
  ['inverse-attribute', 'org'],
  ['type-filter', 'inet6num'],
  ['type-filter', 'inetnum'],
  ['query-string', registrant],
  ['flags', 'no-referenced'],
]).toString();
const day = 86_400_000;
const radarUrl = 'https://api.cloudflare.com/client/v4/radar/bots/chatgpt-agent';
const crawlerIds = ['gptbot', 'chatgpt-user', 'searchbot', 'openai-adsbot'];
export const evidenceFiles = [
  'src/lib/chatgptCloudBrowserKeys.json',
  'src/server/network/openAiAllocations.json',
];

async function json(url, { allowNoRipeEntries = false, token, fetcher = fetch } = {}) {
  const response = await fetcher(url, {
    headers: {
      Accept: 'application/json, application/rdap+json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    redirect: 'error',
    signal: AbortSignal.timeout(15_000),
  });
  if ((!response.ok && !(allowNoRipeEntries && response.status === 404)) || !response.body) throw new Error('Unexpected snapshot HTTP status: ' + response.status);
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 128 * 1024) throw new Error('Snapshot exceeds 128 KiB');
      chunks.push(value);
    }
  } finally {
    await reader.cancel();
  }
  const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (response.ok) return body;
  if (body.errormessages?.errormessage?.some(({ text }) => text.startsWith('ERROR:101:'))) {
    return { objects: { object: [] } };
  }
  throw new Error('Unexpected RIPE search response');
}

export function parseKeys(body, now) {
  if (body?.signature_agent !== signer || body.purpose !== 'ai' ||
      !Array.isArray(body.keys) || body.keys.length > 16) {
    throw new Error('Invalid ChatGPT key directory');
  }
  const ids = new Set();
  const keys = [];
  for (const { kty, crv, x, use, kid, nbf, exp } of body.keys) {
    if (kty !== 'OKP' || crv !== 'Ed25519' || use !== 'sig' ||
        typeof x !== 'string' || !/^[\w-]{43}$/.test(x) ||
        Buffer.from(x, 'base64url').toString('base64url') !== x ||
        !Number.isSafeInteger(nbf) || !Number.isSafeInteger(exp) || exp <= nbf) {
      throw new Error('Invalid ChatGPT signing key');
    }
    const thumbprint = createHash('sha256').update(JSON.stringify({ crv, kty, x })).digest('base64url');
    if (thumbprint !== kid || ids.has(kid)) throw new Error('Invalid or duplicate ChatGPT key ID');
    ids.add(kid);
    if (exp * 1000 > now) {
      // Reserve exact expirations for near-term keys. For longer-lived keys use a
      // conservative UTC-day boundary so a sliding upstream expiry does not redeploy
      // on each poll. Never round up and never change the upstream activation time.
      const expiry = exp * 1000 - now > 3 * day ? Math.floor(exp / 86_400) * 86_400 : exp;
      keys.push({ kty, crv, x, kid, nbf, exp: expiry > nbf ? expiry : exp });
    }
  }
  return { source: directory.href, validUntil: freshnessDeadline(now, 2), keys: keys.sort((a, b) => a.nbf - b.nbf || a.kid.localeCompare(b.kid)) };
}

function freshnessDeadline(now, days) {
  return new Date((Math.floor(now / day) + days) * day).toISOString();
}

function ipv4Value(ip) {
  const address = parseIpAddress(ip);
  if (address?.version !== 4) throw new Error('Invalid IPv4 in RIPE data');
  return Number(address.value);
}

function asCidr(range) {
  if (range.includes(':') && parseCidr(range, 6)) return range;
  const match = /^([\d.]+) - ([\d.]+)$/.exec(range);
  if (match) {
    const start = ipv4Value(match[1]);
    const bits = Math.log2(ipv4Value(match[2]) - start + 1);
    if (Number.isInteger(bits) && bits >= 0 && start % (2 ** bits) === 0) {
      return match[1] + '/' + (32 - bits);
    }
  }
  throw new Error('Unrecognized or unaligned RIPE allocation');
}

async function registeredAllocations(body, { now, fetcher }) {
  const entries = body.objects?.object;
  if (!Array.isArray(entries) || entries.length > 32) {
    throw new Error('Unexpected RIPE result count');
  }
  const prefixes = new Set();
  const excludedPrefixes = new Set();
  const routeOrigins = {};
  for (const entry of entries) {
    const attrs = entry.attributes.attribute;
    const network = attrs.find(({ name }) => name === 'inetnum' || name === 'inet6num')?.value;
    if (!network || !attrs.some(({ name, value }) => name === 'org' && value === registrant)) {
      throw new Error('RIPE allocation missing exact registrant');
    }
    const prefix = asCidr(network);
    const rdap = await json(new URL('/ip/' + prefix, 'https://rdap.db.ripe.net'), { fetcher });
    const cidrs = rdap.cidr0_cidrs ?? [];
    if (cidrs.length !== 1 || !rdap.status?.includes('active') ||
        !rdap.entities?.some((entity) => entity.handle === registrant && entity.roles?.includes('registrant'))) {
      throw new Error('RDAP did not confirm active registered allocation: ' + prefix);
    }
    const [cidr] = cidrs;
    const rdapPrefix = (cidr.v4prefix ?? cidr.v6prefix) + '/' + cidr.length;
    const family = prefix.includes(':') ? 6 : 4;
    const listed = parseCidr(prefix, family);
    const confirmed = parseCidr(rdapPrefix, family);
    if (!listed || !confirmed || listed.prefixLen !== confirmed.prefixLen || listed.network !== confirmed.network) {
      throw new Error('RDAP prefix mismatch');
    }
    prefixes.add(rdapPrefix);
    const descendantsUrl = new URL(ripeSearch);
    descendantsUrl.searchParams.delete('inverse-attribute');
    descendantsUrl.searchParams.set('flags', 'no-referenced');
    descendantsUrl.searchParams.append('flags', 'M');
    descendantsUrl.searchParams.set('type-filter', prefix.includes(':') ? 'inet6num' : 'inetnum');
    descendantsUrl.searchParams.set('query-string', prefix);
    const descendants = (await json(descendantsUrl, { allowNoRipeEntries: true, fetcher })).objects?.object;
    if (!Array.isArray(descendants) || descendants.length > 128) {
      throw new Error('Unexpected RIPE more-specific result count');
    }
    for (const child of descendants) {
      const fields = child.attributes.attribute;
      if (fields.some(({ name, value }) => name === 'org' && value === registrant)) continue;
      const range = fields.find(({ name }) => name === 'inetnum' || name === 'inet6num')?.value;
      if (!range) throw new Error('Missing RIPE child range');
      const childPrefix = parseCidr(asCidr(range), family);
      if (!childPrefix || childPrefix.prefixLen <= confirmed.prefixLen ||
          (childPrefix.network & confirmed.mask) !== confirmed.network) {
        throw new Error('RIPE child range outside confirmed allocation');
      }
      excludedPrefixes.add(childPrefix.cidr);
    }
    // BGP is corroborating metadata. Only note an origin for the same exact
    // prefix, and never use it to decide whether the registration is OpenAI.
    try {
      const routeUrl = new URL('https://stat.ripe.net/data/network-info/data.json');
      routeUrl.searchParams.set('resource', rdapPrefix.split('/')[0]);
      const { data } = await json(routeUrl, { fetcher });
      const routed = parseCidr(data?.prefix, family);
      if (routed?.network === confirmed.network && routed.prefixLen === confirmed.prefixLen &&
          Array.isArray(data.asns) && data.asns.length <= 16 &&
          data.asns.every((asn) => /^\d{1,10}$/.test(String(asn)))) {
        routeOrigins[rdapPrefix] = [...new Set(data.asns.map(String))].sort();
      }
    } catch {
      console.warn('RIPEstat route corroboration unavailable for ' + rdapPrefix);
    }
  }
  return {
    source: ripeSearch.href,
    registrant,
    validUntil: freshnessDeadline(now, 8),
    prefixes: [...prefixes].sort(),
    excludedPrefixes: [...excludedPrefixes].sort(),
    routeOrigins: Object.fromEntries(Object.entries(routeOrigins).sort()),
  };
}

async function crawlerSnapshot({ fetcher }) {
  const results = await Promise.all(crawlerIds.map(async (id) => {
    const url = 'https://openai.com/' + (id === 'openai-adsbot' ? 'adsbot' : id) + '.json';
    const body = await json(url, { fetcher });
    const parsed = parseFeed(body);
    if (!Array.isArray(body?.prefixes) || body.prefixes.length > 2048 || parsed.rejectedCount ||
        parsed.prefixes.some(({ prefixLen, version }) => prefixLen < (version === 4 ? 8 : 16))) {
      throw new Error('Invalid scoped OpenAI feed: ' + id);
    }
    return [id, [...new Set(parsed.prefixes.map(({ cidr }) => cidr))].sort()];
  }));
  return Object.fromEntries(results);
}

async function radarMetadata(token, fetcher) {
  if (!token) throw new Error('Missing read-only OpenAI Radar token');
  const { success, result } = await json(radarUrl, { token, fetcher });
  const bot = result?.bot ?? result;
  if (success !== true || bot?.slug !== 'chatgpt-agent' ||
      typeof bot.operator !== 'string' || !/^openai(?:[ ,]+(?:inc\.?|llc))?$/i.test(bot.operator)) {
    throw new Error('Unexpected Radar ChatGPT catalog entry');
  }
  const category = Array.isArray(bot.category) ? bot.category[0] : bot.category;
  const fields = { name: bot.name, category, kind: bot.kind };
  if (Object.values(fields).some((value) => typeof value !== 'string' ||
      !value.trim() || value.length > 120 || /[\x00-\x1f\x7f]/.test(value))) {
    throw new Error('Invalid Radar ChatGPT catalog metadata');
  }
  // Catalog values are informational. No catalog URL, UA pattern or key becomes a trust anchor.
  return { source: radarUrl, slug: bot.slug, operator: 'OpenAI', ...fields };
}

async function replaceJson(file, value) {
  const temporary = file + '.' + process.pid + '.tmp';
  try {
    await writeFile(temporary, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
    await rename(temporary, file);
  } finally {
    await rm(temporary, { force: true });
  }
}

export async function refreshEvidence({ root, now = Date.now(), radarToken, fetcher = fetch }) {
  const [directoryBody, ripeBody, crawlerFeeds, metadata] = await Promise.all([
    json(directory, { fetcher }),
    json(ripeSearch, { allowNoRipeEntries: true, fetcher }),
    crawlerSnapshot({ fetcher }),
    radarToken ? radarMetadata(radarToken, fetcher) : null,
  ]);
  const keyEvidence = { ...parseKeys(directoryBody, now), radar: metadata };
  const networkEvidence = { ...await registeredAllocations(ripeBody, { now, fetcher }), crawlerFeeds };
  // Nothing is replaced before all required sources have passed validation.
  await replaceJson(resolve(root, evidenceFiles[0]), keyEvidence);
  await replaceJson(resolve(root, evidenceFiles[1]), networkEvidence);
  console.log('Validated ' + keyEvidence.keys.length + ' ChatGPT keys and ' +
    networkEvidence.prefixes.length + ' RIPE allocations.');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const radarToken = process.env.OPENAI_RADAR_READ_TOKEN;
  if (process.argv.includes('--require-radar') && !radarToken) throw new Error('Missing read-only OpenAI Radar token');
  await refreshEvidence({ root: fileURLToPath(new URL('../', import.meta.url)), radarToken });
}
