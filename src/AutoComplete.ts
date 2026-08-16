import { emitKeypressEvents } from "node:readline";
import { c } from "./core";

/**
 * A suggestion provider for the {@link AutoComplete} prompt.
 *
 * Receives the token currently being edited plus the full input line, and
 * returns the list of suggestions to display. May be asynchronous (e.g. to
 * query a database or filesystem).
 *
 * @param token - The active token (the word under the cursor).
 * @param fullInput - The entire input line.
 * @returns The suggestions for the active token.
 */
export type AutoCompleteSuggester = (
  token: string,
  fullInput: string,
) => Promise<string[]> | string[];

/**
 * Configuration options for the {@link AutoComplete} prompt.
 */
export interface AutoCompleteConfig {
  /** The title displayed before the input line. */
  title: string;
  /** The suggestion provider invoked whenever the input changes. */
  suggest: AutoCompleteSuggester;
  /**
   * The token separator, either a literal string or a regular expression.
   * Defaults to a single space.
   */
  separator?: string | RegExp;
  /** The maximum number of suggestions rendered at once. Default is `10`. */
  limit?: number;
  /** Initial value to populate the input with. */
  initialValue?: string;
  /**
   * Controls what `Enter` does:
   *
   * - `false` (default) — confirms the text exactly as typed
   *   (command-line style).
   * - `true` — picks the currently highlighted suggestion
   *   (search-select style).
   *
   * Use `true` for configuration editors and `false` for command inputs.
   */
  selectMode?: boolean;
}

/**
 * An interactive text input with live, token-aware autocompletion.
 *
 * The input is split into tokens using the configured {@link separator},
 * and the token under the cursor is underlined and passed to the
 * {@link AutoCompleteSuggester} on every keystroke. Suggestions are
 * rendered below the input with scroll support, match highlighting, and a
 * scroll-position indicator when the list is longer than the limit.
 *
 * ## Keyboard shortcuts
 *
 * | Key | Action |
 * | --- | --- |
 * | `Tab` | Accept the highlighted suggestion into the active token |
 * | `Up` / `Down` | Move the suggestion highlight (wraps around) |
 * | `Left` / `Right` | Move the cursor within the input |
 * | `Backspace` | Delete the character before the cursor |
 * | `Enter` | Confirm the input (behavior depends on `selectMode`) |
 * | `Ctrl+C` | Exit the process |
 *
 * @example
 * ```ts
 * import { AutoComplete } from "@rilaptra/tui";
 *
 * const framework = await new AutoComplete({
 *   title: "Framework:",
 *   selectMode: true,
 *   suggest: (token) =>
 *     ["astro", "next", "nuxt", "sveltekit"].filter((f) =>
 *       f.startsWith(token.toLowerCase()),
 *     ),
 * }).run();
 * ```
 */
export class AutoComplete {
  private config: AutoCompleteConfig;
  private input = "";
  private cursorPos = 0;

  private suggestions: string[] = [];
  private selectedIndex = 0;
  private scrollOffset = 0;
  private lastRenderHeight = 0;

  private activeToken = "";
  private tokenStart = 0;
  private tokenEnd = 0;

  /** Tracks whether the user has typed anything manually. */
  protected hasTyped = false;

  /**
   * Creates a new AutoComplete prompt.
   *
   * @param config - The prompt configuration (see {@link AutoCompleteConfig}).
   */
  constructor(config: AutoCompleteConfig) {
    this.config = {
      limit: 10,
      separator: " ",
      selectMode: false,
      ...config,
    };

    // Guard against an explicit `undefined` overriding the default separator.
    if (this.config.separator === undefined) {
      this.config.separator = " ";
    }

    this.input = config.initialValue || "";
    this.cursorPos = this.input.length;
  }

