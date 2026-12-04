import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { isIP } from 'node:net';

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
const now = Date.now();

async function json(url, allowNoRipeEntries = false) {
  const response = await fetch(url, {
    headers: { Accept: 'application/json, application/rdap+json' },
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

function parseKeys(body) {
  if (body.signature_agent !== signer || !Array.isArray(body.keys) ||
      body.keys.length === 0 || body.keys.length > 16) {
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
    if (exp * 1000 > now) keys.push({ kty, crv, x, kid, nbf, exp });
  }
  if (!keys.some(({ nbf }) => nbf * 1000 <= now)) throw new Error('No currently valid ChatGPT key');
  return { source: directory.href, keys: keys.sort((a, b) => a.nbf - b.nbf || a.kid.localeCompare(b.kid)) };
}

function ipv4Value(ip) {
  if (isIP(ip) !== 4) throw new Error('Invalid IPv4 in RIPE data');
  return ip.split('.').reduce((value, part) => value * 256 + Number(part), 0);
}

function asCidr(range) {
  if (range.includes(':') && /^([0-9a-f:]+)\/\d{1,3}$/i.test(range)) return range;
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

async function registeredAllocations(body) {
  const entries = body.objects?.object;
  if (!Array.isArray(entries) || entries.length === 0 || entries.length > 32) {
    throw new Error('Unexpected RIPE result count');
  }
  const prefixes = new Set();
  const excludedPrefixes = new Set();
  for (const entry of entries) {
    const attrs = entry.attributes.attribute;
    const network = attrs.find(({ name }) => name === 'inetnum' || name === 'inet6num')?.value;
    if (!network || !attrs.some(({ name, value }) => name === 'org' && value === registrant)) {
      throw new Error('RIPE allocation missing exact registrant');
    }
    const prefix = asCidr(network);
    const rdap = await json(new URL('/ip/' + prefix, 'https://rdap.db.ripe.net'));
    const cidrs = rdap.cidr0_cidrs ?? [];
    if (cidrs.length !== 1 || !rdap.status?.includes('active') ||
        !rdap.entities?.some((entity) => entity.handle === registrant && entity.roles?.includes('registrant'))) {
      throw new Error('RDAP did not confirm active registered allocation: ' + prefix);
    }
    const [cidr] = cidrs;
    const rdapPrefix = (cidr.v4prefix ?? cidr.v6prefix) + '/' + cidr.length;
    if (rdapPrefix.toLowerCase() !== prefix.toLowerCase()) throw new Error('RDAP prefix mismatch');
    prefixes.add(rdapPrefix);
    const descendantsUrl = new URL(ripeSearch);
    descendantsUrl.searchParams.delete('inverse-attribute');
    descendantsUrl.searchParams.set('flags', 'no-referenced');
    descendantsUrl.searchParams.append('flags', 'M');
    descendantsUrl.searchParams.set('type-filter', prefix.includes(':') ? 'inet6num' : 'inetnum');
    descendantsUrl.searchParams.set('query-string', prefix);
    const descendants = (await json(descendantsUrl, true)).objects?.object;
    if (!Array.isArray(descendants) || descendants.length > 128) {
      throw new Error('Unexpected RIPE more-specific result count');
    }
    for (const child of descendants) {
      const fields = child.attributes.attribute;
      if (fields.some(({ name, value }) => name === 'org' && value === registrant)) continue;
      const range = fields.find(({ name }) => name === 'inetnum' || name === 'inet6num')?.value;
      if (!range) throw new Error('Missing RIPE child range');
      excludedPrefixes.add(asCidr(range));
    }
  }
  // Bound stale attribution and keep the daily drift check stable within each month.
  const date = new Date(now);
  const validUntil = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 2, 1)).toISOString();
  return { source: ripeSearch.href, registrant, validUntil,
    prefixes: [...prefixes].sort(), excludedPrefixes: [...excludedPrefixes].sort() };
}

const [directoryBody, ripeBody] = await Promise.all([json(directory), json(ripeSearch)]);
const keys = parseKeys(directoryBody);
const allocations = await registeredAllocations(ripeBody);
await Promise.all([
  writeFile(new URL('../src/lib/chatgptCloudBrowserKeys.json', import.meta.url), JSON.stringify(keys, null, 2) + '\n'),
  writeFile(new URL('../src/server/network/openAiAllocations.json', import.meta.url), JSON.stringify(allocations, null, 2) + '\n'),
]);
console.log('Validated ' + keys.keys.length + ' ChatGPT keys and ' + allocations.prefixes.length + ' RIPE allocations.');
