import { describe, expect, test } from 'bun:test';
import type { GlobalOptions } from '@/cli/options.ts';
import { TextOutput } from '@/cli/output/TextOutput.ts';
import { UploadStatus } from '@/cli/output/UploadStatus.ts';

class RecordingOutput extends TextOutput {
  readonly statuses: (string | undefined)[] = [];

  constructor() {
    super('text', { output: 'text', progress: true } as GlobalOptions);
  }

  override status(message?: string): void {
    this.statuses.push(message);
  }
}

describe('UploadStatus', () => {
  test('stays hidden when the batch finishes before the delay', async () => {
    const output = new RecordingOutput();

    const status = new UploadStatus(output, 1, 50);

    await status.track('a.json', async () => {})();
    status.stop();

    await Bun.sleep(80);

    expect(output.statuses).toEqual([]);
  });

  test('names the longest-running upload and counts finished ones, then takes the line down', async () => {
    const output = new RecordingOutput();
    const { promise: slow, resolve: finishSlow } = Promise.withResolvers<void>();

    const status = new UploadStatus(output, 2, 10);
    const slowUpload = status.track('big.xliff', () => slow)();

    await status.track('small.json', async () => {})();
    await Bun.sleep(30);

    expect(output.statuses.at(-1)).toBe("1/2 done, waiting on 'big.xliff'");

    finishSlow();
    await slowUpload;

    expect(output.statuses.at(-1)).toBe('2/2 done');

    status.stop();

    expect(output.statuses.at(-1)).toBeUndefined();
  });

  test('releases a task that fails', async () => {
    const output = new RecordingOutput();
    const status = new UploadStatus(output, 1, 0);

    await Bun.sleep(5);

    await expect(
      status.track('broken.json', async () => {
        throw new Error('nope');
      })(),
    ).rejects.toThrow('nope');
    expect(output.statuses.at(-1)).toBe('1/1 done');

    status.stop();
  });
});
