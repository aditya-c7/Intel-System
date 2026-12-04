import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { evidenceFiles, parseKeys, refreshEvidence } from './refresh-openai-evidence.mjs';
import { activeDeployment, assertEvidenceOnly, promoteEvidence, releaseTag } from './release-openai-evidence.mjs';

const now = Date.parse('2026-12-04T03:00:00Z');
const sec = now / 1000;
const day = 86_400;
const signer = 'https://chatgpt.com';
const sourceFingerprint = 'a'.repeat(64);

function signingKey(number, nbf = sec - 60, exp = sec + 5 * day) {
  const x = Buffer.alloc(32, number).toString('base64url');
  const fields = { crv: 'Ed25519', kty: 'OKP', x };
  const kid = createHash('sha256').update(JSON.stringify(fields)).digest('base64url');
  return { ...fields, kid, use: 'sig', nbf, exp };
}

const existing = signingKey(1);
const upcoming = signingKey(2, sec + 3600);
const expired = signingKey(3, sec - 3600, sec - 60);
const directory = (...keys) => ({ signature_agent: signer, purpose: 'ai', keys });

test('validates key IDs and activates upcoming keys according to upstream times', () => {
  const snapshot = parseKeys(directory(existing, upcoming, expired), now);
  assert.deepEqual(snapshot.keys.map(({ kid }) => kid), [existing.kid, upcoming.kid]);
  assert.equal(snapshot.keys[1].nbf, upcoming.nbf);
  assert.ok(snapshot.keys[0].exp <= existing.exp);
  assert.ok(Date.parse(snapshot.validUntil) - now <= 2 * day * 1000);
  assert.deepEqual(parseKeys(directory(upcoming), now).keys.map(({ kid }) => kid), [upcoming.kid]);
  assert.deepEqual(parseKeys(directory(), now).keys, []);
  assert.throws(() => parseKeys(directory(existing, existing), now), /duplicate|key ID/);
  assert.throws(() => parseKeys(directory({ ...existing, kid: upcoming.kid }), now), /key ID/);
  assert.throws(() => parseKeys({ ...directory(existing), signature_agent: 'https://example.invalid' }, now));
});

function officialSources({ failed, v6 = '2001:db8:10::/48', keys = [existing, upcoming], removedNetwork = false,
  crawlerPrefix = '192.0.2.0/24', radarName = 'ChatGPT cloud browser' } = {}) {
  return async (input, options) => {
    const url = new URL(input);
    assert.equal(options.redirect, 'error');
    if (url.hostname !== 'api.cloudflare.com') assert.ok(!options.headers.Authorization);
    if (url.hostname === failed) return Response.json({}, { status: 503 });
    if (url.hostname === 'chatgpt.com') return Response.json(directory(...keys));
    if (url.hostname === 'api.cloudflare.com') {
      assert.equal(options.headers.Authorization, 'Bearer fixture');
      return Response.json({ success: true, result: { bot: {
        slug: 'chatgpt-agent', operator: 'OpenAI', name: radarName, category: 'AI_ASSISTANT', kind: 'AGENT',
      } } });
    }
    const v4 = '198.51.100.0/24';
    if (url.hostname === 'stat.ripe.net') {
      const prefix = url.searchParams.get('resource').includes(':') ? v6 : v4;
      return Response.json({ data: { prefix, asns: ['13335'] } });
    }
    if (url.hostname === 'rdap.db.ripe.net') {
      const [base, length] = url.pathname.slice(4).split('/');
      return Response.json({
        status: ['active'], entities: [{ handle: 'ORG-OA1485-RIPE', roles: ['registrant'] }],
        cidr0_cidrs: [{ [base.includes(':') ? 'v6prefix' : 'v4prefix']: base, length: Number(length) }],
      });
    }
    if (url.hostname === 'openai.com') return Response.json({
      prefixes: [{ ipv4Prefix: crawlerPrefix }, { ipv6Prefix: '2001:db8:50::/48' }],
    });
    assert.equal(url.hostname, 'rest.db.ripe.net');
    const ripe = (name, value, org) => ({ attributes: { attribute: [{ name, value }, { name: 'org', value: org }] } });
    if (url.searchParams.getAll('flags').includes('M')) {
      const cidr = url.searchParams.get('query-string');
      if (cidr === v6) return Response.json({ objects: { object: [
        ripe('inet6num', v6.replace('::/48', ':ffff::/64'), 'OTHER-ORG'),
      ] } });
      return Response.json({ errormessages: { errormessage: [{ text: 'ERROR:101: no entries found' }] } }, { status: 404 });
    }
    if (removedNetwork) return Response.json({
      errormessages: { errormessage: [{ text: 'ERROR:101: no entries found' }] },
    }, { status: 404 });
    return Response.json({ objects: { object: [
      ripe('inet6num', v6, 'ORG-OA1485-RIPE'),
      ripe('inetnum', '198.51.100.0 - 198.51.100.255', 'ORG-OA1485-RIPE'),
    ] } });
  };
}

