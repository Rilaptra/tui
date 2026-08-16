import { ANSI, c, type KeyPress, useInput, write } from "./core";

/**
 * Configuration options for the {@link Confirm} prompt.
 */
export interface ConfirmConfig {
  /** The question or statement to display next to the Yes/No toggle. */
  title: string;
  /** The initially highlighted answer. Defaults to `false` (No). */
  initialValue?: boolean;
}

/**
 * An interactive Yes/No confirmation prompt.
 *
 * Renders a compact two-button toggle (`Yes` / `No`) that can be switched
 * with the arrow keys, `Tab`, or by pressing `y` / `n` directly. Pressing
 * `Enter` confirms the currently highlighted answer.
 *
 * Pressing `Ctrl+C` exits the process immediately.
 *
 * @example
 * ```ts
 * import { Confirm } from "@rilaptra/tui";
 *
 * const shouldDelete = await new Confirm({
 *   title: "Delete node_modules?",
 *   initialValue: false,
 * }).run();
 *
 * console.log(shouldDelete ? "deleting..." : "aborted");
 * ```
 */
export class Confirm {
  private config: ConfirmConfig;
  private value: boolean;

  /**
   * Creates a new Confirm prompt.
   *
   * @param config - The prompt configuration (see {@link ConfirmConfig}).
   */
  constructor(config: ConfirmConfig) {
    this.config = config;
    this.value = config.initialValue ?? false;
  }

  /**
   * Starts the prompt and waits for the user to answer.
   *
   * @returns A promise that resolves to `true` when the user confirms with
   *          Yes, or `false` when the user selects No.
   */
  public async run(): Promise<boolean> {
    write(ANSI.HIDE_CURSOR);

    const render = () => {
      write(ANSI.CLEAR_LINE);
      const qMark = c.cyan("? ");
      const title = c.bold(this.config.title);

      const yesLabel = this.value ? c.bgGreen(" Yes ") : c.dim(" Yes ");
      const noLabel = !this.value ? c.bgRed(" No ") : c.dim(" No ");

      write(`${qMark}${title}  ${yesLabel}  ${noLabel}`);
    };

    render();

    return new Promise((resolve) => {
      const cleanup = useInput((key: KeyPress) => {
        if (key.ctrl && key.name === "c") {
          cleanup();
          write(`\n${ANSI.SHOW_CURSOR}`);
          process.exit(0);
        }

        switch (key.name) {
          case "left":
          case "right":
          case "tab":
            this.value = !this.value;
            render();
            break;
          case "y":
            this.value = true;
            render();
            break;
          case "n":
            this.value = false;
            render();
            break;
          case "return": {
            cleanup();
            write(ANSI.CLEAR_LINE);
            const finalRes = this.value ? c.green("Yes") : c.red("No");
            write(`${c.cyan("? ")} ${c.bold(this.config.title)} ${finalRes}\n`);
            write(ANSI.SHOW_CURSOR);
            resolve(this.value);
            break;
          }
        }
      });
    });
  }
}
