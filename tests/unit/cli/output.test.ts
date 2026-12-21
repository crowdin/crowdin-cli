import { afterEach, describe, expect, spyOn, test } from 'bun:test';
import type { GlobalOptions } from '@/cli/options.ts';
import { TextOutput } from '@/cli/output/TextOutput.ts';
import { createOutput, getOutputFormatFromArgs, type View } from '@/cli/output.ts';

describe('getOutputFormat', () => {
  test('defaults to text when no output flag is present', () => {
    expect(getOutputFormatFromArgs(['file', 'upload']).output).toBe('text');
  });

  test('reads a spaced --output value', () => {
    expect(getOutputFormatFromArgs(['--output', 'plain']).output).toBe('plain');
  });

  test('reads the -o short flag', () => {
    expect(getOutputFormatFromArgs(['-o', 'json']).output).toBe('json');
  });

  test('reads an --output=value form', () => {
    expect(getOutputFormatFromArgs(['--output=toon']).output).toBe('toon');
  });

  test('ignores an unknown output value and keeps the default', () => {
    expect(getOutputFormatFromArgs(['--output', 'xml']).output).toBe('text');
  });
});

describe('machine output keys', () => {
  type Entity = { id: number; name: string; secret?: string; extra?: number };

  const globalOptions: GlobalOptions = {
    colors: false,
    config: '',
    progress: false,
    verbose: false,
    output: 'json',
    debug: false,
  };

  const view: View<Entity> = { text: (entity) => entity.name, keys: ['id', 'name'] };

  afterEach(() => {
    (console.log as ReturnType<typeof spyOn>).mockRestore?.();
  });

  test('keeps only the view keys in a list', () => {
    const log = spyOn(console, 'log').mockImplementation(() => {});

    createOutput(globalOptions).list([{ id: 1, name: 'main', secret: 'hidden' }], view);

    expect(log).toHaveBeenCalledWith(JSON.stringify([{ id: 1, name: 'main' }], null, 2));
  });

  test('keeps only the view keys in a single item', () => {
    const log = spyOn(console, 'log').mockImplementation(() => {});

    createOutput(globalOptions).item({ id: 2, name: 'dev', secret: 'hidden' }, view);

    expect(log).toHaveBeenCalledWith(JSON.stringify({ id: 2, name: 'dev' }, null, 2));
  });

  test('fills a missing key with null so every row carries the same keys', () => {
    const log = spyOn(console, 'log').mockImplementation(() => {});
    const verboseView: View<Entity> = { text: (entity) => entity.name, keys: ['id', 'name', 'extra'] };

    createOutput(globalOptions).list(
      [
        { id: 1, name: 'main', extra: 7 },
        { id: 2, name: 'dev' },
      ],
      verboseView,
    );

    expect(log).toHaveBeenCalledWith(
      JSON.stringify(
        [
          { id: 1, name: 'main', extra: 7 },
          { id: 2, name: 'dev', extra: null },
        ],
        null,
        2,
      ),
    );
  });

  test('serializes the item whole when the view declares no keys', () => {
    const log = spyOn(console, 'log').mockImplementation(() => {});

    createOutput(globalOptions).list(['src/main.json'], { text: (path) => path });

    expect(log).toHaveBeenCalledWith(JSON.stringify(['src/main.json'], null, 2));
  });
});

