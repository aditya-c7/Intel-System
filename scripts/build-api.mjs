import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

/**
 * Bundles the Express application (server.ts) together with the portable Node
 * entry point into a single ESM function at `api/index.js`.
 *
 * Why: the runtime executes the bundle as native ESM because
 * package.json has `"type": "module"`. Extensionless TypeScript imports are
 * not valid ESM specifiers at runtime, so shipping an unbundled `api/index.ts`
 * can crash with ERR_MODULE_NOT_FOUND. Pre-bundling removes the whole class of
 * failures.
 */
const root = process.cwd();
const outfile = path.join(root, 'api', 'index.js');

if (!existsSync(path.join(root, 'api'))) {
  mkdirSync(path.join(root, 'api'), { recursive: true });
}

/**
 * Resolve the build-machine git HEAD so the deployed bundle can report its own
 * revision via /api/health (`build_sha`). The runtime has no filesystem/git
 * access, so the value is baked in here from the local checkout; GIT_SHA env
 * wins when a CI provides it. Never guessed: when nothing resolvable is found
 * the define is omitted and the runtime keeps its honest 'unknown' sentinel.
 */
function resolveBuildShaForDefine() {
  const fromEnv = typeof process.env.GIT_SHA === 'string' ? process.env.GIT_SHA.trim() : '';
  if (/^[0-9a-f]{7,40}$/i.test(fromEnv)) return fromEnv.toLowerCase();
  try {
    const gitDir = path.join(root, '.git');
    const headRaw = readFileSync(path.join(gitDir, 'HEAD'), 'utf8').trim();
    let sha = /^[0-9a-f]{40}$/i.test(headRaw) ? headRaw : '';
    if (!sha) {
      const refMatch = /^ref:\s*(.+)$/i.exec(headRaw);
      if (refMatch?.[1]) {
        const refPath = path.resolve(gitDir, refMatch[1].trim());
        if (refPath.startsWith(gitDir) && existsSync(refPath)) {
          const refRaw = readFileSync(refPath, 'utf8').trim();
          if (/^[0-9a-f]{40}$/i.test(refRaw)) sha = refRaw;
        }
      }
    }
    return /^[0-9a-f]{7,40}$/i.test(sha) ? sha.toLowerCase() : '';
  } catch {
    return '';
  }
}

const buildSha = resolveBuildShaForDefine();
const define = buildSha ? { 'process.env.GIT_SHA': JSON.stringify(buildSha) } : undefined;
if (buildSha) console.log(`[build-api] Embedding build sha ${buildSha.slice(0, 12)}`);

await build({
  entryPoints: [path.join(root, 'api', '_entry.ts')],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  packages: 'external',
  legalComments: 'none',
  sourcemap: false,
  logLevel: 'info',
  define,
  banner: {
    js: [
      "import { createRequire as __intelCreateRequire } from 'node:module';",
      'const require = __intelCreateRequire(import.meta.url);',
    ].join('\n'),
  },
});

console.log(`[build-api] Wrote ${path.relative(root, outfile)}`);