  /**
   * Recomputes the active token boundaries and fetches suggestions for it.
   */
  private async refreshSuggestions() {
    const sep = this.config.separator!;
    let start = 0;
    let end = this.input.length;

    for (let i = this.cursorPos - 1; i >= 0; i--) {
      if (this.input[i].match(sep)) {
        start = i + 1;
        break;
      }
    }
    for (let i = this.cursorPos; i < this.input.length; i++) {
      if (this.input[i].match(sep)) {
        end = i;
        break;
      }
    }

    this.tokenStart = start;
    this.tokenEnd = end;
    this.activeToken = this.input.slice(start, end);

    try {
      const rawSuggestions = await this.config.suggest(
        this.activeToken,
        this.input,
      );
      this.suggestions = rawSuggestions;

      if (this.selectedIndex >= this.suggestions.length) {
        this.selectedIndex = 0;
        this.scrollOffset = 0;
      }
    } catch {
      this.suggestions = [];
    }
  }

  /**
   * Starts the prompt and waits for the user to confirm a value.
   *
   * @returns A promise that resolves to the confirmed value — the
   *          highlighted suggestion when `selectMode` is enabled and
   *          suggestions exist, otherwise the raw input text.
   */
  public async run(): Promise<string> {
    const { stdin, stdout } = process;

    if (stdin.setRawMode) stdin.setRawMode(true);
    stdin.resume();
    emitKeypressEvents(stdin);

    await this.refreshSuggestions();

    stdout.write("\x1B[?25l");

    const render = () => {
      // 1. Clear the previous suggestion list.
      if (this.lastRenderHeight > 0) {
        stdout.write(`\x1B[${this.lastRenderHeight}B`);
        stdout.write(`\x1B[${this.lastRenderHeight}A`);
        stdout.write("\x1B[J");
      }

      // 2. Render the input line with the active token underlined.
      stdout.write("\x1B[2K\r");
      const qMark = c.cyan("? ");
      const title = c.bold(this.config.title);
      const pointer = c.dim("›");

      const before = this.input.slice(0, this.tokenStart);
      const token = this.input.slice(this.tokenStart, this.tokenEnd);
      const after = this.input.slice(this.tokenEnd);

      const coloredInput = `${before}${c.underline(token)}${after}`;

      // Mode hint shown in select mode.
      const modeHint = this.config.selectMode
        ? c.dim(" [↑↓ navigate, Enter select]")
        : "";

      stdout.write(`${qMark}${title} ${pointer} ${coloredInput}${modeHint}`);

      // 3. Render the suggestion list.
      const limit = this.config.limit || 5;
      const total = this.suggestions.length;
      let linesToPrint: string[] = [];

      if (total > 0) {
        const visible = this.suggestions.slice(
          this.scrollOffset,
          this.scrollOffset + limit,
        );

        linesToPrint = visible.map((sug, idx) => {
          const realIndex = this.scrollOffset + idx;
          const isSelected = realIndex === this.selectedIndex;

          const matchLen = this.activeToken.length;
          let displaySug = sug;

          if (
            sug.toLowerCase().startsWith(this.activeToken.toLowerCase()) &&
            matchLen > 0
          ) {
            // Highlight the matched prefix.
            displaySug =
              c.cyan(sug.slice(0, matchLen)) + c.dim(sug.slice(matchLen));
          } else {
            displaySug = c.dim(sug);
          }

          if (isSelected) {
            return `${c.cyan("❯")} ${c.boldWhite(sug)}`;
          }
          return `  ${displaySug}`;
        });

        if (total > limit) {
          const progress = Math.round(
            (this.scrollOffset / (total - limit)) * 100,
          );
          linesToPrint.push(
            c.dim(
              `  [${progress}%] (${this.scrollOffset + 1}-${Math.min(this.scrollOffset + limit, total)}/${total})`,
            ),
          );
        }
      } else {
        // "No match" feedback while the user has typed a token.
        if (this.activeToken.length > 0) {
          linesToPrint.push(
            c.dim(`  (no match for "${this.activeToken}")`),
          );
        }
      }

      // 4. Print the suggestions below the input line.
      if (linesToPrint.length > 0) {
        stdout.write("\n");
        stdout.write(linesToPrint.join("\n"));
        this.lastRenderHeight = linesToPrint.length;
        stdout.write(`\x1B[${this.lastRenderHeight}A`);
      } else {
        this.lastRenderHeight = 0;
      }

      // 5. Position the terminal cursor over the input value.
      const prefixLen =
        2 + this.config.title.length + 3 + (this.config.selectMode ? 30 : 0); // Adjust for the mode hint.
      const visualCursor = prefixLen + this.cursorPos;
      stdout.write(`\x1B[${Math.min(visualCursor + 1, 200)}G`);
    };

    render();

    return new Promise((resolve) => {
      const handleKey = async (
        _: unknown,
        key: { name: string; ctrl: boolean; sequence: string },
      ) => {
        if (key.ctrl && key.name === "c") {
          stdout.write("\n\x1B[J\x1B[?25h");
          process.exit(0);
        }

        switch (key.name) {
          case "return":
          case "enter": {
            stdout.write("\x1B[J");
            stdout.write("\x1B[2K\r");

            let finalValue: string;

            if (this.config.selectMode) {
              // SELECT MODE: Enter picks the highlighted suggestion, falling
              // back to the raw text when no suggestions are available.
              if (this.suggestions.length > 0) {
                finalValue = this.suggestions[this.selectedIndex];
              } else {
                finalValue = this.input.trim();
              }
            } else {
              // NORMAL MODE: Enter confirms the text exactly as typed.
              finalValue = this.input;
            }

            stdout.write(
              `${c.cyan("? ")} ${c.bold(this.config.title)} ${c.green(finalValue)}\n`,
            );

            cleanup();
            resolve(finalValue);
            break;
          }

          case "tab":
            if (this.suggestions.length > 0) {
              const selected = this.suggestions[this.selectedIndex];

              const before = this.input.slice(0, this.tokenStart);
              const after = this.input.slice(this.tokenEnd);

              let insertion = selected;
              if (!insertion.endsWith("/") && !insertion.endsWith(" ")) {
                insertion += " ";
              }

              this.input = before + insertion + after;
              this.cursorPos = (before + insertion).length;

              await this.refreshSuggestions();
              render();
            }
            break;

          case "up":
            if (this.suggestions.length > 0) {
              this.selectedIndex--;
              if (this.selectedIndex < 0) {
                this.selectedIndex = this.suggestions.length - 1;
                this.scrollOffset = Math.max(
                  0,
                  this.suggestions.length - (this.config.limit || 5),
                );
              } else if (this.selectedIndex < this.scrollOffset) {
                this.scrollOffset = this.selectedIndex;
              }
              render();
            }
            break;

          case "down":
            if (this.suggestions.length > 0) {
              this.selectedIndex++;
              const limit = this.config.limit || 5;
              if (this.selectedIndex >= this.suggestions.length) {
                this.selectedIndex = 0;
                this.scrollOffset = 0;
              } else if (this.selectedIndex >= this.scrollOffset + limit) {
                this.scrollOffset = this.selectedIndex - limit + 1;
              }
              render();
            }
            break;

          case "left":
            if (this.cursorPos > 0) {
              this.cursorPos--;
              await this.refreshSuggestions();
              render();
            }
            break;
          case "right":
            if (this.cursorPos < this.input.length) {
              this.cursorPos++;
              await this.refreshSuggestions();
              render();
            }
            break;
          case "backspace":
            if (this.cursorPos > 0) {
              this.input =
                this.input.slice(0, this.cursorPos - 1) +
                this.input.slice(this.cursorPos);
              this.cursorPos--;
              this.hasTyped = true;
              await this.refreshSuggestions();
              render();
            }
            break;

          default:
            if (key.sequence && key.sequence.length === 1 && !key.ctrl) {
              this.input =
                this.input.slice(0, this.cursorPos) +
                key.sequence +
                this.input.slice(this.cursorPos);
              this.cursorPos++;
              this.hasTyped = true;
              await this.refreshSuggestions();
              render();
            }
            break;
        }
      };

      const cleanup = () => {
        if (stdin.setRawMode) stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener("keypress", handleKey);
        stdout.write("\x1B[?25h");
      };

      stdin.on("keypress", handleKey);
    });
  }
}