describe('diagnostics', () => {
  /** stderr writes with the newline each one ends in stripped, one entry per diagnostic. */
  function captureStderr(): string[] {
    const errors: string[] = [];

    spyOn(process.stderr, 'write').mockImplementation((chunk) => {
      errors.push(String(chunk).replace(/\n$/, ''));
      return true;
    });

    return errors;
  }

  afterEach(() => {
    (process.stderr.write as ReturnType<typeof spyOn>).mockRestore?.();
  });

  const options = (output: string): GlobalOptions => ({
    colors: false,
    config: '',
    progress: false,
    verbose: false,
    output,
    debug: false,
  });

  // stdout carries the result document and nothing else, so a command that warns and then fails
  // still leaves parseable output behind.
  test.each(['json', 'toon', 'text', 'plain'])('keeps diagnostics off stdout in %s', (format) => {
    const log = spyOn(console, 'log').mockImplementation(() => {});
    captureStderr();

    const out = createOutput(options(format));

    out.warning('a warning');
    out.error('a failure');

    expect(log).not.toHaveBeenCalled();
  });

  test('emits one JSON object per diagnostic in machine formats', () => {
    const errors = captureStderr();

    const out = createOutput(options('json'));

    out.warning("Project doesn't contain the 'a.yml' file");
    out.error('No valid file specified for the task', { code: 1 });

    expect(errors.map((line) => JSON.parse(line))).toEqual([
      { level: 'warning', message: "Project doesn't contain the 'a.yml' file" },
      { level: 'error', message: 'No valid file specified for the task', code: 1 },
    ]);
    // One record per line: pretty-printing would spread a record over several and take the
    // newline separator with it. Parsing alone does not catch that — whitespace is legal JSON.
    expect(errors.every((line) => !line.includes('\n'))).toBe(true);
  });

  // toon records span lines, so a blank line ends each one. Newlines inside a message are
  // escaped by both formats, so neither separator can turn up inside a record.
  test('emits toon blocks separated by a blank line when the output format is toon', () => {
    const errors = captureStderr();

    const out = createOutput(options('toon'));

    out.warning('a warning');
    out.error('a failure', { code: 1 });

    expect(errors.map((line) => `${line}\n`).join('')).toBe(
      'level: warning\nmessage: a warning\n\nlevel: error\nmessage: a failure\ncode: 1\n\n',
    );
  });

  test('escapes a newline inside a message rather than ending the record', () => {
    const errors = captureStderr();

    createOutput(options('toon')).warning('first line\n\nsecond line');

    const stream = errors.map((line) => `${line}\n`).join('');

    // One record, so exactly one blank line: the separator at the end, none from the message.
    expect(stream.split('\n\n')).toHaveLength(2);
    expect(stream).toContain('\\n\\nsecond line');
  });

  // Warnings used to be dropped outside text, so --output consumers lost them silently.
  test('reports warnings in every format', () => {
    for (const format of ['json', 'toon', 'text', 'plain']) {
      const errors = captureStderr();

      createOutput(options(format)).warning('a warning');

      expect(errors).toEqual([expect.stringContaining('a warning')]);
      (process.stderr.write as ReturnType<typeof spyOn>).mockRestore();
    }
  });

  test('leaves the symbol off the plain line', () => {
    const errors = captureStderr();

    createOutput(options('plain')).error('a failure');

    expect(errors).toEqual(['a failure']);
  });
});

