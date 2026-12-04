import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createHash, createHmac } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const state = await mkdtemp(join(tmpdir(), 'intel-worker-'));
const port = 18789;
const base = `http://127.0.0.1:${port}`;
const secret = 'local-test-only-secret-with-more-than-32-characters';
let child;
let logs = '';

async function request(path, init = {}) {
  return fetch(base + path, { ...init, signal: AbortSignal.timeout(30000) });
}
async function start() {
  logs = '';
  const args = [
    '--yes', 'wrangler@4.161.0', 'dev', '--ip', '127.0.0.1', '--port', String(port),
    '--inspector-port', '0', '--persist-to', state, '--var', `VISITOR_HMAC_SECRET:${secret}`,
  ];
  const options = {
    detached: true,
    env: { ...process.env, WRANGLER_SEND_METRICS: 'false' },
    stdio: ['ignore', 'pipe', 'pipe'],
  };
  if (process.platform === 'win32') {
    const npx = join(dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npx-cli.js');
    child = spawn(process.execPath, [npx, ...args], { ...options, detached: false, windowsHide: true });
  } else {
    child = spawn('npx', args, options);
  }
  child.stdout.on('data', chunk => { logs += chunk; });
  child.stderr.on('data', chunk => { logs += chunk; });
  let launchError;
  child.on('error', error => { launchError = error; });
  for (let i = 0; i < 120; i++) {
    if (launchError) throw launchError;
    if (child.exitCode !== null) throw new Error(logs);
    try {
      const response = await request('/api/health');
      if (response.status === 200 && (await response.json()).status === 'ok') return;
    } catch {}
    await delay(500);
  }
  throw new Error(`Worker startup timed out:\n${logs}`);
}
async function stop() {
  if (!child) return;
  const processToStop = child;
  child = undefined;
  if (process.platform === 'win32') {
    // Negative-PID process-group signals are POSIX-only and are a no-op on
    // Windows. Kill the whole process tree (cmd -> npx -> wrangler -> workerd)
    // instead, otherwise stale workers keep port 18789 and its file handles.
    try { spawnSync('taskkill', ['/PID', String(processToStop.pid), '/T', '/F'], { stdio: 'ignore' }); } catch {}
    await delay(1000);
    return;
  }
  try { process.kill(-processToStop.pid, 'SIGTERM'); } catch {}
  await delay(1000);
  try { process.kill(-processToStop.pid, 'SIGKILL'); } catch {}
}
const post = (path, body) => request(path, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});

