import {
  cancel,
  intro,
  outro,
  S_ERROR,
  S_INFO,
  S_SUCCESS,
  S_WARN,
  type SpinnerResult,
  spinner,
  unicode,
} from '@clack/prompts';
import { Table } from 'console-table-printer';
import { BaseOutput, type DiagnosticLevel, type SpinnerOperation, type TableGrid, type View } from './BaseOutput.ts';
import { colors } from './colors.ts';

export class TextOutput extends BaseOutput {
  // biome-ignore lint/suspicious/noControlCharactersInRegex: ESC is what an SGR sequence starts with
  private static readonly SGR_SEQUENCE = /\u001b\[[0-9;]*m/g;

  /**
   * clack styles the spinner with node's `styleText` rather than through our colors module — the
   * animated frame, the symbol it settles on, and the 'Canceled' line its own SIGINT/exit handlers
   * print. Only the frame takes a hook, and the handlers run outside our wrapper entirely, so
   * `--no-colors` strips color on the way out instead. Cursor and erase sequences have to survive
   * or the spinner scrolls instead of animating in place.
   *
   * Everything but `write` has to reach the real stream: on a TTY clack hands this to
   * `readline.createInterface`, which subscribes with `output.on('resize')` and reads `columns`.
   * A shim that declares only the members clack looks like it uses throws there, so forward the
   * whole stream and intercept the one method.
   */
  static readonly uncoloredStdout = new Proxy(process.stdout, {
    get(target, property) {
      if (property !== 'write') {
        return Reflect.get(target, property, target);
      }

      return (chunk: unknown, ...rest: unknown[]) =>
        (target.write as (...args: unknown[]) => boolean)(
          typeof chunk === 'string' ? chunk.replace(TextOutput.SGR_SEQUENCE, '') : chunk,
          ...rest,
        );
    },
  });

  private static readonly STATUS_FRAMES = unicode ? '◒◐◓◑' : '•oO0';

  private readonly spinners: Record<string, SpinnerResult> = {};

  private statusLine?: { message: string; frame: number; timer: Timer };

  /**
   * Ctrl+C would otherwise leave the line on screen with no newline after it, and the shell's
   * prompt would land on it. Once the line is gone the signal goes out again, so the process
   * still dies of SIGINT the way it would have.
   */
  private readonly onInterrupt = () => {
    this.status(undefined);
    process.kill(process.pid, 'SIGINT');
  };

  override intro(message: string): void {
    this.aboveStatus(() => intro(message));
  }

  override outro(message: string): void {
    this.aboveStatus(() => outro(message));
  }

  override cancel(message: string): void {
    this.aboveStatus(() => cancel(message));
  }

  override log(data: string): void {
    this.aboveStatus(() => console.log(data));
  }

  override success(message: string): void {
    this.aboveStatus(() => console.log(`${colors.green(S_SUCCESS)}  ${message}`));
  }

  override info(message: string): void {
    this.aboveStatus(() => console.log(`${colors.blue(S_INFO)}  ${message}`));
  }

  override error(message: string, options?: { code?: number }): void {
    this.aboveStatus(() => super.error(message, options));
  }

  override warning(message: string): void {
    this.aboveStatus(() => super.warning(message));
  }

  /**
   * Drawn by hand rather than with a clack spinner: lines get printed above this one while it
   * runs, and clack's spinner redraws over whatever was written since its last frame.
   */
  override status(message?: string): void {
    if (!this.options.progress || !process.stdout.isTTY) {
      return;
    }

    if (message === undefined) {
      if (this.statusLine) {
        clearInterval(this.statusLine.timer);
        process.removeListener('SIGINT', this.onInterrupt);
        this.statusLine = undefined;
        this.eraseStatus();
      }

      return;
    }

    if (this.statusLine) {
      this.statusLine.message = message;
      return;
    }

    // unref: a status left up must not hold the process open after the command is done
    const statusLine = { message, frame: 0, timer: setInterval(() => this.drawStatus(statusLine), 80).unref() };

    this.statusLine = statusLine;
    process.once('SIGINT', this.onInterrupt);
    this.drawStatus(statusLine);
  }

  grid({ columns, rows }: TableGrid): void {
    const table = new Table({
      columns,
      shouldDisableColors: !this.options.colors,
      // The library paints every cell white, which reads as grey next to the rest of the output.
      // An unmapped colour renders as plain text, leaving cells in the terminal's own foreground
      // with only the header bold, as table() does.
      colorMap: { white: undefined },
    });

    table.addRows(rows);

    this.aboveStatus(() => console.log(table.render()));
  }

  table(data: object | unknown[]): void {
    // Not console.table: it bolds the header row on a TTY and ignores --no-colors.
    // trimEnd because the rendered grid ends in a newline and console.log adds its own.
    this.aboveStatus(() => console.log(Bun.inspect.table(data, { colors: this.options.colors }).trimEnd()));
  }

  list<T>(items: T[], view: View<T>, { empty }: { empty?: string } = {}): void {
    if (items.length === 0) {
      if (empty) {
        this.info(empty);
      }

      return;
    }

    this.aboveStatus(() => {
      for (const item of items) {
        console.log(`${colors.cyan(S_SUCCESS)}  ${view.text(item)}`);
      }
    });
  }

  item<T>(value: T, view: View<T>, { mark = true }: { mark?: boolean } = {}): void {
    this.aboveStatus(() => console.log(mark ? `${colors.cyan(S_SUCCESS)}  ${view.text(value)}` : view.text(value)));
  }

  override spinner(identifier: string, operation: SpinnerOperation, message: string): void {
    if (!this.options.progress) {
      super.spinner(identifier, operation, message);
      return;
    }

    if (!this.spinners[identifier]) {
      this.spinners[identifier] = spinner(this.options.colors ? {} : { output: TextOutput.uncoloredStdout });
    }

    // clack hardcodes the spinner's error symbol (S_STEP_ERROR); clear it and
    // render our own symbol line instead so error styling stays consistent.
    if (operation === 'error') {
      this.spinners[identifier].clear();
      this.error(message);
      return;
    }

    this.spinners[identifier][operation](message);
  }

  protected diagnosticLine(level: DiagnosticLevel, message: string): string {
    const symbol = level === 'error' ? colors.red(S_ERROR) : colors.yellow(S_WARN);
    return `${symbol}  ${message}`;
  }

  private aboveStatus(write: () => void): void {
    const { statusLine } = this;

    if (!statusLine) {
      write();
      return;
    }

    this.eraseStatus();
    write();
    this.drawStatus(statusLine);
  }

  private drawStatus(statusLine: { message: string; frame: number }): void {
    const frames = TextOutput.STATUS_FRAMES;
    const frame = frames[statusLine.frame++ % frames.length] as string;
    // A wrapped line leaves its first rows behind when erased, so the message has to fit the
    // terminal: the frame and its two spaces take three columns, and the last one stays free.
    const message = TextOutput.fitWidth(statusLine.message, (process.stdout.columns || 80) - 4);

    this.eraseStatus();
    process.stdout.write(`${colors.magenta(frame)}  ${message}`);
  }

  // Measured in terminal columns, not characters: a CJK character or an emoji takes two.
  private static fitWidth(text: string, width: number): string {
    if (Bun.stringWidth(text) <= width) {
      return text;
    }

    let fitted = '';
    let used = 0;

    for (const { segment } of new Intl.Segmenter().segment(text)) {
      used += Bun.stringWidth(segment);

      if (used > width) {
        break;
      }

      fitted += segment;
    }

    return fitted;
  }

  private eraseStatus(): void {
    process.stdout.write('\r\u001b[2K');
  }
}
