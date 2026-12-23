import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { join } from 'node:path';
import { decode } from '@toon-format/toon';
import { expectFailure } from '../helpers/cli.ts';
import { findTmId } from '../helpers/lookup.ts';
import { normalize } from '../helpers/normalize.ts';
import { runJson, setupSuite, type SuiteContext, switchConfig, teardownSuite } from '../helpers/suite.ts';

/** Crowdin.com auto-creates a TM named after every project. */
function defaultTmName(ctx: SuiteContext): string {
  return `${ctx.project.name}'s TM`;
}

/**
 * Order-independent TMX content check, grouped by language: the server re-exports TMX in its own
 * dialect (different `tuid`s, added `creationid`/`creationdate`, `<tu>`/`<tuv>` reordered - the `en`
 * `<tuv>` comes first in the server's own export, `ar` first in the uploaded source), so
 * byte-equality isn't meaningful. Compare the sorted set of `<seg>` texts per `xml:lang`, which the
 * roundtrip/filtering must preserve.
 */
function extractTmxSegmentsByLanguage(xml: string): Record<string, string[]> {
  const byLanguage: Record<string, string[]> = {};

  // The exporter writes `<tuv xml:lang="en" creationid="..." creationdate="...">`, so the attribute
  // list around xml:lang has to be tolerated - anchoring on `">` alone matches nothing.
  for (const tuvMatch of xml.matchAll(/<tuv\b[^>]*\bxml:lang="([^"]+)"[^>]*>([\s\S]*?)<\/tuv>/g)) {
    const language = tuvMatch[1] as string;
    const segMatch = /<seg>([\s\S]*?)<\/seg>/.exec(tuvMatch[2] as string);

    if (segMatch) {
      if (!byLanguage[language]) {
        byLanguage[language] = [];
      }

      byLanguage[language].push(segMatch[1] as string);
    }
  }

  for (const language of Object.keys(byLanguage)) {
    (byLanguage[language] as string[]).sort();
  }

  return byLanguage;
}

async function sortedLines(path: string): Promise<string[]> {
  const content = await Bun.file(path).text();
  return content.split('\n').sort();
}

/**
 * Order-independent XLSX content check. An xlsx is a zip container, so raw byte-equality isn't
 * reliable (zip/docProps metadata differs run to run) - unzip with `Bun.Archive` and compare the sorted
 * set of visible text runs from both the shared-strings table and the worksheet's own inline
 * strings, covering either encoding a workbook writer may choose.
 */
async function extractXlsxTexts(path: string): Promise<string[]> {
  const entries = await new Bun.Archive(Bun.file(path)).files();
  const texts: string[] = [];

  for (const entryName of ['xl/sharedStrings.xml', 'xl/worksheets/sheet1.xml']) {
    const entry = entries.get(entryName);

    if (entry) {
      const xml = await entry.text();
      texts.push(...[...xml.matchAll(/<t(?=[\s>])[^>]*>([\s\S]*?)<\/t>/g)].map((m) => m[1] as string));
    }
  }

  return texts.sort();
}

/**
 * The three names the CLI derives from this suite's fixtures (`Created in Crowdin CLI (<file>)`).
 *
 * Translation memories belong to the account, not to the project, so `teardownSuite` cannot reach
 * them - and since the name comes from the uploaded file, a leftover from an interrupted run makes
 * every `tm upload` below fail with "The name '...' is already taken". They are swept both before
 * the suite (self-healing) and after it.
 */
const SUITE_TM_NAMES = ['simple-tm.tmx', 'simple-tm.csv', 'simple-tm.xlsx'].map(
  (file) => `Created in Crowdin CLI (${file})`,
);

/** Far outside the account's id range, so `tmService.get` answers 404 rather than someone's TM. */
const MISSING_TM_ID = 999999999;

/**
 * This suite's own rows out of an account-wide listing, sorted by name. Takes either a decoded value
 * or the raw json, so the two structured formats can be compared to each other.
 */
