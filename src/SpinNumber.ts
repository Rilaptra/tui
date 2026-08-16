import { emitKeypressEvents } from "node:readline";
import { c } from "./core";

/**
 * Configuration options for the {@link SpinNumber} prompt.
 */
export interface SpinConfig {
  /** The title displayed before the value. */
  title: string;
  /** The lowest allowed value. */
  min?: number;
  /** The highest allowed value. */
  max?: number;
  /**
   * The step used when spinning with arrow keys.
   * Hold `Shift` to step 10x. Default is `1`.
   */
  step?: number;
  /** The initial value. Defaults to `min`, or `0` when no min is set. */
  initial?: number;
  /** Optional unit suffix (e.g. `"MB"`, `"px"`, `"ms"`). */
  unit?: string;
}

/**
 * An interactive numeric spinner (a.k.a. number stepper / sidecar input).
 *
 * Displays a value between `❮`/`❯` arrow indicators that can be incremented
 * and decremented with the arrow keys, or overwritten by typing digits
 * directly. Typed input is buffered and validated (single leading minus,
 * single decimal point) and clamped to `[min, max]` on commit.
 *
 * ## Keyboard shortcuts
 *
 * | Key | Action |
 * | --- | --- |
 * | `Up` / `Right` | Increment by `step` |
 * | `Down` / `Left` | Decrement by `step` |
 * | `Shift` + Arrows | Increment/decrement by `step * 10` |
 * | `0-9`, `-`, `.` | Start/continue manual typing |
 * | `Backspace` | Delete the last typed character |
 * | `Enter` | Commit the value and resolve |
 * | `Ctrl+C` | Exit the process |
 *
 * @example
 * ```ts
 * import { SpinNumber } from "@rilaptra/tui";
 *
 * const timeout = await new SpinNumber({
 *   title: "Timeout:",
 *   min: 100,
 *   max: 5000,
 *   step: 100,
 *   initial: 1000,
 *   unit: "ms",
 * }).run();
 * ```
 */
export class SpinNumber {
  private config: SpinConfig;
  private value: number;

  // Manual typing state.
  private buffer = "";
  private isEditing = false;

  /**
   * Creates a new SpinNumber prompt.
   *
   * @param config - The prompt configuration (see {@link SpinConfig}).
   */
  constructor(config: SpinConfig) {
    this.config = { step: 1, ...config };
    this.value = config.initial ?? config.min ?? 0;
  }

  /**
   * Commits the typed buffer to the numeric value.
   *
   * Called when the user presses `Enter` or switches from typing back to
   * arrow-key spinning. Invalid input (empty or partial buffers like `"-"`)
   * is silently discarded and the previous value is kept.
   */
  private commitBuffer() {
    if (!this.isEditing || this.buffer === "" || this.buffer === "-") {
      this.isEditing = false;
      this.buffer = "";
      return;
    }

    let parsed = Number.parseFloat(this.buffer);

    // Robustness check: revert to the last valid value when unparsable.
    if (Number.isNaN(parsed)) {
      parsed = this.value;
    }

    this.value = this.clamp(parsed);
    this.isEditing = false;
    this.buffer = "";
  }

  /**
   * Clamps a value to the configured `[min, max]` range.
   *
   * @param val - The value to clamp.
   * @returns The clamped value.
   */
  private clamp(val: number): number {
    let final = val;
    if (this.config.min !== undefined && final < this.config.min) {
      final = this.config.min;
    }
    if (this.config.max !== undefined && final > this.config.max) {
      final = this.config.max;
    }
    return final;
  }

