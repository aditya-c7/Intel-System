import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { appendFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout } from 'node:timers/promises';
import { evidenceFiles } from './refresh-openai-evidence.mjs';

const worker = 'intel-system';
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export function assertEvidenceOnly(status) {
  for (const row of status.split(/\r?\n/).filter(Boolean)) {
    if (!/^ M /.test(row) || !evidenceFiles.includes(row.slice(3))) {
      throw new Error('Refresh modified a file outside the two allowlisted snapshots');
    }
  }
}

export async function releaseTag(sourceFingerprint, root) {
  if (!/^[a-f0-9]{64}$/.test(sourceFingerprint)) throw new Error('Unexpected Worker source fingerprint');
  const digest = createHash('sha256').update(sourceFingerprint);
  for (const file of evidenceFiles) {
    digest.update('\0' + file + '\0').update(await readFile(resolve(root, file)));
  }
  return 'openai-' + digest.digest('hex').slice(0, 48);
}

export function activeDeployment(body) {
  if (body?.success !== true || !Array.isArray(body.result?.deployments) ||
      !body.result.deployments.length ||
      body.result.deployments.some((item) => !uuid.test(item.id) || !Number.isFinite(Date.parse(item.created_on)))) {
    throw new Error('Unable to identify an existing Cloudflare deployment');
  }
  const [active] = [...body.result.deployments].sort((a, b) => Date.parse(b.created_on) - Date.parse(a.created_on));
  if (active.versions?.length !== 1 || active.versions[0].percentage !== 100 || !uuid.test(active.versions[0].version_id)) {
    throw new Error('Production has a traffic split or invalid deployment state');
  }
  return { deploymentId: active.id, versionId: active.versions[0].version_id, tag: active.annotations?.['workers/message'] };
}

export async function promoteEvidence({ tag, previous, readActive, assertMain, upload, promote, delay = setTimeout }) {
  await assertMain();
  const active = await readActive();
  if (active.tag === tag) return 'unchanged';
  if (active.deploymentId !== previous) throw new Error('Production moved since validation. Retry on current state.');
  const versionId = await upload(tag);
  await assertMain();
  if ((await readActive()).deploymentId !== previous) throw new Error('Production moved during upload. Promotion stopped.');
  await promote(versionId, tag);
  for (let attempt = 0; attempt < 5; attempt++) {
    const confirmed = await readActive();
    if (confirmed.tag === tag && confirmed.versionId === versionId) return 'promoted';
    await delay(2000);
  }
  throw new Error('Cloudflare did not confirm the new production deployment. Check deployment history before retrying.');
}

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', timeout: 20_000 });
}

async function run() {
  const command = process.argv[2];
  if (command === 'assert-evidence-only') {
    assertEvidenceOnly(git('status', '--porcelain=v1', '--untracked-files=all'));
    return;
  }
  const { CLOUDFLARE_ACCOUNT_ID: account, CLOUDFLARE_API_TOKEN: token, GITHUB_REF: ref,
    GITHUB_REPOSITORY: repository, GITHUB_OUTPUT: output, OPENAI_PREVIOUS_DEPLOYMENT: previous,
    OPENAI_EXPECTED_RELEASE_TAG: expectedTag, OPENAI_EVIDENCE_AUTODEPLOY: permission } = process.env;
  if (repository !== 'aditya-c7/Intel-System' || ref !== 'refs/heads/main' || permission !== 'true' ||
      !/^[a-f0-9]{32}$/i.test(account ?? '') || !token) {
    throw new Error('Production preconditions are missing');
  }
  const commit = git('rev-parse', 'HEAD').trim();
  const inputs = git('ls-tree', '-r', '--full-tree', 'HEAD', '--',
    'src', 'worker', 'public', 'index.html', 'server.ts', 'api/_entry.ts', 'package.json',
    'package-lock.json', 'wrangler.jsonc', 'vite.config.ts', 'tsconfig.json',
    'scripts/build-worker.mjs', 'scripts/build-api.mjs');
  const sourceFingerprint = createHash('sha256').update(inputs.split('\n')
    .filter((entry) => !evidenceFiles.includes(entry.split('\t')[1])).join('\n')).digest('hex');
  const tag = await releaseTag(sourceFingerprint, process.cwd());
  const url = 'https://api.cloudflare.com/client/v4/accounts/' + account + '/workers/scripts/' + worker + '/deployments';
  const readActive = async () => {
    const response = await fetch(url, {
      headers: { Authorization: 'Bearer ' + token },
      redirect: 'error',
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error('Cloudflare deployments API HTTP ' + response.status);
    return activeDeployment(await response.json());
  };
  const assertMain = async () => {
    const current = git('ls-remote', '--exit-code', 'origin', 'refs/heads/main').split(/\s+/)[0];
    if (current !== commit) throw new Error('Main advanced since checkout. Let the next run validate the new source.');
  };
  if (command === 'plan') {
    if (!output) throw new Error('Missing Actions output path');
    await assertMain();
    const current = await readActive();
    const changed = current.tag !== tag;
    await appendFile(output, 'changed=' + changed + '\ntag=' + tag + '\nprevious=' + current.deploymentId + '\n');
    console.log(changed ? 'Evidence or source changed; validation required.' : 'Active deployment already has this evidence.');
    return;
  }
  if (command !== 'promote' || tag !== expectedTag || !uuid.test(previous ?? '')) {
    throw new Error('Release changed after planning');
  }
  // Wrangler is pinned and upstream data never becomes a shell command.
  const wrangler = (...args) => execFileSync('npx', ['--yes', 'wrangler@4.161.0', ...args], {
    encoding: 'utf8', timeout: 240_000,
    env: { ...process.env, NO_COLOR: '1', WRANGLER_SEND_METRICS: 'false' },
  });
  const status = await promoteEvidence({
    tag, previous, readActive, assertMain,
    upload: (value) => {
      const result = wrangler('versions', 'upload', '--name', worker, '--strict', '--keep-vars', '--tag', value);
      const versionId = /(?:Current |Worker )?Version ID:\s*([a-f0-9-]+)/i.exec(result)?.[1];
      if (!uuid.test(versionId ?? '')) throw new Error('Wrangler did not report the staged version ID');
      console.log('Staged Worker version ' + versionId);
      return versionId;
    },
    promote: (versionId, value) => {
      wrangler('versions', 'deploy', '--name', worker, '--message', value, '--yes', versionId + '@100%');
    },
  });
  console.log('Evidence release ' + status + ' (' + tag + ')');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await run();
