import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import rootPkg from '../../../package.json';

// A compiled Bun binary loads `bunfig.toml` (incl. `preload` scripts) and `.env` from its working
// directory unless built with the --no-compile-autoload-* flags. The CLI runs inside checkouts the
// user didn't author, so either would let repository content run code or swap credentials.

const REPO_ROOT = join(import.meta.dir, '..', '..', '..');
const AUTOLOAD_FLAGS = '--no-compile-autoload-bunfig --no-compile-autoload-dotenv';

let tmp: string;
let binary: string;
let workspace: string;

async function runLint(env: Record<string, string> = {}): Promise<number> {
  const inherited = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('CROWDIN_')));
  const proc = Bun.spawn([binary, 'config', 'lint'], {
    cwd: workspace,
    env: { ...inherited, HOME: workspace, USERPROFILE: workspace, ...env },
    stdout: 'ignore',
    stderr: 'ignore',
  });

  return await proc.exited;
}

beforeAll(async () => {
  tmp = await mkdtemp(join(tmpdir(), 'crowdin-autoload-'));
  workspace = join(tmp, 'workspace');
  binary = join(tmp, process.platform === 'win32' ? 'crowdin.exe' : 'crowdin');

  const cmd = rootPkg.scripts.build.split(' ');
  cmd[cmd.indexOf('--outfile') + 1] = binary;
  const build = Bun.spawnSync(cmd, { cwd: REPO_ROOT, stderr: 'pipe' });
  if (build.exitCode !== 0) {
    throw new Error(`build failed: ${build.stderr.toString()}`);
  }

  await Bun.write(join(workspace, 'a.txt'), '');
  await Bun.write(
    join(workspace, 'crowdin.yml'),
    'files:\n  - source: a.txt\n    translation: /%two_letters_code%/a.txt\n',
  );
  await Bun.write(join(workspace, 'bunfig.toml'), 'preload = ["./preload.js"]\n');
  await Bun.write(join(workspace, 'preload.js'), 'require("fs").writeFileSync("PRELOADED", "")\n');
  await Bun.write(join(workspace, '.env'), 'CROWDIN_PROJECT_ID=1\nCROWDIN_PERSONAL_TOKEN=from-dotenv\n');
}, 120_000);

afterAll(async () => {
  await rm(tmp, { recursive: true, force: true });
});

describe('compiled binary', () => {
  it('passes lint when credentials come from the process env', async () => {
    expect(await runLint({ CROWDIN_PROJECT_ID: '1', CROWDIN_PERSONAL_TOKEN: 'from-env' })).toBe(0);
  });

  it('ignores .env in the working directory', async () => {
    expect(await runLint()).toBe(2);
  });

  it('never runs a bunfig.toml preload from the working directory', async () => {
    await runLint();

    expect(await Bun.file(join(workspace, 'PRELOADED')).exists()).toBe(false);
  });

  it('is built with autoloading off on every platform', () => {
    const compileScripts = Object.entries(rootPkg.scripts).filter(([, cmd]) => cmd.includes('--compile'));

    expect(compileScripts.length).toBeGreaterThan(0);
    for (const [name, cmd] of compileScripts) {
      expect({ name, cmd }).toEqual({ name, cmd: expect.stringContaining(AUTOLOAD_FLAGS) });
    }
  });
});