describe('spinner colors', () => {
  const ESCAPE = '\u001b[';
  // Colour (SGR) sequences only — cursor and erase sequences are not colour.
  // biome-ignore lint/suspicious/noControlCharactersInRegex: ESC is what an SGR sequence starts with
  const SGR = /\u001b\[[0-9;]*m/;

  const textOptions = (colors: boolean): GlobalOptions => ({
    colors,
    config: '',
    progress: true,
    verbose: false,
    output: 'text',
    debug: false,
  });

  // Everything clack styles — the animated frame, the settled symbol, and the line its own
  // SIGINT/exit handlers print — reaches the terminal through the spinner's output stream.
  async function runSpinner(colors: boolean, ending: 'stop' | 'cancel'): Promise<string> {
    const written: string[] = [];

    spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      written.push(String(chunk));
      return true;
    });

    // Off a TTY clack skips readline entirely, which hides every way the stream it is handed can
    // fall short of a real one — the reason a shim that only declared write/columns/isTTY passed
    // here and then threw on `output.on('resize')` in a terminal.
    const wasTTY = process.stdout.isTTY;

    process.stdout.isTTY = true;

    const output = createOutput(textOptions(colors));

    try {
      output.spinner('probe', 'start', 'Working');
      // Frames render on an interval, so yield long enough for at least one to be written.
      await Bun.sleep(200);
      output.spinner('probe', ending, ending === 'stop' ? 'Done' : 'Canceled');
    } finally {
      process.stdout.isTTY = wasTTY;
    }

    return written.join('');
  }

  test('emits no color escapes when colors are disabled', async () => {
    const output = await runSpinner(false, 'stop');

    expect(output).toContain('Done');
    expect(output).not.toMatch(SGR);
    // Cursor and erase sequences have to survive or the spinner scrolls instead of animating.
    expect(output).toContain(`${ESCAPE}?25l`);
  });

  // clack's cancel line comes from its own signal handlers, outside our spinner wrapper.
  test('emits no color escapes when a spinner is cancelled', async () => {
    const output = await runSpinner(false, 'cancel');

    expect(output).toContain('Canceled');
    expect(output).not.toMatch(SGR);
  });

  test('keeps the colors when they are enabled', async () => {
    expect(await runSpinner(true, 'stop')).toMatch(SGR);
    expect(await runSpinner(true, 'cancel')).toMatch(SGR);
  });

  // On a TTY clack hands this stream to readline, which subscribes with output.on('resize') and
  // unsubscribes on close. A stream that only declares write/columns/isTTY passes every test
  // above — off a TTY clack never reaches readline — and then throws in a real terminal. Off-TTY
  // tests cannot reach that path, so assert the stream stays interchangeable with stdout instead.
  test.each(['write', 'on', 'off', 'once', 'removeListener', 'emit'])('forwards %s to the real stream', (method) => {
    expect(typeof (TextOutput.uncoloredStdout as unknown as Record<string, unknown>)[method]).toBe('function');
  });

  test('forwards the stream properties readline reads', () => {
    expect(TextOutput.uncoloredStdout.columns).toBe(process.stdout.columns);
    expect(TextOutput.uncoloredStdout.isTTY).toBe(process.stdout.isTTY);
  });

  // console.table bolds its header row on a TTY with no opt-out, which leaked past --no-colors.
  // Only visible on a terminal, so assert on the rendered string rather than on stdout.
  test('renders the grid without styling when colors are disabled', () => {
    const log = spyOn(console, 'log').mockImplementation(() => {});
    const grid = { af: { Translated: '0%' }, ar: { Translated: '5%' } };

    createOutput({ ...textOptions(false), progress: false }).table(grid);

    expect(log).toHaveBeenCalledWith(expect.stringContaining('Translated'));
    expect(log).toHaveBeenCalledWith(expect.not.stringMatching(SGR));
  });

  // A row list, unlike the keyed grid above, keeps rows that share a value — the case that made
  // 'context status --by-file' collapse two branches' copies of one path into a single row.
  test('renders every row of a grid, duplicates included, and honours --no-colors', () => {
    const log = spyOn(console, 'log').mockImplementation(() => {});

    createOutput({ ...textOptions(false), progress: false }).grid({
      columns: [
        { name: 'file', title: 'File', alignment: 'left' },
        { name: 'branch', title: 'Branch', alignment: 'left' },
      ],
      rows: [
        { file: '/first.txt', branch: '' },
        { file: '/first.txt', branch: 'feature' },
      ],
    });

    const rendered = log.mock.calls
      .map((call) => call[0])
      .find((line) => String(line).includes('/first.txt')) as string;

    expect(rendered.split('\n').filter((line) => line.includes('/first.txt'))).toHaveLength(2);
    expect(rendered).toContain('feature');
    expect(rendered).not.toMatch(SGR);
  });

  // console-table-printer paints every cell white by default, which reads as grey; only the header
  // should carry styling, the same as the keyed grid above.
  test('leaves grid cells in the terminal foreground and bolds only the header', () => {
    const log = spyOn(console, 'log').mockImplementation(() => {});

    createOutput({ ...textOptions(true), progress: false }).grid({
      columns: [{ name: 'file', title: 'File', alignment: 'left' }],
      rows: [{ file: '/first.txt' }],
    });

    const rendered = log.mock.calls
      .map((call) => call[0])
      .filter((line) => String(line).includes('/first.txt'))
      .at(-1) as string;
    const [, header, , row] = rendered.split('\n');

    expect(header).toMatch(SGR);
    expect(row).not.toMatch(SGR);
  });
});

