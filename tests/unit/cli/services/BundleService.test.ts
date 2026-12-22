import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test';
import { Client, CrowdinError } from '@crowdin/crowdin-api-client';
import CliError from '@/cli/errors/CliError.ts';
import { BundleService } from '@/cli/services/BundleService.ts';

const PROJECT_ID = 123;

describe('BundleService', () => {
  let apiClient: Client;
  let bundleService: BundleService;

  beforeEach(() => {
    apiClient = new Client({ token: 'a'.repeat(80) });
    bundleService = new BundleService(apiClient, PROJECT_ID);
    spyOn(Bun, 'sleep').mockResolvedValue(undefined);
  });

  afterEach(() => {
    mock.restore();
  });

  describe('exportBundle', () => {
    test('starts, polls until finished, then returns the export identifier', async () => {
      const start = spyOn(apiClient.bundlesApi, 'exportBundle').mockResolvedValue({
        data: { identifier: 'export-1', status: 'created', progress: 0 },
      } as never);
      const statuses = [
        { data: { identifier: 'export-1', status: 'inProgress', progress: 50 } },
        { data: { identifier: 'export-1', status: 'finished', progress: 100 } },
      ];
      const statusSpy = spyOn(apiClient.bundlesApi, 'checkBundleExportStatus').mockImplementation(
        async () => statuses.shift() as never,
      );
      const progress: number[] = [];

      const result = await bundleService.exportBundle(5, (p) => progress.push(p));

      expect(start).toHaveBeenCalledWith(PROJECT_ID, 5);
      expect(statusSpy).toHaveBeenCalledWith(PROJECT_ID, 5, 'export-1');
      expect(statusSpy).toHaveBeenCalledTimes(2);
      expect(progress).toEqual([50, 100]);
      expect(result).toBe('export-1');
    });

    test('throws when the export status reports failure', async () => {
      spyOn(apiClient.bundlesApi, 'exportBundle').mockResolvedValue({
        data: { identifier: 'export-1', status: 'created', progress: 0 },
      } as never);
      spyOn(apiClient.bundlesApi, 'checkBundleExportStatus').mockResolvedValue({
        data: { identifier: 'export-1', status: 'failed', progress: 0 },
      } as never);

      await expect(bundleService.exportBundle(5)).rejects.toThrow(new CliError('Failed to build the bundle'));
    });

    test('retries the start on a transient in-progress error', async () => {
      const start = spyOn(apiClient.bundlesApi, 'exportBundle')
        .mockRejectedValueOnce(
          new CrowdinError("Another export is currently in progress. Please wait until it's finished.", 400, {}),
        )
        .mockResolvedValueOnce({ data: { identifier: 'export-1', status: 'finished', progress: 100 } } as never);

      const result = await bundleService.exportBundle(5);

      expect(start).toHaveBeenCalledTimes(2);
      expect(result).toBe('export-1');
    });
  });

  describe('list', () => {
    // Without withFetchAll the default page size silently caps the listing at 25 bundles.
    test('pages through every bundle', async () => {
      const withFetchAll = spyOn(apiClient.bundlesApi, 'withFetchAll');
      spyOn(apiClient.bundlesApi, 'listBundles').mockResolvedValue({
        data: [{ data: { id: 1, name: 'first' } }],
      } as never);

      const result = await bundleService.list();

      expect(withFetchAll).toHaveBeenCalled();
      expect(result.map((bundle) => bundle.id)).toEqual([1]);
    });
  });

  test('add returns the created bundle', async () => {
    const payload = { name: 'Bundle' } as never;
    const addBundle = spyOn(apiClient.bundlesApi, 'addBundle').mockResolvedValue({ data: { id: 7 } } as never);

    expect(await bundleService.add(payload)).toEqual({ id: 7 } as never);
    expect(addBundle).toHaveBeenCalledWith(PROJECT_ID, payload);
  });

  test('get returns the bundle', async () => {
    const getBundle = spyOn(apiClient.bundlesApi, 'getBundle').mockResolvedValue({ data: { id: 7 } } as never);

    expect(await bundleService.get(7)).toEqual({ id: 7 } as never);
    expect(getBundle).toHaveBeenCalledWith(PROJECT_ID, 7);
  });
});
