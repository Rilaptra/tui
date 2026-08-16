import { emitKeypressEvents } from "node:readline";
import { c } from "./core";

/**
 * A function that resolves the color/style of an option's label.
 *
 * @param text - The label text to colorize.
 * @returns The colorized string (with ANSI escape codes).
 */
export type ColorResolver = (text: string) => string;

/**
 * Represents a single option within a {@link Select} menu.
 *
 * @template ValueType The type of the value associated with the option.
 */
export interface SelectOption<ValueType> {
  /** The display label for the option. */
  label: string;
  /** The underlying value associated with the option. */
  value: ValueType;
  /**
   * Optional description text displayed alongside the option
   * (single-column mode only).
   */
  description?: string;
  /** Optional custom icon replacing the default selection circle. */
  icon?: string;
  /** Optional custom color resolver for this specific option. */
  color?: ColorResolver;
  /** If `true`, the option cannot be selected and is skipped during navigation. */
  disabled?: boolean;
}

/**
 * Configuration options for the {@link Select} prompt.
 */
export interface SelectConfig {
  /** The title or question displayed above the menu. */
  title?: string;
  /** The number of columns in the grid layout. Default is `1`. */
  columns?: number;
  /**
   * Whether to clear the menu output after a selection is made.
   * Default is `true`.
   */
  clearOnSubmit?: boolean;
  /**
   * The maximum number of rows visible at once (pagination limit).
   * Default is `7`.
   */
  pageSize?: number;
}

/**
 * A highly flexible, interactive single-select CLI prompt.
 *
 * Renders a menu of options with support for grid layouts (multiple
 * columns), pagination with auto-scrolling viewports, per-option icons,
 * descriptions, custom color resolvers, disabled options, and visual
 * separators.
 *
 * ## Keyboard shortcuts
 *
 * | Key | Action |
 * | --- | --- |
 * | `Up` / `Down` | Move one row (skips `columns` items) |
 * | `Left` / `Right` | Move one item |
 * | `PageUp` / `PageDown` | Move one viewport page |
 * | `Enter` | Confirm the highlighted option |
 * | `Ctrl+C` | Exit the process |
 *
 * @template ValueType The type of the value returned by the prompt. Defaults to `string`.
 *
 * @example
 * ```ts
 * import { Select } from "@rilaptra/tui";
 *
 * const color = await new Select<string>()
 *   .title("Choose a color")
 *   .add("Red", "#ff0000", { desc: "Bright and bold" })
 *   .add("Blue", "#0000ff", { desc: "Calm and deep" })
 *   .add("Green", "#00ff00", { desc: "Fresh and natural" })
 *   .run();
 * ```
 */
export class Select<ValueType = string> {
  private options: SelectOption<ValueType>[] = [];
  private config: SelectConfig = {
    columns: 1,
    clearOnSubmit: true,
    pageSize: 7, // Compact default that also fits small terminals.
  };
  private selectedIndex = 0;
  private scrollOffset = 0; // Tracks the topmost visible row.

  /**
   * Creates a new Select prompt.
   *
   * @param config - Initial configuration (see {@link SelectConfig}).
   */
  constructor(config?: SelectConfig) {
    if (config) this.config = { ...this.config, ...config };
  }

  // --- BUILDER METHODS ---

  /**
   * Sets the title/question of the prompt.
   *
   * @param text - The title text.
   * @returns `this`, for method chaining.
   */
  public title(text: string): this {
    this.config.title = text;
    return this;
  }

  /**
   * Sets the number of columns for the grid layout.
   *
   * @param count - Number of columns (e.g. `2`, `3`).
   * @returns `this`, for method chaining.
   */
  public columns(count: number): this {
    this.config.columns = count;
    return this;
  }

  /**
   * Sets the page size (pagination limit) of the menu.
   *
   * @param count - Maximum number of rows visible at once.
   * @returns `this`, for method chaining.
   */
  public pageSize(count: number): this {
    this.config.pageSize = count;
    return this;
  }