describe('status line', () => {
  const statusOptions = (progress: boolean): GlobalOptions => ({
    colors: false,
    config: '',
    progress,
    verbose: false,
    output: 'text',
    debug: false,
  });

  function capture(isTTY: boolean, run: () => void, columns = 80): string {
    const written: string[] = [];
    const wasTTY = process.stdout.isTTY;
    const wasColumns = process.stdout.columns;
    const write = spyOn(process.stdout, 'write').mockImplementation((chunk) => {
      written.push(String(chunk));
      return true;
    });
    const log = spyOn(console, 'log').mockImplementation((line) => {
      written.push(`${line}\n`);
    });

    process.stdout.isTTY = isTTY;
    process.stdout.columns = columns;

    try {
      run();
    } finally {
      process.stdout.isTTY = wasTTY;
      process.stdout.columns = wasColumns;
      write.mockRestore();
      log.mockRestore();
    }

    return written.join('');
  }

  test('erases itself before a line is printed and redraws below it', () => {
    const written = capture(true, () => {
      const output = createOutput(statusOptions(true));

      output.status('1/2 done');
      output.success("File 'a.json'");
      output.status(undefined);
    });

    expect(written).toBe("\r\u001b[2K◒  1/2 done\r\u001b[2K◆  File 'a.json'\n\r\u001b[2K◐  1/2 done\r\u001b[2K");
  });

  // Wrapping onto a second row would leave that row behind on every frame.
  test('fits wide characters into the terminal width', () => {
    const written = capture(
      true,
      () => {
        const output = createOutput(statusOptions(true));

        output.status("waiting on '日本語のファイル.json'");
        output.status(undefined);
      },
      20,
    );

    const line = written.split('\r\u001b[2K')[1] as string;

    expect(line).toBe("◒  waiting on '日本");
    expect(Bun.stringWidth(line)).toBeLessThan(20);
  });

  test('stops listening for Ctrl+C once the line is down', () => {
    const listeners = process.listenerCount('SIGINT');

    capture(true, () => {
      const output = createOutput(statusOptions(true));

      output.status('1/2 done');
      expect(process.listenerCount('SIGINT')).toBe(listeners + 1);
      output.status(undefined);
    });

    expect(process.listenerCount('SIGINT')).toBe(listeners);
  });

  // Emitting SIGINT would reach the test runner's own listeners too, so call ours directly.
  test('takes the line down on Ctrl+C and lets the signal end the process', () => {
    const kill = spyOn(process, 'kill').mockImplementation(() => true);

    try {
      const written = capture(true, () => {
        createOutput(statusOptions(true)).status('1/2 done');
        (process.listeners('SIGINT').at(-1) as () => void)();
      });

      expect(written.endsWith('1/2 done\r\u001b[2K')).toBe(true);
      expect(kill).toHaveBeenCalledWith(process.pid, 'SIGINT');
    } finally {
      kill.mockRestore();
    }
  });

  test('redraws with the latest message', () => {
    const written = capture(true, () => {
      const output = createOutput(statusOptions(true));

      output.status('1/2 done');
      output.status('2/2 done');
      output.info('Summary');
      output.status(undefined);
    });

    expect(written).toEndWith('Summary\n\r\u001b[2K◐  2/2 done\r\u001b[2K');
  });

  test.each(['intro', 'outro', 'cancel'] as const)('prints the %s above the line', (method) => {
    const written = capture(true, () => {
      const output = createOutput(statusOptions(true));

      output.status('1/2 done');
      output[method]('Uploading sources');
      output.status(undefined);
    });

    const message = written.indexOf('Uploading sources');

    expect(written.indexOf('◒  1/2 done\r\u001b[2K')).toBeLessThan(message);
    expect(written.indexOf('◐  1/2 done')).toBeGreaterThan(message);
  });

  test.each([
    ['off a terminal', false, true],
    ['with --no-progress', true, false],
  ])('draws nothing %s', (_name, isTTY, progress) => {
    const written = capture(isTTY, () => {
      const output = createOutput(statusOptions(progress));

      output.status('1/2 done');
      output.status(undefined);
    });

    expect(written).toBe('');
  });

  test.each(['plain', 'json'])('draws nothing in %s output', (format) => {
    const written = capture(true, () => {
      const output = createOutput({ ...statusOptions(true), output: format });

      output.status('1/2 done');
      output.status(undefined);
    });

    expect(written).toBe('');
  });
});
