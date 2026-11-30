import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { clearDir, expectFilesExist, expectFilesMatch } from '../helpers/files.ts';
import { normalize } from '../helpers/normalize.ts';
import { type SuiteContext, setupSuite, teardownSuite } from '../helpers/suite.ts';

/**
 * `crowdin.yml` here has only the `*_env` keys, no literal credentials; every command supplies their
 * values as process env vars.
 */
function envVars(ctx: SuiteContext): Record<string, string> {
  return {
    TEST_PROJECT_ID_ENV: String(ctx.project.id),
    TEST_API_TOKEN_ENV: ctx.env.token as string,
    TEST_BASE_PATH_ENV: ctx.workspace,
    TEST_BASE_URL_ENV: ctx.env.baseUrl,
  };
}

describe('env variables', () => {
  let ctx: SuiteContext;

  beforeAll(async () => {
    ctx = await setupSuite('env-variables', { targetLanguageIds: ['it', 'uk'] });
  });

  afterAll(async () => {
    await teardownSuite(ctx);
  });

  test('uploads sources using credentials read from environment variables', async () => {
    const result = await ctx.runner.run(['upload', 'sources'], { env: envVars(ctx) });

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain("File '1_android.xml'");
    expect(result.stdout).toContain("File '2_android.xml'");
    expect(normalize(result.stdout)).toMatchSnapshot();
  });

  test('uploads translations using credentials read from environment variables', async () => {
    const result = await ctx.runner.run(['upload', 'translations'], { env: envVars(ctx) });

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain("File 'translations/it/1_android.xml'");
    expect(result.stdout).toContain("File 'translations/it/2_android.xml'");
    expect(result.stdout).toContain("File 'translations/uk/1_android.xml'");
    expect(result.stdout).toContain("File 'translations/uk/2_android.xml'");
    expect(normalize(result.stdout)).toMatchSnapshot();
  });

  test('downloads translations using credentials read from environment variables', async () => {
    // Uploaded translations already occupy translations/<lang>/<file> (same path the download
    // lands at, per the /translations/%two_letters_code%/%original_file_name% pattern) - clear it
    // first so the assertions below only see what this download produced.
    await clearDir(ctx.workspace, 'translations');

    const result = await ctx.runner.run(['download', 'translations'], { env: envVars(ctx) });

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain("File 'translations/it/1_android.xml' extracted");
    expect(result.stdout).toContain("File 'translations/it/2_android.xml' extracted");
    expect(result.stdout).toContain("File 'translations/uk/1_android.xml' extracted");
    expect(result.stdout).toContain("File 'translations/uk/2_android.xml' extracted");
    expect(normalize(result.stdout)).toMatchSnapshot();

    await expectFilesExist(
      ctx.workspace,
      'translations/it/1_android.xml',
      'translations/it/2_android.xml',
      'translations/uk/1_android.xml',
      'translations/uk/2_android.xml',
    );

    await expectFilesMatch(
      ctx.workspace,
      'translations',
      'expected',
      'it/1_android.xml',
      'it/2_android.xml',
      'uk/1_android.xml',
      'uk/2_android.xml',
    );
  });
});