  /**
   * Adds an option to the select menu.
   *
   * @param label - The display label.
   * @param value - The value to return if this option is selected.
   * @param meta - Additional metadata for the option.
   * @param meta.desc - Description text shown next to the label.
   * @param meta.icon - Custom icon replacing the default circle marker.
   * @param meta.color - Custom color resolver for the label.
   * @param meta.disabled - Whether the option is disabled (not selectable).
   * @returns `this`, for method chaining.
   */
  public add(
    label: string,
    value: ValueType,
    meta?: {
      desc?: string;
      icon?: string;
      color?: ColorResolver;
      disabled?: boolean;
    },
  ): this {
    this.options.push({
      label,
      value,
      description: meta?.desc,
      icon: meta?.icon,
      color: meta?.color,
      disabled: meta?.disabled,
    });
    return this;
  }

  /**
   * Adds a visual separator (a non-selectable, dimmed line) to the menu.
   *
   * @param label - The visual separator string. Defaults to a horizontal rule.
   * @returns `this`, for method chaining.
   */
  public separator(label = "──────────────"): this {
    this.options.push({
      label,
      value: null as unknown as ValueType,
      disabled: true,
      color: c.dim,
    });
    return this;
  }

  // --- RUNNER ENGINE ---

  /**
   * Starts the interactive prompt and waits for the user to choose an option.
   *
   * @returns A promise that resolves to the `value` of the selected option.
   * @throws {Error} If no options were added before calling `run()`.
   */
  public async run(): Promise<ValueType> {
    if (this.options.length === 0) {
      throw new Error("Select: No options provided!");
    }

    this.ensureValidSelection();

    const { stdin, stdout } = process;
    const columns = this.config.columns || 1;
    // The number of actual data rows.
    const totalDataRows = Math.ceil(this.options.length / columns);
    // The viewport height (pagination).
    const viewportHeight = this.config.pageSize || 7;

    if (stdin.setRawMode) stdin.setRawMode(true);
    stdin.resume();
    emitKeypressEvents(stdin);
    stdout.write("\x1B[?25l"); // Hide cursor.

    let isFirstRender = true;

    const render = () => {
      // 1. Compute the row index of the currently selected item.
      const currentRow = Math.floor(this.selectedIndex / columns);

      // 2. Auto-scroll: shift the viewport window to keep the cursor visible.
      if (currentRow < this.scrollOffset) {
        this.scrollOffset = currentRow;
      } else if (currentRow >= this.scrollOffset + viewportHeight) {
        this.scrollOffset = currentRow - viewportHeight + 1;
      }

      // Keep the offset valid (e.g. after wrap-around navigation).
      this.scrollOffset = Math.max(
        0,
        Math.min(this.scrollOffset, totalDataRows - viewportHeight),
      );

      // When everything fits on screen, always start at the top.
      if (totalDataRows <= viewportHeight) this.scrollOffset = 0;

      // 3. Clear the previous render:
      //    viewport rows + 1 title row + 1 footer row.
      const heightToClear = viewportHeight + 2;
      if (!isFirstRender) {
        stdout.write(`\x1B[${heightToClear}A`); // Move up.
      }

      // 4. Render the title.
      const titleStr = this.config.title
        ? `${c.cyan("? ")} ${c.bold(this.config.title)}`
        : c.cyan("? Select an option:");

      // Pagination info (visible-range/total).
      const progressStr =
        totalDataRows > viewportHeight
          ? c.dim(
              ` (${this.scrollOffset + 1}-${Math.min(
                this.scrollOffset + viewportHeight,
                totalDataRows,
              )}/${totalDataRows})`,
            )
          : "";

      stdout.write(`${titleStr}${progressStr}\x1B[K\n`);

      const maxLabelLen = Math.max(
        ...this.options.map((o) => Bun.stringWidth(o.label)),
      );
      const colWidth = maxLabelLen + 6;

      // 5. Render the viewport. Always exactly `viewportHeight` rows so the
      //    output height stays stable between renders (no flicker/glitches).
      for (let i = 0; i < viewportHeight; i++) {
        const row = this.scrollOffset + i;
        let lineOutput = "";

        if (row < totalDataRows) {
          for (let col = 0; col < columns; col++) {
            const idx = row * columns + col;

            if (idx < this.options.length) {
              const opt = this.options[idx];
              const isSelected = idx === this.selectedIndex;

              const fallbackIcon = opt.disabled
                ? opt.label.includes("─")
                  ? ""
                  : "🔒"
                : isSelected
                  ? "●"
                  : "○";
              const finalIcon = opt.icon || fallbackIcon;

              const colorFn = opt.disabled
                ? c.gray
                : opt.color || (isSelected ? c.cyanBold : c.white);

              const pointer = isSelected ? c.cyan("❯") : " ";
              const styledLabel = colorFn(opt.label);

              let content = `${pointer} ${finalIcon} ${styledLabel}`;

              if (columns === 1 && opt.description && !opt.disabled) {
                content += c.dim(` - ${opt.description}`);
              }

              if (columns > 1) {
                // Pad to the column width (measured without ANSI codes).
                const rawLen = 2 + 2 + Bun.stringWidth(opt.label);
                const padding = " ".repeat(Math.max(1, colWidth - rawLen));
                content += padding;
              }

              lineOutput += content;
            }
          }
        } else {
          // Empty row (data exhausted but viewport has spare rows) — keep
          // printing blank lines so the cursor position stays consistent.
          lineOutput = c.dim(" ");
        }

        stdout.write(` ${lineOutput}\x1B[K\n`);
      }

      // 6. Bottom rule for visual breathing room.
      stdout.write(`${c.dim("─".repeat(10))}\x1B[K\n`);

      isFirstRender = false;
    };

    render();

    return new Promise((resolve) => {
      const cleanup = () => {
        stdout.write("\x1B[?25h");
        if (stdin.setRawMode) stdin.setRawMode(false);
        stdin.pause();
        stdin.removeListener("keypress", handleKey);
      };

      const handleKey = (_: unknown, key: { name: string; ctrl: boolean }) => {
        if (key.ctrl && key.name === "c") {
          cleanup();
          stdout.write("\n");
          process.exit(0);
        }

        const prevIndex = this.selectedIndex;

        switch (key.name) {
          case "up":
            this.moveSelection(-columns);
            break;
          case "down":
            this.moveSelection(columns);
            break;
          case "left":
            this.moveSelection(-1);
            break;
          case "right":
            this.moveSelection(1);
            break;
          case "pageup":
            this.moveSelection(-(columns * viewportHeight));
            break;
          case "pagedown":
            this.moveSelection(columns * viewportHeight);
            break;
          case "return":
          case "enter": {
            const selected = this.options[this.selectedIndex];
            if (selected.disabled) return;

            cleanup();

            // Clear the rendered area.
            if (this.config.clearOnSubmit) {
              const heightToClear = viewportHeight + 2;
              stdout.write(`\x1B[${heightToClear}A`);
              stdout.write("\x1B[0J");
            }

            const icon = selected.icon || "✔";
            const finalLog = `${c.cyan("? ")} ${c.bold(
              this.config.title || "Select",
            )} ${c.green(`${icon} ${selected.label}`)}\n`;
            stdout.write(finalLog);

            resolve(selected.value);
            return;
          }
        }

        if (prevIndex !== this.selectedIndex) render();
      };

      stdin.on("keypress", handleKey);
    });
  }

  /**
   * Moves the selection by `step` positions, wrapping around at both ends
   * and skipping disabled options.
   *
   * @param step - Number of positions to move (negative moves up).
   */
  private moveSelection(step: number) {
    const len = this.options.length;
    let newIndex = this.selectedIndex;
    let attempts = 0;

    do {
      newIndex = newIndex + step;

      // Wrap around at both ends.
      if (newIndex < 0) {
        newIndex = len - 1;
      } else if (newIndex >= len) {
        newIndex = 0;
      }

      attempts++;
    } while (this.options[newIndex].disabled && attempts < len);

    if (attempts < len) {
      this.selectedIndex = newIndex;
    }
  }

  /**
   * Ensures the initial selection does not point at a disabled option.
   */
  private ensureValidSelection() {
    if (this.options[this.selectedIndex].disabled) {
      this.moveSelection(1);
    }
  }
}