  /**
   * Starts the prompt and waits for the user to commit a value.
   *
   * @returns A promise that resolves to the committed number, clamped to
   *          the configured `[min, max]` range.
   */
  public async run(): Promise<number> {
    const { stdin, stdout } = process;
    if (stdin.setRawMode) stdin.setRawMode(true);
    stdin.resume();
    emitKeypressEvents(stdin);
    stdout.write("\x1B[?25l"); // Hide cursor by default.

    const render = () => {
      stdout.write("\x1B[2K\r"); // Clear the line.

      const qMark = c.cyan("? ");
      const title = c.bold(this.config.title);

      const unitStr = this.config.unit ? c.dim(` ${this.config.unit}`) : "";

      // 1. Value display — dim while editing, bright green otherwise.
      let valueDisplay = "";
      if (this.isEditing) {
        valueDisplay = c.dim(`${this.value}`);
      } else {
        valueDisplay = c.greenBold(`${this.value}`);
      }

      // 2. Arrow indicators — dimmed variants while editing.
      const canDec =
        this.config.min === undefined || this.value > this.config.min;
      const canInc =
        this.config.max === undefined || this.value < this.config.max;

      let leftArr = "";
      let rightArr = "";

      if (this.isEditing) {
        leftArr = canDec ? c.cyanDim("❮") : c.grayDim("❮");
        rightArr = canInc ? c.cyanDim("❯") : c.grayDim("❯");
      } else {
        leftArr = canDec ? c.cyan("❮") : c.gray("❮");
        rightArr = canInc ? c.cyan("❯") : c.gray("❯");
      }

      // 3. Sidecar input buffer while typing.
      const inputDisplay = this.isEditing
        ? c.yellow(`  ${this.buffer}`)
        : "";

      stdout.write(
        `${qMark}${title}  ${leftArr} ${valueDisplay}${unitStr} ${rightArr}${inputDisplay}`,
      );
    };

    render();

    return new Promise((resolve) => {
      const handleKey = (
        _: unknown,
        key: { name: string; ctrl: boolean; shift: boolean; sequence: string },
      ) => {
        if (key.ctrl && key.name === "c") {
          stdout.write("\n\x1B[?25h");
          process.exit(0);
        }

        const step = key.shift ? this.config.step! * 10 : this.config.step!;

        // 1. NAVIGATION / SPINNING (arrow keys).
        if (["up", "down", "left", "right"].includes(key.name)) {
          // Commit any pending typed value before spinning.
          if (this.isEditing) {
            this.commitBuffer();
          }

          if (key.name === "left" || key.name === "down") {
            this.value = this.clamp(this.value - step);
          } else {
            this.value = this.clamp(this.value + step);
          }
          render();
          return;
        }

        // 2. SUBMISSION (Enter).
        if (key.name === "return" || key.name === "enter") {
          this.commitBuffer();

          if (stdin.setRawMode) stdin.setRawMode(false);
          stdin.pause();
          stdin.removeListener("keypress", handleKey);

          stdout.write("\n\x1B[?25h");
          // Rewrite the line as a clean summary log.
          stdout.write(`\x1B[A\x1B[2K\r`);
          const unit = this.config.unit || "";
          stdout.write(
            `${c.cyan("? ")} ${c.bold(this.config.title)} ${c.green(this.value + unit)}\n`,
          );

          resolve(this.value);
          return;
        }

        // 3. MANUAL TYPING — digits, a leading minus, and one dot.
        if (/^[\d.-]$/.test(key.sequence)) {
          if (!this.isEditing) {
            this.isEditing = true;
            this.buffer = ""; // Reset the buffer on first keystroke.
          }

          // Reject a minus in the middle and multiple dots.
          if (key.sequence === "-" && this.buffer.length > 0) return;
          if (key.sequence === "." && this.buffer.includes(".")) return;

          this.buffer += key.sequence;
          render();
          return;
        }

        // 4. BACKSPACE — trim the buffer; leaving editing mode when empty.
        if (key.name === "backspace") {
          if (this.isEditing) {
            this.buffer = this.buffer.slice(0, -1);
            if (this.buffer.length === 0) {
              this.isEditing = false;
            }
            render();
          }
          return;
        }
      };

      stdin.on("keypress", handleKey);
    });
  }
}
