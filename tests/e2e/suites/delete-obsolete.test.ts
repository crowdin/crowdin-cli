import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { expectFailure } from '../helpers/cli.ts';
import { clearDir } from '../helpers/files.ts';
import { normalize } from '../helpers/normalize.ts';
import { type SuiteContext, setupSuite, switchConfig, teardownSuite } from '../helpers/suite.ts';

/** Strips a leading slash so paths compare equal regardless of which form the API returns. */
function stripLeadingSlash(path: string): string {
  return path.startsWith('/') ? path.slice(1) : path;
}

async function projectFilePaths(ctx: SuiteContext): Promise<string[]> {
  const files = await ctx.client.sourceFilesApi.listProjectFiles(ctx.project.id);
  return files.data.map((file) => stripLeadingSlash(file.data.path)).sort();
}

async function projectDirectoryPaths(ctx: SuiteContext): Promise<string[]> {
  const directories = await ctx.client.sourceFilesApi.listProjectDirectories(ctx.project.id);
  return directories.data.map((directory) => stripLeadingSlash(directory.data.path)).sort();
}

describe('delete obsolete', () => {
  let ctx: SuiteContext;

  // Each run passes `--base-path <revision>` to walk the fixture revisions; the two steps that also
  // change a `dest` swap the whole config.
  beforeAll(async () => {
    ctx = await setupSuite('delete-obsolete', { targetLanguageIds: ['it', 'uk'] });
  });

  afterAll(async () => {
    await teardownSuite(ctx);
  });

  test('uploads all sources', async () => {
    const result = await ctx.runner.run(['upload', 'sources', '--base-path', 'sources']);

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain("Directory 'destination'");
    expect(result.stdout).toContain("Directory 'lang'");
    expect(result.stdout).toContain("File '1_android.xml'");
    expect(result.stdout).toContain("File '2_android.xml'");
    expect(result.stdout).toContain("File '3_android.xml'");
    expect(result.stdout).toContain("File 'destination/1_simple.csv'");
    expect(result.stdout).toContain("File 'lang/4_android.xml'");
    expect(result.stdout).toContain("File 'lang/en-US.json'");
    expect(normalize(result.stdout)).toMatchSnapshot();

    expect(await projectFilePaths(ctx)).toEqual(
      [
        '1_android.xml',
        '2_android.xml',
        '3_android.xml',
        'destination/1_simple.csv',
        'lang/4_android.xml',
        'lang/en-US.json',
      ].sort(),
    );
  });

  test('deletes nothing for real with --delete-obsolete --dryrun', async () => {
    const beforeFiles = await projectFilePaths(ctx);

    const result = await ctx.runner.run([
      'upload',
      'sources',
      '--base-path',
      'sources_rev2',
      '--delete-obsolete',
      '--dryrun',
    ]);

    // sources_rev2/ has no CSV, so the fixture's '/*.csv' group matches nothing and flags the run.
    expectFailure(result, 1, "No sources found for '/*.csv' pattern");
    expect(normalize(result.stdout)).toMatchSnapshot();

    // sources_rev2/ drops 2_android.xml and 1_simple.csv - a real run would delete their remote
    // counterparts, but --dryrun must leave the project untouched.
    expect(await projectFilePaths(ctx)).toEqual(beforeFiles);
  });

  test('deletes obsolete files and directories for real with --delete-obsolete', async () => {
    const result = await ctx.runner.run(['upload', 'sources', '--base-path', 'sources_rev3', '--delete-obsolete']);

    expect(result).toMatchObject({ exitCode: 0 });
    expect(normalize(result.stdout)).toMatchSnapshot();

    // sources_rev3/ only keeps 1_android.xml and 1_simple.csv - everything else that was still
    // present on the server (because the previous step was a dry run) must be gone for real now,
    // including the now-empty 'lang' directory.
    expect(await projectFilePaths(ctx)).toEqual(['1_android.xml', 'destination/1_simple.csv'].sort());
    expect(await projectDirectoryPaths(ctx)).not.toContain('lang');
  });

  test('deletes an obsolete file whose remaining sibling now has a dest', async () => {
    await switchConfig(ctx, 'crowdin-rev4');

    const result = await ctx.runner.run(['upload', 'sources', '--base-path', 'sources_rev4', '--delete-obsolete']);

    expect(result).toMatchObject({ exitCode: 0 });
    expect(normalize(result.stdout)).toMatchSnapshot();

    // sources_rev4/ has only 1_android.xml, and the new config remaps every file under
    // 'destination/' - 1_simple.csv (with no local counterpart anymore) becomes obsolete.
    const paths = await projectFilePaths(ctx);
    expect(paths).not.toContain('destination/1_simple.csv');
  });

  test('nothing to delete when the dest remap makes local and remote paths coincide (dryrun)', async () => {
    await switchConfig(ctx, 'crowdin-rev5');
    await ctx.runner.run(['upload', 'sources', '--base-path', 'sources_rev5']);
    const beforeFiles = await projectFilePaths(ctx);

    const result = await ctx.runner.run([
      'upload',
      'sources',
      '--base-path',
      'sources_rev5',
      '--delete-obsolete',
      '--dryrun',
    ]);

    expect(result).toMatchObject({ exitCode: 0 });
    expect(normalize(result.stdout)).toMatchSnapshot();

    // sources_rev5/ (1_android.xml, 2_android.xml) already matches the current dest mapping
    // 1:1, so there is nothing obsolete to report even in a real run - a dry run must be a no-op.
    expect(await projectFilePaths(ctx)).toEqual(beforeFiles);
  });

  test('reports the steady state once local and remote paths already coincide', async () => {
    await ctx.runner.run(['upload', 'sources', '--base-path', 'sources_rev5']);
    const beforeFiles = await projectFilePaths(ctx);

    const result = await ctx.runner.run(['upload', 'sources', '--base-path', 'sources_rev5', '--delete-obsolete']);

    expect(result).toMatchObject({ exitCode: 0 });
    expect(normalize(result.stdout)).toMatchSnapshot();

    // Nothing obsolete remains, so a real --delete-obsolete run changes nothing on the server.
    expect(await projectFilePaths(ctx)).toEqual(beforeFiles);
  });

  test('keeps ignored files, even when their folder is gone locally', async () => {
    const uploadArgs = ['upload', 'sources', '--base-path', 'sources_ignore'];
    const ignoredGroupPaths = async () =>
      (await projectFilePaths(ctx)).filter((filePath) => filePath.startsWith('ignored/'));

    await switchConfig(ctx, 'crowdin-ignore', { ignore: [] });
    expect(await ctx.runner.run(uploadArgs)).toMatchObject({ exitCode: 0 });
    expect(await ignoredGroupPaths()).toEqual([
      'ignored/app.json',
      'ignored/stale.json',
      'ignored/uk/app.json',
      'ignored/vendor/lib.json',
    ]);

    await switchConfig(ctx, 'crowdin-ignore', { ignore: ['/ignored/vendor', '/ignored/%two_letters_code%/**'] });
    await clearDir(ctx.workspace, 'sources_ignore/ignored/stale.json', 'sources_ignore/ignored/vendor');

    expect(await ctx.runner.run([...uploadArgs, '--delete-obsolete'])).toMatchObject({ exitCode: 0 });
    expect(await ignoredGroupPaths()).toEqual(['ignored/app.json', 'ignored/uk/app.json', 'ignored/vendor/lib.json']);
  });

  test('keeps the project copy of an ignored file uploaded through a dest', async () => {
    const uploadArgs = ['upload', 'sources', '--base-path', 'sources_ignore'];
    const mappedPaths = async () =>
      (await projectFilePaths(ctx)).filter((filePath) => filePath.startsWith('mapped-project/'));

    await switchConfig(ctx, 'crowdin-ignore-dest', { ignore: [] });
    expect(await ctx.runner.run(uploadArgs)).toMatchObject({ exitCode: 0 });
    expect(await mappedPaths()).toEqual([
      'mapped-project/app.json',
      'mapped-project/skip.json',
      'mapped-project/stale.json',
    ]);

    await switchConfig(ctx, 'crowdin-ignore-dest', { ignore: ['/mapped/skip.json'] });
    await clearDir(ctx.workspace, 'sources_ignore/mapped/stale.json');

    expect(await ctx.runner.run([...uploadArgs, '--delete-obsolete'])).toMatchObject({ exitCode: 0 });
    expect(await mappedPaths()).toEqual(['mapped-project/app.json', 'mapped-project/skip.json']);
  });

  test('deletes obsolete files of a dest group whose %original_path% spans a **', async () => {
    const uploadArgs = ['upload', 'sources', '--base-path', 'sources_nested'];

    await switchConfig(ctx, 'crowdin-nested-dest');
    expect(await ctx.runner.run(uploadArgs)).toMatchObject({ exitCode: 0 });
    const before = await projectFilePaths(ctx);
    expect(before.filter((filePath) => filePath.startsWith('nested-project/'))).toEqual([
      'nested-project/nested/a/keep.json',
      'nested-project/nested/a/stale.json',
      'nested-project/nested/app.json',
    ]);

    await clearDir(ctx.workspace, 'sources_nested/nested/a/stale.json');

    expect(await ctx.runner.run([...uploadArgs, '--delete-obsolete'])).toMatchObject({ exitCode: 0 });
    expect(await projectFilePaths(ctx)).toEqual(
      before.filter((filePath) => filePath !== 'nested-project/nested/a/stale.json'),
    );
  });
});