function suiteEntries(listing: string | unknown): { id: number; name: string; segmentsCount: number }[] {
  const rows = (typeof listing === 'string' ? JSON.parse(listing) : listing) as {
    id: number;
    name: string;
    segmentsCount: number;
  }[];

  return rows.filter((row) => SUITE_TM_NAMES.includes(row.name)).sort((a, b) => a.name.localeCompare(b.name));
}

/** Deletes every account TM this suite owns by name. Never throws: cleanup must not mask a result. */
async function removeSuiteTms(ctx: SuiteContext): Promise<void> {
  try {
    const response = await ctx.client.translationMemoryApi.withFetchAll().listTm();

    for (const entry of response.data) {
      if (SUITE_TM_NAMES.includes(entry.data.name)) {
        await ctx.client.translationMemoryApi.deleteTm(entry.data.id);
      }
    }
  } catch (error) {
    console.warn(`Failed to clean up this suite's translation memories: ${error}`);
  }
}

describe('tm', () => {
  let ctx: SuiteContext;
  let tmxId: number;
  let csvId: number;
  let xlsxId: number;

  beforeAll(async () => {
    ctx = await setupSuite('tm');
    await removeSuiteTms(ctx);
  });

  afterAll(async () => {
    if (ctx && !ctx.env.keep) {
      await removeSuiteTms(ctx);
    }

    await teardownSuite(ctx);
  });

  // `uploadAction` validates before it builds any service, so none of these reach the API.
  test('rejects a file that does not exist', async () => {
    const result = await ctx.runner.run(['tm', 'upload', 'sources/missing.tmx', '--language', 'en']);
    expectFailure(result, 1, "File 'sources/missing.tmx' not found in the Crowdin project");
  });

  test('rejects a directory', async () => {
    const result = await ctx.runner.run(['tm', 'upload', 'sources', '--language', 'en']);
    expectFailure(result, 1, 'The specified file is a directory');
  });

  test('rejects a CSV without a scheme', async () => {
    const result = await ctx.runner.run(['tm', 'upload', 'sources/simple-tm.csv', '--language', 'uk']);
    expectFailure(result, 1, 'Scheme is required for CSV or XLS/XLSX files');
  });

  test('rejects a malformed --scheme value', async () => {
    const result = await ctx.runner.run([
      'tm',
      'upload',
      'sources/simple-tm.csv',
      '--language',
      'uk',
      '--scheme',
      'en',
    ]);

    expectFailure(result, 2, "The '--scheme' parameter has an invalid value 'en'");
  });

  test('rejects an unsupported file extension', async () => {
    const result = await ctx.runner.run(['tm', 'upload', 'sources/unsupported.txt', '--language', 'en']);
    expectFailure(result, 1, 'Supported formats: tmx, csv, xlsx');
  });

  test('rejects --first-line-contains-header for a TMX file', async () => {
    const result = await ctx.runner.run([
      'tm',
      'upload',
      'sources/simple-tm.tmx',
      '--language',
      'en',
      '--first-line-contains-header',
    ]);

    expectFailure(result, 1, "'--first-line-contains-header' is used only for CSV or XLS/XLSX files");
  });

  test('requires --language when creating a new translation memory', async () => {
    const result = await ctx.runner.run(['tm', 'upload', 'sources/simple-tm.tmx']);
    expectFailure(result, 1, "'--language' is required for creating new translation memory");
  });

  test('uploads a TMX translation memory, creating it', async () => {
    const result = await ctx.runner.run(['tm', 'upload', 'sources/simple-tm.tmx', '--language', 'en']);

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain('Imported in #');
    expect(result.stdout).toContain("'Created in Crowdin CLI (simple-tm.tmx)' translation memory");
    expect(normalize(result.stdout)).toMatchSnapshot();

    tmxId = await findTmId(ctx, 'Created in Crowdin CLI (simple-tm.tmx)');
  });

  test('uploads a CSV translation memory with an explicit scheme, creating it', async () => {
    const result = await ctx.runner.run([
      'tm',
      'upload',
      'sources/simple-tm.csv',
      '--language',
      'uk',
      '--scheme',
      'ar=1',
      '--scheme',
      'de=2',
      '--scheme',
      'en=3',
      '--scheme',
      'uk=4',
      '--scheme',
      'zh-CN=5',
      '--first-line-contains-header',
    ]);

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain("'Created in Crowdin CLI (simple-tm.csv)' translation memory");
    expect(normalize(result.stdout)).toMatchSnapshot();

    csvId = await findTmId(ctx, 'Created in Crowdin CLI (simple-tm.csv)');
  });

  test('uploads an XLSX translation memory with an explicit scheme, creating it', async () => {
    const result = await ctx.runner.run([
      'tm',
      'upload',
      'sources/simple-tm.xlsx',
      '--language',
      'uk',
      '--scheme',
      'ar=1',
      '--scheme',
      'de=2',
      '--scheme',
      'en=3',
      '--scheme',
      'uk=4',
      '--scheme',
      'zh-CN=5',
    ]);

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain("'Created in Crowdin CLI (simple-tm.xlsx)' translation memory");
    expect(normalize(result.stdout)).toMatchSnapshot();

    xlsxId = await findTmId(ctx, 'Created in Crowdin CLI (simple-tm.xlsx)');
  });

  test('lists all translation memories in the project', async () => {
    const result = await ctx.runner.run(['tm', 'list']);

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain(defaultTmName(ctx));
    expect(result.stdout).toContain('Created in Crowdin CLI (simple-tm.tmx)');
    expect(result.stdout).toContain('Created in Crowdin CLI (simple-tm.csv)');
    expect(result.stdout).toContain('Created in Crowdin CLI (simple-tm.xlsx)');
    // No snapshot: `tm list` covers the whole account, so its output moves between runs. The segment
    // counts are cross-checked through the API instead.
    const tms = await ctx.client.translationMemoryApi.withFetchAll().listTm();
    const segmentsByName = new Map(tms.data.map((entry) => [entry.data.name, entry.data.segmentsCount]));
    expect(segmentsByName.get(defaultTmName(ctx))).toBe(0);
    expect(segmentsByName.get('Created in Crowdin CLI (simple-tm.tmx)')).toBe(4);
    expect(segmentsByName.get('Created in Crowdin CLI (simple-tm.csv)')).toBe(4);
    expect(segmentsByName.get('Created in Crowdin CLI (simple-tm.xlsx)')).toBe(4);
  });

  test('serializes id, name and segment count in the json listing', async () => {
    const listed = await runJson<{ id: number; name: string; segmentsCount: number }[]>(ctx, ['tm', 'list']);
    const suiteTms = listed.filter((tm) => SUITE_TM_NAMES.includes(tm.name));

    expect(suiteTms.map((tm) => tm.name).sort()).toEqual([...SUITE_TM_NAMES].sort());
    expect(suiteTms.every((tm) => Object.keys(tm).join() === 'id,name,segmentsCount')).toBe(true);
    expect(suiteTms.every((tm) => tm.segmentsCount === 4)).toBe(true);
  });

  test('carries the same listing in the toon output', async () => {
    const json = await ctx.runner.run(['tm', 'list', '--output', 'json']);
    const toon = await ctx.runner.run(['tm', 'list', '--output', 'toon']);

    expect(toon).toMatchObject({ exitCode: 0 });
    // Two runs over an account-wide listing: a TM another suite adds between them must not read as
    // a difference.
    expect(suiteEntries(decode(toon.stdout))).toEqual(suiteEntries(json.stdout));
  });

  test('lists bare names in the plain output', async () => {
    const result = await ctx.runner.run(['tm', 'list', '--output', 'plain']);

    expect(result).toMatchObject({ exitCode: 0 });

    const names = result.stdout.split('\n').filter((line) => line.length > 0);

    for (const name of SUITE_TM_NAMES) {
      expect(names).toContain(name);
    }
  });

  // Like the upload guards, these all fire before the TM is fetched - hence the arbitrary id.
  test('rejects a non-numeric translation memory id', async () => {
    const result = await ctx.runner.run(['tm', 'download', 'not-a-number']);
    expectFailure(result, 2, 'Translation memory id must be numeric');
  });

  test('rejects a --to extension that is not a supported format', async () => {
    const result = await ctx.runner.run(['tm', 'download', '1', '--to', 'download/out.txt']);
    expectFailure(result, 1, 'Supported formats: tmx, csv, xlsx');
  });

  test('rejects --source-language-id without --target-language-id', async () => {
    const result = await ctx.runner.run(['tm', 'download', '1', '--source-language-id', 'en']);
    expectFailure(result, 1, "'--target-language-id' must be specified along with '--source-language-id'");
  });

  test('rejects --target-language-id without --source-language-id', async () => {
    const result = await ctx.runner.run(['tm', 'download', '1', '--target-language-id', 'uk']);
    expectFailure(result, 1, "'--source-language-id' must be specified along with '--target-language-id'");
  });

  test('reports a translation memory that does not exist', async () => {
    const result = await ctx.runner.run(['tm', 'download', String(MISSING_TM_ID)]);
    expectFailure(result, 102, 'Not Found');
  });

  test('downloads the TMX translation memory by id and format', async () => {
    const file = 'Created in Crowdin CLI (simple-tm.tmx).tmx';

    const result = await ctx.runner.run(['tm', 'download', String(tmxId), '--format', 'tmx']);

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain('Building translation memory');
    expect(result.stdout).toContain(`'${file}' downloaded successfully`);
    expect(normalize(result.stdout)).toMatchSnapshot();

    const downloaded = extractTmxSegmentsByLanguage(await Bun.file(join(ctx.workspace, file)).text());
    const expected = extractTmxSegmentsByLanguage(await Bun.file(join(ctx.workspace, 'expected/simple-tm.tmx')).text());
    expect(downloaded).toEqual(expected);
  });

  test('downloads the CSV translation memory by id and format', async () => {
    const file = 'Created in Crowdin CLI (simple-tm.csv).csv';

    const result = await ctx.runner.run(['tm', 'download', String(csvId), '--format', 'csv']);

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain('Building translation memory');
    expect(result.stdout).toContain(`'${file}' downloaded successfully`);
    expect(normalize(result.stdout)).toMatchSnapshot();

    expect(await sortedLines(join(ctx.workspace, file))).toEqual(
      await sortedLines(join(ctx.workspace, 'expected/simple-tm.csv')),
    );
  });

  test('downloads the XLSX translation memory by id and format', async () => {
    const file = 'Created in Crowdin CLI (simple-tm.xlsx).xlsx';

    const result = await ctx.runner.run(['tm', 'download', String(xlsxId), '--format', 'xlsx']);

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain('Building translation memory');
    expect(result.stdout).toContain(`'${file}' downloaded successfully`);
    expect(normalize(result.stdout)).toMatchSnapshot();

    expect(await extractXlsxTexts(join(ctx.workspace, file))).toEqual(
      await extractXlsxTexts(join(ctx.workspace, 'expected/simple-tm.xlsx')),
    );
  });

  test('downloads the TMX translation memory filtered by a language pair', async () => {
    const file = 'download/simple-tm_en-uk.tmx';

    const result = await ctx.runner.run([
      'tm',
      'download',
      String(tmxId),
      '--to',
      file,
      '--source-language-id',
      'en',
      '--target-language-id',
      'uk',
    ]);

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain(`'${file}' downloaded successfully`);
    expect(normalize(result.stdout)).toMatchSnapshot();

    const downloaded = extractTmxSegmentsByLanguage(await Bun.file(join(ctx.workspace, file)).text());
    const expected = extractTmxSegmentsByLanguage(
      await Bun.file(join(ctx.workspace, 'expected/simple-tm_en-uk.tmx')).text(),
    );
    expect(downloaded).toEqual(expected);
  });

  test('downloads the TMX translation memory without an explicit format', async () => {
    const file = 'Created in Crowdin CLI (simple-tm.tmx).tmx';

    const result = await ctx.runner.run(['tm', 'download', String(tmxId)]);

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain(`'${file}' downloaded successfully`);
    expect(normalize(result.stdout)).toMatchSnapshot();
  });

  test("downloads the project's default translation memory by id", async () => {
    const defaultTmId = await findTmId(ctx, defaultTmName(ctx));
    const file = `${defaultTmName(ctx)}.tmx`;

    const result = await ctx.runner.run(['tm', 'download', String(defaultTmId)]);

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain(`'${file}' downloaded successfully`);
    expect(normalize(result.stdout)).toMatchSnapshot();
  });

  test('echoes the written path in the plain and json download output', async () => {
    const file = 'download/plain-output.tmx';
    const plain = await ctx.runner.run(['tm', 'download', String(tmxId), '--to', file, '--output', 'plain']);

    expect(plain).toMatchObject({ exitCode: 0 });
    expect(plain.stdout.trim()).toBe(file);

    expect(await runJson(ctx, ['tm', 'download', String(tmxId), '--to', file])).toBe(file);
  });

  // Last of the TM-mutating tests: it imports into the TMX memory the download tests read, so it has
  // to run after them.
  test('uploads into an existing translation memory with --id', async () => {
    // A separate fixture on purpose: re-importing `simple-tm.tmx` would dedupe to the same 4 and
    // leave the segment count unable to move.
    const imported = await runJson<{ id: number; name: string; segmentsCount: number }>(ctx, [
      'tm',
      'upload',
      'sources/extra-tm.tmx',
      '--id',
      String(tmxId),
    ]);

    expect(imported.id).toBe(tmxId);
    expect(imported.name).toBe('Created in Crowdin CLI (simple-tm.tmx)');
    // Refetched after the import: the copy taken before it still reports the original 4.
    expect(imported.segmentsCount).toBeGreaterThan(4);

    const tms = await ctx.client.translationMemoryApi.withFetchAll().listTm();
    const matching = tms.data.filter((entry) => entry.data.name === 'Created in Crowdin CLI (simple-tm.tmx)');

    expect(matching).toHaveLength(1);
  });

  test('accepts a comma-joined --scheme', async () => {
    // `--id` keeps this from minting a second TM under an already-taken name.
    const imported = await runJson<{ id: number }>(ctx, [
      'tm',
      'upload',
      'sources/simple-tm.csv',
      '--id',
      String(csvId),
      '--scheme',
      'ar=1,de=2,en=3,uk=4,zh-CN=5',
      '--first-line-contains-header',
    ]);

    expect(imported.id).toBe(csvId);
  });

  test('rejects a non-numeric --id on upload', async () => {
    const result = await ctx.runner.run(['tm', 'upload', 'sources/simple-tm.tmx', '--id', 'not-a-number']);
    expectFailure(result, 2, "option '--id <id>' argument 'not-a-number' is invalid");
  });

  test('lists translation memories authenticating via -T against a config without an api_token', async () => {
    await switchConfig(ctx, 'without-token');

    const result = await ctx.runner.run(['tm', 'list', '-T', ctx.env.token as string]);

    expect(result).toMatchObject({ exitCode: 0 });
    expect(result.stdout).toContain(defaultTmName(ctx));
    expect(result.stdout).toContain('Created in Crowdin CLI (simple-tm.tmx)');
    expect(result.stdout).toContain('Created in Crowdin CLI (simple-tm.csv)');
    expect(result.stdout).toContain('Created in Crowdin CLI (simple-tm.xlsx)');
  });
});