test('refreshes only JSON, ignores metadata order, handles changes and recovers after source failure', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'intel-openai-evidence-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const file of evidenceFiles) await mkdir(dirname(join(root, file)), { recursive: true });
  const refresh = (source, time = now) => refreshEvidence({ root, now: time, radarToken: 'fixture', fetcher: officialSources(source) });
  const network = async () => JSON.parse(await readFile(join(root, evidenceFiles[1]), 'utf8'));
  await refresh({});
  assert.deepEqual((await network()).prefixes, ['198.51.100.0/24', '2001:db8:10::/48']);
  assert.deepEqual((await network()).excludedPrefixes, ['2001:db8:10:ffff::/64']);
  assert.deepEqual((await network()).routeOrigins['198.51.100.0/24'], ['13335']);
  assert.deepEqual((await network()).crawlerFeeds.gptbot, ['192.0.2.0/24', '2001:db8:50::/48'].sort());
  const first = await releaseTag(sourceFingerprint, root);
  await refresh({ keys: [upcoming, { ...existing, exp: existing.exp + 100 }] }, now + 5000);
  assert.equal(await releaseTag(sourceFingerprint, root), first);
  await assert.rejects(refresh({ failed: 'chatgpt.com' }), /HTTP status: 503/);
  await assert.rejects(refresh({ failed: 'api.cloudflare.com' }), /HTTP status: 503/);
  await assert.rejects(refresh({ crawlerPrefix: '192.0.2.1/24' }), /Invalid scoped/);
  assert.equal(await releaseTag(sourceFingerprint, root), first);
  await refresh({ keys: [upcoming], v6: '2001:db8:11::/48', radarName: 'Renamed cloud browser' });
  assert.notEqual(await releaseTag(sourceFingerprint, root), first);
  assert.deepEqual((await network()).prefixes, ['198.51.100.0/24', '2001:db8:11::/48']);
  const keySnapshot = JSON.parse(await readFile(join(root, evidenceFiles[0]), 'utf8'));
  assert.deepEqual(keySnapshot.keys.map(({ kid }) => kid), [upcoming.kid]);
  assert.equal(keySnapshot.radar.name, 'Renamed cloud browser');
  await refresh({ removedNetwork: true });
  assert.deepEqual((await network()).prefixes, []);
  assertEvidenceOnly(evidenceFiles.map((file) => ' M ' + file).join('\n'));
  assert.throws(() => assertEvidenceOnly(' M server.ts'));
  assert.throws(() => assertEvidenceOnly('?? ' + evidenceFiles[0]));
});

const previous = '12345678-1234-1234-1234-123456789abc';
const next = '12345678-1234-1234-1234-123456789abd';
const versionId = '12345678-1234-1234-1234-123456789abe';
const tag = 'candidate';

test('reads latest single-version deployment and rejects traffic splits', () => {
  const current = { id: next, created_on: '2026-12-04T01:00:00Z',
    versions: [{ percentage: 100, version_id: versionId }], annotations: { 'workers/message': tag } };
  const earlier = { ...current, id: previous, created_on: '2026-12-03T01:00:00Z' };
  const payload = { success: true, result: { deployments: [earlier, current] } };
  assert.deepEqual(activeDeployment(payload), { deploymentId: next, versionId, tag });
  current.versions[0].percentage = 50;
  assert.throws(() => activeDeployment(payload), /traffic split/);
});

test('guards promotion, preserves active release on failures, retries and skips identical releases', async () => {
  let active = { deploymentId: previous, tag: 'older' };
  let uploads = 0;
  let promotes = 0;
  const dependencies = {
    tag, previous, readActive: async () => active, assertMain: async () => {},
    upload: async () => { uploads++; return versionId; },
    promote: async (id, expected) => {
      promotes++;
      active = { deploymentId: next, versionId: id, tag: expected };
    },
    delay: async () => {},
  };
  await assert.rejects(promoteEvidence({ ...dependencies, upload: async () => { throw new Error('upload failed'); } }), /upload failed/);
  assert.equal(active.deploymentId, previous);
  await assert.rejects(promoteEvidence({ ...dependencies, promote: async () => { throw new Error('promotion failed'); } }), /promotion failed/);
  assert.equal(active.deploymentId, previous);
  await assert.rejects(promoteEvidence({ ...dependencies, upload: async () => {
    active = { deploymentId: next, tag: 'racing release' };
    return versionId;
  } }), /moved during upload/);
  assert.equal(promotes, 0);
  active = { deploymentId: previous, tag: 'older' };
  assert.equal(await promoteEvidence(dependencies), 'promoted');
  assert.equal(await promoteEvidence(dependencies), 'unchanged');
  assert.equal(promotes, 1);
  assert.equal(uploads, 2);
});
