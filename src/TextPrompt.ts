import { emitKeypressEvents } from "node:readline";
import { c } from "./core";

/**
 * Configuration options for the {@link TextPrompt}.
 */
export interface TextPromptConfig {
  /** The question or title label to display. */
  title: string;
  /** Placeholder text shown when the input is empty. */
  placeholder?: string;
  /** Initial value to populate the input with. */
  initialValue?: string;
  /**
   * Validation function.
   *
   * Returns `true` if the value is valid, `false` (or an error message
   * string) if it is invalid. Returning a string displays it as the error
   * message. May be asynchronous.
   */
  validate?: (value: string) => string | boolean | Promise<string | boolean>;
  /** If `true`, masks the input characters with `*` (for passwords). */
  password?: boolean;
}

/**
 * An interactive single-line text input prompt.
 *
 * Supports validation (including async validation), password masking, full
 * cursor navigation (`Left`/`Right`/`Home`/`End`), deletion keys, and
 * placeholder text while the input is empty.
 *
 * Pressing `Ctrl+C` exits the process immediately.
 *
 * @example
 * ```ts
 * import { TextPrompt } from "@rilaptra/tui";
 *
 * const apiKey = await new TextPrompt({
 *   title: "API key:",
 *   placeholder: "sk-...",
 *   password: true,
 *   validate: (v) => v.startsWith("sk-") || "Keys start with 'sk-'",
 * }).run();
 * ```
 */
export class TextPrompt {
  private config: TextPromptConfig;
  private value = "";
  private cursorPos = 0;
  private errorMsg = "";

  /**
   * Creates a new TextPrompt.
   *
   * @param config - The prompt configuration (see {@link TextPromptConfig}).
   */
  constructor(config: TextPromptConfig) {
    this.config = config;
    this.value = config.initialValue || "";
    this.cursorPos = this.value.length;
  }

  /**
   * Starts the prompt and waits for the user to submit a value.
   *
   * @returns A promise that resolves to the submitted string. If a
   *          `validate` handler is configured, the promise only resolves
   *          once the value passes validation.
   */
  public async run(): Promise<string> {
    const { stdin, stdout } = process;

    if (stdin.setRawMode) stdin.setRawMode(true);
    stdin.resume();
    emitKeypressEvents(stdin);

    // We manage the cursor ourselves, but the terminal cursor must stay
    // visible at the correct position.
    let isSubmitting = false;

    const render = () => {
      // 1. Clear the input line and any error line below it.
      stdout.write("\x1B[2K\r");
      stdout.write("\x1B[B\x1B[2K\x1B[A");

      // 2. Render the prompt prefix and title.
      const qMark = c.cyan("? ");
      const title = c.bold(this.config.title);

      // 3. Render the value (masked for passwords) or the placeholder.
      let displayValue = this.value;
      if (this.config.password) {
        displayValue = "*".repeat(this.value.length);
      }

      let valueStr = c.green(displayValue);

      if (this.value.length === 0 && this.config.placeholder) {
        valueStr = c.dim(this.config.placeholder);
      }

      stdout.write(`${qMark}${title} › ${valueStr}`);

      // 4. Render the error message (if any) on the line below.
      if (this.errorMsg) {
        stdout.write(`\n${c.red(`✖ ${this.errorMsg}`)}`);
        stdout.write("\x1B[A"); // Move back up to the input line.
      }

      // 5. Position the terminal cursor over the input value.
      //    Prefix width: "? " (2) + title + " › " (3) + cursor position.
      const prefixLen = 2 + Bun.stringWidth(this.config.title) + 3;
      const visualCursor = prefixLen + this.cursorPos;
      stdout.write(`\x1B[${visualCursor + 1}G`);
    };

    render();

    return new Promise((resolve) => {
      const cleanup = () => {
        if (stdin.setRawMode) stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener("keypress", handleKey);
        // Erase a lingering error line, if present.
        stdout.write("\n\x1B[2K\x1B[A");
      };

      const handleKey = async (
        _: unknown,
        key: { name: string; ctrl: boolean; sequence: string },
      ) => {
        if (isSubmitting) return; // Prevent double submission.

        // Reset the error state as soon as the user types anything.
        if (this.errorMsg) {
          this.errorMsg = "";
          render();
        }

        if (key.ctrl && key.name === "c") {
          cleanup();
          stdout.write("\n");
          process.exit(0);
        }

        switch (key.name) {
          case "return":
          case "enter": {
            isSubmitting = true;
            // Run validation before resolving.
            if (this.config.validate) {
              const result = await this.config.validate(this.value);
              if (typeof result === "string") {
                this.errorMsg = result;
                isSubmitting = false;
                render();
                return;
              }
              if (result === false) {
                this.errorMsg = "Invalid input";
                isSubmitting = false;
                render();
                return;
              }
            }

            cleanup();
            stdout.write("\x1B[2K\r"); // Clear the line.

            // Mask passwords in the final summary log too.
            const finalShow = this.config.password
              ? "*".repeat(this.value.length)
              : this.value;

            stdout.write(
              `${c.cyan("? ")} ${c.bold(this.config.title)} ${c.green(finalShow)}\n`,
            );
            resolve(this.value);
            break;
          }

          case "backspace":
            if (this.cursorPos > 0) {
              // Remove the character before the cursor.
              this.value =
                this.value.slice(0, this.cursorPos - 1) +
                this.value.slice(this.cursorPos);
              this.cursorPos--;
              render();
            }
            break;

          case "delete":
            if (this.cursorPos < this.value.length) {
              // Remove the character after the cursor.
              this.value =
                this.value.slice(0, this.cursorPos) +
                this.value.slice(this.cursorPos + 1);
              render();
            }
            break;

          case "left":
            if (this.cursorPos > 0) {
              this.cursorPos--;
              render();
            }
            break;

          case "right":
            if (this.cursorPos < this.value.length) {
              this.cursorPos++;
              render();
            }
            break;

          case "home":
            this.cursorPos = 0;
            render();
            break;

          case "end":
            this.cursorPos = this.value.length;
            render();
            break;

          default:
            // Regular character input — insert at the cursor position.
            if (key.sequence && key.sequence.length === 1 && !key.ctrl) {
              this.value =
                this.value.slice(0, this.cursorPos) +
                key.sequence +
                this.value.slice(this.cursorPos);
              this.cursorPos++;
              render();
            }
            break;
        }
      };

      stdin.on("keypress", handleKey);
    });
  }
}