try {
  // ---------------------------------------------------------------- phase A: live behaviour
  await start();

  // D2 signing + strip contract (static). The Worker stamps x-intel-edge-geo on the OUTBOUND
  // request to the backend, not on the HTTP response, so verify the source contract textually
  // instead of expecting the header on a response. /api/health is a native route that never
  // reaches forwardApiRequest, so the runtime non-reflection check below cannot prove stripping.
  const workerSource = await readFile(new URL('../worker/index.js', import.meta.url), 'utf8');
  for (const [label, marker] of [
    ['env-aware edge-geo builder', 'async function buildEdgeGeoHeader(request, env)'],
    ['exact HMAC input bytes', 'const signedPayloadText = JSON.stringify(payload)'],
    ['sig appended after signing', 'payload.sig = await hmacSha256Hex(secret, signedPayloadText)'],
    ['untrusted headers deleted before forwarding', 'for (const name of UNTRUSTED_FORWARD_HEADERS) headers.delete(name)'],
    ['stamp on the forwarded request', 'headers.set(EDGE_GEO_HEADER, await buildEdgeGeoHeader(request, env))'],
    ['edge identity from actual proof', 'function identityFromEdgeProof('],
  ]) {
    assert.ok(workerSource.includes(marker), `worker/index.js must contain ${label}: ${marker}`);
  }
  assert.ok(!workerSource.includes('identityFromAgent(info)'),
    'edge identity must not come from a registry proof requirement');

  // The deny-list itself must cover the geo header and both forwarded-IP spellings.
  const untrustedStart = workerSource.indexOf('const UNTRUSTED_FORWARD_HEADERS = [');
  const untrustedEnd = workerSource.indexOf('];', untrustedStart);
  assert.ok(untrustedStart >= 0 && untrustedEnd > untrustedStart,
    'worker/index.js must declare UNTRUSTED_FORWARD_HEADERS');
  const untrustedHeaders = workerSource.slice(untrustedStart, untrustedEnd);
  for (const name of ['x-intel-edge-geo', 'x-forwarded-for', 'forwarded']) {
    assert.ok(untrustedHeaders.includes(`'${name}'`),
      `UNTRUSTED_FORWARD_HEADERS must list '${name}'`);
  }

  // Deployment contract (static, read-only). wrangler.jsonc is JSONC: a naive // strip would
  // also truncate the https:// URL in $schema, so walk the text and only drop // that starts
  // outside a string literal. The preview environment must re-declare the plain var and the
  // DO binding with no script_name (isolated namespace), while production must keep both.
  const wranglerText = await readFile(new URL('../wrangler.jsonc', import.meta.url), 'utf8');
  const stripLineComments = text => {
    let out = '';
    let inString = false;
    let escaped = false;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (inString) {
        out += char;
        if (escaped) escaped = false;
        else if (char === '\\') escaped = true;
        else if (char === '"') inString = false;
        continue;
      }
      if (char === '"') { inString = true; out += char; continue; }
      if (char === '/' && text[i + 1] === '/') {
        while (i < text.length && text[i] !== '\n') i++;
        if (i < text.length) out += '\n';
        continue;
      }
      out += char;
    }
    return out;
  };
  const wranglerConfig = JSON.parse(stripLineComments(wranglerText));

  assert.equal(wranglerConfig.previews?.vars?.EDGE_GEO_VERIFY, '1',
    'wrangler.jsonc previews.vars.EDGE_GEO_VERIFY must be "1"');
  const previewBindings = wranglerConfig.previews?.durable_objects?.bindings;
  assert.ok(Array.isArray(previewBindings),
    'wrangler.jsonc previews.durable_objects.bindings must be an array');
  const previewVisitorStore = previewBindings.find(binding => binding?.name === 'VISITOR_STORE');
  assert.ok(previewVisitorStore,
    'wrangler.jsonc previews.durable_objects.bindings must include VISITOR_STORE');
  assert.equal(previewVisitorStore.class_name, 'VisitorStore',
    'preview VISITOR_STORE binding must declare class_name "VisitorStore"');
  assert.ok(!('script_name' in previewVisitorStore),
    'preview VISITOR_STORE binding must not set script_name (preview-isolated namespace)');

  assert.equal(wranglerConfig.vars?.EDGE_GEO_VERIFY, '1',
    'wrangler.jsonc vars.EDGE_GEO_VERIFY must remain "1"');
  const prodBindings = wranglerConfig.durable_objects?.bindings;
  assert.ok(Array.isArray(prodBindings),
    'wrangler.jsonc durable_objects.bindings must be an array');
  assert.ok(prodBindings.some(binding =>
    binding?.name === 'VISITOR_STORE' && binding?.class_name === 'VisitorStore'),
    'wrangler.jsonc durable_objects.bindings must keep VISITOR_STORE / VisitorStore');

  const missing = await request('/api/not-found', { headers: { 'Sec-Fetch-Mode': 'navigate' } });
  assert.equal(missing.status, 404);
  assert.match(missing.headers.get('content-type'), /application\/json/);
  await missing.text();

  const head = await request('/api/network/ping', { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');

  const ping = await request('/api/network/ping');
  assert.equal(ping.status, 200);
  assert.equal((await ping.json()).ok, true);

  const created = await post('/api/visitor/identify', { pageLoadId: 'worker-regression' });
  assert.equal(created.status, 200);
  const identity = await created.json();
  assert.match(identity.visitorId, /^vid_/);
  // Workerd accepts an explicit connecting address for this local fixture. The cookie is
  // minted with the local-only secret to exercise the production continuation path.
  const agentIp = '2a13:9500:1e4:13b3::1d2:d2';
  const agentUa = 'Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/142.0';
  const hash = (value) => createHash('sha256').update(value).digest('hex').slice(0, 16);
  const now = Date.now();
  const keySnapshot = JSON.parse(await readFile(new URL('../src/lib/chatgptCloudBrowserKeys.json', import.meta.url)));
  const currentKey = keySnapshot.keys.find(({ nbf, exp }) => nbf * 1000 <= now && now < exp * 1000);
  const signAttestation = (keyId) => {
    const payload = Buffer.from(JSON.stringify({
      op: 'OpenAI', agentId: 'openai_agent', signer: 'chatgpt.com', keyId,
      host: new URL(base).host, uaHash: hash(agentUa), ipHash: hash(agentIp),
      checkedAtMs: now, exp: now + 60_000,
    })).toString('base64url');
    const mac = createHmac('sha256', secret).update('intel:wba-page:v1:' + payload).digest('base64url');
    return 'intel_wba=' + payload + '.' + mac;
  };
  const attestedCookie = signAttestation(currentKey?.kid ?? 'expired-test-key');
  const identifyAgent = (id, extra = {}, ip = agentIp) => request('/api/visitor/identify', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json', 'User-Agent': agentUa, 'CF-Connecting-IP': ip,
      ...extra,
    },
    body: JSON.stringify({ pageLoadId: id }),
  });
  const signedFollowup = await identifyAgent('attestation-valid', { Cookie: attestedCookie });
  assert.equal(signedFollowup.status, 200);
  const carried = await signedFollowup.json();
  if (currentKey && now < Date.parse(keySnapshot.validUntil)) {
    assert.equal(carried.bot_info?.name, 'ChatGPT Cloud Browser \u2014 OpenAI');
    assert.equal(carried.bot_info?.identity, 'signed');
    assert.equal(carried.envelope?.server_verified?.agent_proof_method, 'page_attestation');
    assert.equal(carried.envelope?.automation?.signerHost, 'chatgpt.com');
    assert.equal(carried.envelope?.automation?.signatureCheckedAtMs, now);
  } else {
    assert.equal(carried.envelope?.automation?.verifiedAgentId, null, 'expired key evidence must fail closed');
  }
  const unsignedFollowup = await identifyAgent('cloud-network-only');
  const associated = await unsignedFollowup.json();
  const networkSnapshot = JSON.parse(await readFile(new URL('../src/server/network/openAiAllocations.json', import.meta.url)));
  if (now >= Date.parse(networkSnapshot.validUntil)) {
    assert.equal(associated.envelope?.network?.rdap_netblock_org, null);
  } else if (associated.envelope?.network?.rdap_netblock_org === 'OpenAI') {
    assert.equal(associated.bot_info?.name, 'OpenAI-associated automation (Unverified)');
    assert.equal(associated.bot_info?.identity, 'unknown');
  }
  const invalidFollowup = await identifyAgent('attestation-blocked', {
    Cookie: attestedCookie, 'Signature-Agent': '"https://chatgpt.com"',
  });
  const invalid = await invalidFollowup.json();
  assert.equal(invalid.envelope?.automation?.signatureStatus, 'invalid');
  assert.equal(invalid.envelope?.automation?.verifiedAgentId, null);
  const revoked = await identifyAgent('attestation-revoked-key', { Cookie: signAttestation('removed-key-fixture') });
  assert.equal((await revoked.json()).envelope?.automation?.verifiedAgentId, null);
  const changeIp = await identifyAgent('attestation-unbound', { Cookie: attestedCookie }, '1.1.1.1');
  assert.equal((await changeIp.json()).envelope?.automation?.verifiedAgentId, null);

  const forbidden = await request(`/api/visitor/history/${identity.visitorId}`);
  assert.equal(forbidden.status, 403);
  await forbidden.text();

  // Runtime smoke check only: a forged inbound x-intel-edge-geo must not be reflected and must
  // not disturb the route (status 200). This native route does not exercise forwardApiRequest;
  // stripping is asserted against the worker source above, not inferred from this request.
  const forgedGeo = encodeURIComponent(JSON.stringify({
    v: 1, country: 'ZZ', city: 'Forgedville', sig: 'f'.repeat(64),
  }));
  const withForgedGeo = await request('/api/health', {
    headers: { 'x-intel-edge-geo': forgedGeo },
  });
  assert.equal(withForgedGeo.status, 200);
  for (const [name, value] of withForgedGeo.headers) {
    assert.ok(!`${name}: ${value}`.includes('Forgedville'),
      `client-supplied geo must not be reflected in response header ${name}`);
  }
  const forgedBody = await withForgedGeo.text();
  assert.ok(!forgedBody.includes('Forgedville'),
    'client-supplied geo must not be reflected in the response body');

  for (const path of ['/', '/dashboard/deep-link']) {
    const page = await request(path, { headers: { 'Sec-Fetch-Mode': 'navigate' } });
    assert.equal(page.status, 200);
    assert.match(page.headers.get('content-type'), /text\/html/);
    await page.text();
  }

  // A crawler UA alone is a claim, not proof. Edge headers must never say Verified/Signed
  // without real Cloudflare Bot Management or RFC 9421 proof (the identify path reports Spoofed).
  const claimedCrawler = await request('/', {
    headers: {
      'Sec-Fetch-Mode': 'navigate',
      'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
    },
  });
  assert.equal(claimedCrawler.status, 200);
  const claimedIdentity = claimedCrawler.headers.get('X-Intel-Bot-Identity');
  assert.ok(!['verified', 'signed'].includes(claimedIdentity),
    `fake crawler UA must not be labelled ${claimedIdentity}`);
  await claimedCrawler.text();

  // ------------------------------------------------- phase B: restart persistence
  await stop();
  await start();
  assert.equal((await request('/api/health')).status, 200);
  assert.equal((await request('/api/network/ping')).status, 200);
  const history = await request(`/api/visitor/history/${identity.visitorId}`, {
    headers: { 'X-Visitor-Token': identity.visitorToken },
  });
  assert.equal(history.status, 200);
  assert.equal((await history.json()).visits.length, 1);
  // Identity keeps working after a Worker restart without losing the recorded history above.
  assert.equal((await post('/api/visitor/identify', { pageLoadId: 'restart-check' })).status, 200);

  console.log('Workers routing, identity/auth, SPA fallback and restart persistence checks passed.');
} catch (error) {
  console.error(logs);
  throw error;
} finally {
  await stop();
  // On Windows, Miniflare can briefly keep a handle open on its cache object
  // (miniflare-CacheObject), so rm may fail with EBUSY/EPERM right after stop().
  // Retry a few times, then make one final best-effort pass that never fails
  // the test suite. CI runs on Linux and is unaffected.
  const removeState = () => rm(state, { recursive: true, force: true });
  let cleaned = false;
  for (let attempt = 0; attempt < 5 && !cleaned; attempt++) {
    try {
      await removeState();
      cleaned = true;
    } catch (error) {
      if (error?.code !== 'EBUSY' && error?.code !== 'EPERM') throw error;
      await delay(500);
    }
  }
  if (!cleaned) {
    try {
      await removeState();
    } catch (error) {
      console.warn(`Warning: could not fully clean up test state at ${state}: ${error?.message || error}`);
    }
  }
}
