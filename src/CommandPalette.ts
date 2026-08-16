import { emitKeypressEvents } from "node:readline";
import { c } from "./core";

/**
 * Represents a single command entry in a {@link CommandPalette}.
 */
export interface PaletteItem {
  /** The display label of the command. */
  label: string;
  /** The value resolved when the command is picked. */
  value: string;
  /** Optional description shown next to the label. */
  description?: string;
  /** Optional icon rendered before the label. Defaults to `"📄"`. */
  icon?: string;
}

/**
 * A full-screen, fuzzy-filterable command palette (VS Code / Discord style).
 *
 * Renders every {@link PaletteItem} on a cleared screen with a live search
 * query at the top. Typing filters items by substring match against the
 * label or description; the highlighted item is activated with `Enter`.
 *
 * ## Keyboard shortcuts
 *
 * | Key | Action |
 * | --- | --- |
 * | Printable keys | Append to the search query |
 * | `Backspace` | Remove the last character of the query |
 * | `Up` / `Down` | Move the highlight (clamped, no wrap) |
 * | `Enter` | Activate the highlighted item |
 * | `Escape` | Cancel and resolve to `null` |
 * | `Ctrl+C` | Exit the process |
 *
 * @example
 * ```ts
 * import { CommandPalette } from "@rilaptra/tui";
 *
 * const action = await new CommandPalette("Commands", [
 *   { label: "Install dependencies", value: "install", icon: "📦" },
 *   { label: "Run tests", value: "test", icon: "🧪" },
 *   { label: "Deploy to production", value: "deploy", icon: "🚀" },
 * ]).run();
 *
 * if (action) console.log(`running: ${action}`);
 * ```
 */
export class CommandPalette {
  private items: PaletteItem[];
  private filtered: PaletteItem[];
  private query = "";
  private selectedIndex = 0;
  private title: string;

  /**
   * Creates a new CommandPalette.
   *
   * @param title - The heading displayed above the search query.
   * @param items - The commands to list.
   */
  constructor(title: string, items: PaletteItem[]) {
    this.title = title;
    this.items = items;
    this.filtered = items;
  }

  /**
   * Starts the palette and waits for the user to activate a command.
   *
   * @returns A promise that resolves to the `value` of the activated
   *          {@link PaletteItem}, or `null` when cancelled with `Escape`.
   */
  public async run(): Promise<string | null> {
    const { stdin, stdout } = process;
    if (stdin.setRawMode) stdin.setRawMode(true);
    stdin.resume();
    emitKeypressEvents(stdin);
    stdout.write("\x1B[?25l"); // Hide cursor.

    const render = () => {
      stdout.write("\x1B[2J\x1B[H"); // Clear screen, move cursor home.
      stdout.write(
        `${c.cyan("?")} ${c.bold(this.title)} ${c.dim("(type to filter, esc to cancel)")}\n`,
      );
      stdout.write(`${c.cyan(">")} ${this.query}\n\n`);

      const limit = Math.min(10, this.filtered.length);
      for (let i = 0; i < limit; i++) {
        const item = this.filtered[i];
        const isSelected = i === this.selectedIndex;
        const icon = item.icon || "📄";
        const label = isSelected
          ? c.cyanBold(item.label)
          : c.white(item.label);
        const desc = item.description ? c.dim(` - ${item.description}`) : "";
        const pointer = isSelected ? c.cyan("❯ ") : "  ";

        stdout.write(`${pointer}${icon} ${label}${desc}\n`);
      }

      if (this.filtered.length === 0) {
        stdout.write(c.dim("  No matching commands found.\n"));
      }
    };

    const filterItems = () => {
      if (!this.query) {
        this.filtered = this.items;
      } else {
        const q = this.query.toLowerCase();
        // Fuzzy-ish match: substring inclusion.
        this.filtered = this.items.filter(
          (i) =>
            i.label.toLowerCase().includes(q) ||
            i.description?.toLowerCase().includes(q),
        );
      }
      this.selectedIndex = 0;
    };

    render();

    return new Promise((resolve) => {
      const cleanup = () => {
        stdout.write("\x1B[?25h");
        if (stdin.setRawMode) stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener("keypress", handleKey);
        stdout.write("\x1B[2J\x1B[H"); // Clear screen on exit.
      };

      const handleKey = (
        _: unknown,
        key: { name: string; ctrl: boolean; sequence: string; meta: boolean },
      ) => {
        if (key.ctrl && key.name === "c") {
          cleanup();
          process.exit(0);
        }

        if (key.name === "escape") {
          cleanup();
          resolve(null);
          return;
        }

        if (key.name === "return" || key.name === "enter") {
          if (this.filtered.length > 0) {
            cleanup();
            resolve(this.filtered[this.selectedIndex].value);
          }
          return;
        }

        if (key.name === "up") {
          this.selectedIndex = Math.max(0, this.selectedIndex - 1);
          render();
          return;
        }

        if (key.name === "down") {
          this.selectedIndex = Math.min(
            this.filtered.length - 1,
            this.selectedIndex + 1,
          );
          render();
          return;
        }

        if (key.name === "backspace") {
          this.query = this.query.slice(0, -1);
          filterItems();
          render();
          return;
        }

        if (
          key.sequence &&
          key.sequence.length === 1 &&
          !key.ctrl &&
          !key.meta
        ) {
          this.query += key.sequence;
          filterItems();
          render();
          return;
        }
      };

      stdin.on("keypress", handleKey);
    });
  }
}
