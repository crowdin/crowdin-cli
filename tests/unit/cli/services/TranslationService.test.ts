import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test';
import { Client, CrowdinError } from '@crowdin/crowdin-api-client';
import CliError from '@/cli/errors/CliError.ts';
import WrongLanguageError from '@/cli/errors/WrongLanguageError.ts';
import type { GlobalOptions } from '@/cli/options.ts';
import { createOutput, type Output } from '@/cli/output.ts';
import { TranslationService } from '@/cli/services/TranslationService.ts';

const PROJECT_ID = 123;

const globalOptions: GlobalOptions = {
  verbose: false,
  config: '',
  colors: false,
  progress: false,
  output: 'json',
};

describe('TranslationService', () => {
  let apiClient: Client;
  let output: Output;
  let translationService: TranslationService;

  beforeEach(() => {
    apiClient = new Client({ token: 'a'.repeat(80) });
    output = createOutput(globalOptions);
    translationService = new TranslationService(apiClient, output, PROJECT_ID);
    mock.module('bun', () => ({ sleep: mock(async () => {}) }));
  });

  afterEach(() => {
    mock.restore();
  });

  describe('importProjectTranslation', () => {
    const finished = { data: { identifier: 'import-1', status: 'finished', progress: 100 } };

    test('calls API with all required args', async () => {
      const spy = spyOn(apiClient.translationsApi, 'importTranslations').mockResolvedValue(finished as never);

      await translationService.importProjectTranslation(10, 5, ['fr', 'de'], '/docs/readme.md', undefined, {
        autoApproveImported: true,
        importEqSuggestions: false,
        translateHidden: true,
      });

      expect(spy).toHaveBeenCalledWith(PROJECT_ID, {
        storageId: 10,
        fileId: 5,
        languageIds: ['fr', 'de'],
        autoApproveImported: true,
        importEqSuggestions: false,
        translateHidden: true,
      });
    });

    // The import is queued server-side; the service must wait for the status to finish before
    // returning, so a caller cannot mistake "queued" for "done".
    test('polls the import status until it finishes, reporting each poll', async () => {
      spyOn(apiClient.translationsApi, 'importTranslations').mockResolvedValue({
        data: { identifier: 'import-1', status: 'created', progress: 0 },
      } as never);
      const statuses = [{ data: { identifier: 'import-1', status: 'in_progress', progress: 50 } }, finished];
      const statusSpy = spyOn(apiClient.translationsApi, 'importTranslationsStatus').mockImplementation(
        async () => statuses.shift() as never,
      );
      const progress: number[] = [];

      await translationService.importProjectTranslation(10, 5, ['fr'], '/docs/readme.md', (status) =>
        progress.push(status.progress),
      );

      expect(statusSpy).toHaveBeenCalledWith(PROJECT_ID, 'import-1');
      expect(statusSpy).toHaveBeenCalledTimes(2);
      expect(progress).toEqual([50, 100]);
    });

    test('throws when the import status reports failure', async () => {
      spyOn(apiClient.translationsApi, 'importTranslations').mockResolvedValue({
        data: { identifier: 'import-1', status: 'created', progress: 0 },
      } as never);
      spyOn(apiClient.translationsApi, 'importTranslationsStatus').mockResolvedValue({
        data: { identifier: 'import-1', status: 'failed', progress: 0 },
      } as never);

      expect(translationService.importProjectTranslation(10, 5, ['fr'], '/docs/readme.md')).rejects.toThrow(
        "Failed to upload the translation file '/docs/readme.md'. Please contact our support team for help",
      );
    });

    test('wraps API error as CliError', async () => {
      spyOn(apiClient.translationsApi, 'importTranslations').mockRejectedValue(new Error('forbidden'));

      expect(translationService.importProjectTranslation(10, 5, ['fr'], '/docs/readme.md')).rejects.toThrow(CliError);
    });

    test('throws WrongLanguageError when the file language does not match the target language', async () => {
      spyOn(apiClient.translationsApi, 'importTranslations').mockRejectedValue(
        new CrowdinError('File is not allowed for the target language', 400, {}),
      );

      expect(translationService.importProjectTranslation(10, 5, ['fr'], '/docs/readme.md')).rejects.toThrow(
        WrongLanguageError,
      );
    });
  });

  describe('importProjectTranslationStringsBased', () => {
    test('imports into the branch with the given flags', async () => {
      const spy = spyOn(apiClient.translationsApi, 'importTranslations').mockResolvedValue({
        data: { identifier: 'import-1', status: 'finished', progress: 100 },
      } as never);

      await translationService.importProjectTranslationStringsBased(10, 7, ['fr'], 'fr.csv', undefined, {
        autoApproveImported: true,
        importEqSuggestions: false,
        translateHidden: true,
      });

      expect(spy).toHaveBeenCalledWith(PROJECT_ID, {
        storageId: 10,
        branchId: 7,
        languageIds: ['fr'],
        autoApproveImported: true,
        importEqSuggestions: false,
        translateHidden: true,
      });
    });
  });

  describe('importXliffTranslation', () => {
    test('imports without a file or branch and reports progress', async () => {
      const spy = spyOn(apiClient.translationsApi, 'importTranslations').mockResolvedValue({
        data: { identifier: 'import-1', status: 'created', progress: 0 },
      } as never);
      spyOn(apiClient.translationsApi, 'importTranslationsStatus').mockResolvedValue({
        data: { identifier: 'import-1', status: 'finished', progress: 100 },
      } as never);
      const progress: number[] = [];

      await translationService.importXliffTranslation(10, ['fr'], 'fr.xliff', (status) =>
        progress.push(status.progress),
      );

      expect(spy).toHaveBeenCalledWith(PROJECT_ID, { storageId: 10, languageIds: ['fr'] });
      expect(progress).toEqual([100]);
    });
  });

  describe('buildProjectTranslations', () => {
    test('polls until finished and returns build', async () => {
      const build = { data: { id: 77, status: 'created' } };
      spyOn(apiClient.translationsApi, 'buildProject').mockResolvedValue(build as never);
      spyOn(apiClient.translationsApi, 'checkBuildStatus')
        .mockResolvedValueOnce({ data: { status: 'inProgress' } } as never)
        .mockResolvedValueOnce({ data: { status: 'finished' } } as never);
      spyOn(Bun, 'sleep').mockResolvedValue(undefined);

      const result = await translationService.buildProjectTranslations();

      expect(result).toBe(build.data as never);
    });

    test('throws CliError when build status is "failed"', async () => {
      spyOn(apiClient.translationsApi, 'buildProject').mockResolvedValue({
        data: { id: 77, status: 'created' },
      } as never);
      spyOn(apiClient.translationsApi, 'checkBuildStatus').mockResolvedValue({
        data: { status: 'failed' },
      } as never);
      spyOn(Bun, 'sleep').mockResolvedValue(undefined);

      expect(translationService.buildProjectTranslations()).rejects.toThrow(new CliError('Translations build failed'));
    });

    test('wraps API error from buildProject as CliError', async () => {
      spyOn(apiClient.translationsApi, 'buildProject').mockRejectedValue(new Error('server error'));

      expect(translationService.buildProjectTranslations()).rejects.toThrow(CliError);
    });

    const buildInProgress = () =>
      new CrowdinError('Another build is currently in progress. Please wait until it is finished', 409, {});

    test('retries while another build is in progress', async () => {
      const build = { data: { id: 77, status: 'finished' } };
      const start = spyOn(apiClient.translationsApi, 'buildProject')
        .mockRejectedValueOnce(buildInProgress())
        .mockRejectedValueOnce(buildInProgress())
        .mockResolvedValueOnce(build as never);
      const sleep = spyOn(Bun, 'sleep').mockResolvedValue(undefined);

      expect(await translationService.buildProjectTranslations()).toBe(build.data as never);
      expect(start).toHaveBeenCalledTimes(3);
      expect(sleep).toHaveBeenCalledTimes(2);
    });

    test('gives up once the retry limit is reached', async () => {
      const start = spyOn(apiClient.translationsApi, 'buildProject').mockRejectedValue(buildInProgress());
      spyOn(Bun, 'sleep').mockResolvedValue(undefined);

      expect(translationService.buildProjectTranslations()).rejects.toThrow(
        new CliError('Another build is still in progress after waiting 10 minutes. Try again later'),
      );
      expect(start).toHaveBeenCalledTimes(61);
    });

    test('does not retry other conflicts', async () => {
      const start = spyOn(apiClient.translationsApi, 'buildProject').mockRejectedValue(
        new CrowdinError('Something else', 409, {}),
      );

      expect(translationService.buildProjectTranslations()).rejects.toThrow(CliError);
      expect(start).toHaveBeenCalledTimes(1);
    });

    const tooManyBuilds = () => new CrowdinError('Too Many Project Builds', 429, {});

    test('reuses the latest finished matching build and warns on "Too Many Project Builds"', async () => {
      spyOn(apiClient.translationsApi, 'buildProject').mockRejectedValue(tooManyBuilds());
      const list = spyOn(apiClient.translationsApi, 'listProjectBuilds').mockResolvedValue({
        data: [
          { data: { id: 10, status: 'finished', finishedAt: '2026-12-21T10:00:00Z', attributes: { branchId: 5 } } },
          { data: { id: 12, status: 'inProgress', finishedAt: null, attributes: { branchId: 5 } } },
          {
            data: {
              id: 13,
              status: 'finished',
              finishedAt: '2026-12-21T12:00:00Z',
              attributes: { branchId: 5, pseudo: true },
            },
          },
          { data: { id: 14, status: 'finished', finishedAt: '2026-12-21T11:00:00Z', attributes: { branchId: 5 } } },
          { data: { id: 15, status: 'finished', finishedAt: '2026-12-21T13:00:00Z', attributes: { branchId: 9 } } },
        ],
      } as never);
      const check = spyOn(apiClient.translationsApi, 'checkBuildStatus');
      const warn = spyOn(output, 'warning');

      const result = await translationService.buildProjectTranslations({ branchId: 5 });

      expect(list).toHaveBeenCalledWith(PROJECT_ID, { branchId: 5 });
      expect(check).not.toHaveBeenCalled();
      expect(result.id).toBe(14);
      expect(warn).toHaveBeenCalledWith('Too many project builds; reusing latest finished build (#14)');
    });

    test('rethrows "Too Many Project Builds" when no reusable finished build exists', async () => {
      spyOn(apiClient.translationsApi, 'buildProject').mockRejectedValue(tooManyBuilds());
      spyOn(apiClient.translationsApi, 'listProjectBuilds').mockResolvedValue({ data: [] } as never);
      const warn = spyOn(output, 'warning');

      await expect(translationService.buildProjectTranslations()).rejects.toThrow(
        'Failed to build project translations. Too Many Project Builds',
      );
      expect(warn).not.toHaveBeenCalled();
    });
  });

  describe('buildProjectFileTranslation', () => {
    test('returns the download URL of the built file', async () => {
      spyOn(apiClient.translationsApi, 'buildProjectFileTranslation').mockResolvedValue({
        data: { url: 'https://example.test/uk.json' },
      } as never);

      expect(await translationService.buildProjectFileTranslation(40, 'uk')).toBe('https://example.test/uk.json');
    });

    // Left to the project settings, an untranslated file comes back as a 204 with no body.
    test('overrides the project export settings so the file is always exported whole', async () => {
      const spy = spyOn(apiClient.translationsApi, 'buildProjectFileTranslation').mockResolvedValue({
        data: { url: 'https://example.test/uk.json' },
      } as never);

      await translationService.buildProjectFileTranslation(40, 'uk');

      expect(spy).toHaveBeenCalledWith(PROJECT_ID, 40, {
        targetLanguageId: 'uk',
        skipUntranslatedStrings: false,
        skipUntranslatedFiles: false,
        exportApprovedOnly: false,
      });
    });

    test('overrides the approval and workflow filters through their own fields on Enterprise', async () => {
      apiClient = new Client({ token: 'a'.repeat(80), organization: 'acme' });
      translationService = new TranslationService(apiClient, output, PROJECT_ID);
      const spy = spyOn(apiClient.translationsApi, 'buildProjectFileTranslation').mockResolvedValue({
        data: { url: 'https://example.test/uk.json' },
      } as never);

      await translationService.buildProjectFileTranslation(40, 'uk');

      expect(spy).toHaveBeenCalledWith(PROJECT_ID, 40, {
        targetLanguageId: 'uk',
        skipUntranslatedStrings: false,
        skipUntranslatedFiles: false,
        exportWithMinApprovalsCount: 0,
        exportStringsThatPassedWorkflow: false,
      });
    });
  });

  describe('getTranslationDownloadUrl', () => {
    test('returns download URL for build', async () => {
      spyOn(apiClient.translationsApi, 'downloadTranslations').mockResolvedValue({
        data: { url: 'https://example.test/translations.zip' },
      } as never);

      const url = await translationService.getTranslationDownloadUrl(99);

      expect(url).toBe('https://example.test/translations.zip');
    });

    test('calls API with projectId and buildId', async () => {
      const spy = spyOn(apiClient.translationsApi, 'downloadTranslations').mockResolvedValue({
        data: { url: 'https://example.test/translations.zip' },
      } as never);

      await translationService.getTranslationDownloadUrl(42);

      expect(spy).toHaveBeenCalledWith(PROJECT_ID, 42);
    });

    test('wraps API error as CliError', async () => {
      spyOn(apiClient.translationsApi, 'downloadTranslations').mockRejectedValue(new Error('gone'));

      expect(translationService.getTranslationDownloadUrl(99)).rejects.toThrow(CliError);
    });
  });

  describe('getMtSupportedLanguageIds', () => {
    test('returns the supported language ids of the engine', async () => {
      const spy = spyOn(apiClient.machineTranslationApi, 'getMt').mockResolvedValue({
        data: { supportedLanguageIds: ['ua', 'fr'] },
      } as never);

      const languageIds = await translationService.getMtSupportedLanguageIds(7, 'en');

      expect(spy).toHaveBeenCalledWith(7);
      expect(languageIds).toEqual(['ua', 'fr']);
    });

    test('returns the targets of the source language pair when the engine has pairs', async () => {
      spyOn(apiClient.machineTranslationApi, 'getMt').mockResolvedValue({
        data: { supportedLanguageIds: ['en', 'de', 'no'], supportedLanguagePairs: { en: ['de', 'no'], fr: ['en'] } },
      } as never);

      expect(await translationService.getMtSupportedLanguageIds(7, 'fr')).toEqual(['en']);
      expect(await translationService.getMtSupportedLanguageIds(7, 'ja')).toEqual([]);
    });

    test('wraps API error as CliError', async () => {
      spyOn(apiClient.machineTranslationApi, 'getMt').mockRejectedValue(new Error('not found'));

      expect(translationService.getMtSupportedLanguageIds(7, 'en')).rejects.toThrow(CliError);
    });
  });

  describe('preTranslate', () => {
    test('polls until finished and returns the final status', async () => {
      const apply = spyOn(apiClient.translationsApi, 'applyPreTranslation').mockResolvedValue({
        data: { identifier: '121', status: 'created', progress: 0 },
      } as never);
      const check = spyOn(apiClient.translationsApi, 'preTranslationStatus')
        .mockResolvedValueOnce({ data: { identifier: '121', status: 'inProgress', progress: 50 } } as never)
        .mockResolvedValueOnce({ data: { identifier: '121', status: 'finished', progress: 100 } } as never);
      spyOn(Bun, 'sleep').mockResolvedValue(undefined);

      const request = { languageIds: ['ua'], fileIds: [101] };
      const status = await translationService.preTranslate(request, false);

      expect(apply).toHaveBeenCalledWith(PROJECT_ID, request);
      expect(check).toHaveBeenCalledWith(PROJECT_ID, '121');
      expect(status.status).toBe('finished');
    });

    test('throws CliError when pre-translation fails', async () => {
      spyOn(apiClient.translationsApi, 'applyPreTranslation').mockResolvedValue({
        data: { identifier: '121', status: 'inProgress', progress: 10 },
      } as never);
      spyOn(apiClient.translationsApi, 'preTranslationStatus').mockResolvedValue({
        data: { identifier: '121', status: 'failed', progress: 10 },
      } as never);
      spyOn(Bun, 'sleep').mockResolvedValue(undefined);

      expect(translationService.preTranslate({ languageIds: ['ua'], fileIds: [101] }, false)).rejects.toThrow(CliError);
    });
  });

  describe('startPreTranslation', () => {
    test('submits the job and returns its initial status without polling', async () => {
      const apply = spyOn(apiClient.translationsApi, 'applyPreTranslation').mockResolvedValue({
        data: { identifier: '121', status: 'created', progress: 0 },
      } as never);
      const check = spyOn(apiClient.translationsApi, 'preTranslationStatus');

      const request = { languageIds: ['ua'], fileIds: [101] };
      const status = await translationService.startPreTranslation(request);

      expect(apply).toHaveBeenCalledWith(PROJECT_ID, request);
      expect(check).not.toHaveBeenCalled();
      expect(status).toEqual({ identifier: '121', status: 'created', progress: 0 } as never);
    });

    test('wraps API error as CliError', async () => {
      spyOn(apiClient.translationsApi, 'applyPreTranslation').mockRejectedValue(new Error('boom'));

      expect(translationService.startPreTranslation({ languageIds: ['ua'], fileIds: [101] })).rejects.toThrow(CliError);
    });
  });

  describe('getPreTranslationStatus', () => {
    test('returns the status data', async () => {
      const spy = spyOn(apiClient.translationsApi, 'preTranslationStatus').mockResolvedValue({
        data: { identifier: '121', status: 'finished', progress: 100 },
      } as never);

      const status = await translationService.getPreTranslationStatus('121');

      expect(spy).toHaveBeenCalledWith(PROJECT_ID, '121');
      expect(status.status).toBe('finished');
    });

    test('wraps API error as CliError', async () => {
      spyOn(apiClient.translationsApi, 'preTranslationStatus').mockRejectedValue(new Error('boom'));

      expect(translationService.getPreTranslationStatus('121')).rejects.toThrow(CliError);
    });
  });

  describe('listPreTranslations', () => {
    test('fetches every page and unwraps the statuses', async () => {
      const listPreTranslations = mock(async () => ({
        data: [{ data: { identifier: '121' } }, { data: { identifier: '122' } }],
      }));
      spyOn(apiClient.translationsApi, 'withFetchAll').mockReturnValue({ listPreTranslations } as never);

      const statuses = await translationService.listPreTranslations();

      expect(listPreTranslations).toHaveBeenCalledWith(PROJECT_ID);
      expect(statuses.map((status) => status.identifier)).toEqual(['121', '122']);
    });
  });

  describe('waitForPreTranslation', () => {
    test('polls an existing job until finished', async () => {
      const check = spyOn(apiClient.translationsApi, 'preTranslationStatus')
        .mockResolvedValueOnce({ data: { identifier: '121', status: 'inProgress', progress: 50 } } as never)
        .mockResolvedValueOnce({ data: { identifier: '121', status: 'finished', progress: 100 } } as never);
      spyOn(Bun, 'sleep').mockResolvedValue(undefined);

      const status = await translationService.waitForPreTranslation('121', false);

      expect(check).toHaveBeenCalledTimes(2);
      expect(status.status).toBe('finished');
    });

    test('throws CliError for a canceled job', async () => {
      spyOn(apiClient.translationsApi, 'preTranslationStatus').mockResolvedValue({
        data: { identifier: '121', status: 'canceled', progress: 10 },
      } as never);

      expect(translationService.waitForPreTranslation('121', false)).rejects.toThrow(CliError);
    });
  });

  describe('getPreTranslationReport', () => {
    test('returns the report data', async () => {
      const report = { preTranslateType: 'tm', languages: [] };
      const spy = spyOn(apiClient.translationsApi, 'getPreTranslationReport').mockResolvedValue({
        data: report,
      } as never);

      const result = await translationService.getPreTranslationReport('121');

      expect(spy).toHaveBeenCalledWith(PROJECT_ID, '121');
      expect(result).toBe(report as never);
    });

    test('wraps API error as CliError', async () => {
      spyOn(apiClient.translationsApi, 'getPreTranslationReport').mockRejectedValue(new Error('boom'));

      expect(translationService.getPreTranslationReport('121')).rejects.toThrow(CliError);
    });
  });
});
