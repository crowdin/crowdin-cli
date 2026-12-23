import type { BaseOutput } from './BaseOutput.ts';

/**
 * One status line for a batch of concurrent uploads, shown only once the batch has run past
 * `delay`, so quick batches never flash it. It names the upload that has been running longest —
 * the one a slow batch is waiting on — next to how many have finished.
 */
export class UploadStatus {
  // Set iteration follows insertion, so the first entry is the oldest upload still running.
  private readonly running = new Set<{ label: string }>();
  private readonly timer: Timer;
  private finished = 0;
  private shown = false;

  constructor(
    private readonly output: BaseOutput,
    private readonly total: number,
    delay = 1000,
  ) {
    this.timer = setTimeout(() => {
      this.shown = true;
      this.render();
    }, delay);
  }

  track<T>(label: string, task: () => Promise<T>): () => Promise<T> {
    return async () => {
      const entry = { label };

      this.running.add(entry);
      this.render();

      try {
        return await task();
      } finally {
        this.running.delete(entry);
        this.finished++;
        this.render();
      }
    };
  }

  stop(): void {
    clearTimeout(this.timer);

    if (this.shown) {
      this.shown = false;
      this.output.status(undefined);
    }
  }

  private render(): void {
    if (!this.shown) {
      return;
    }

    const [oldest] = this.running;
    const count = `${this.finished}/${this.total} done`;

    this.output.status(oldest ? `${count}, waiting on '${oldest.label}'` : count);
  }
}
