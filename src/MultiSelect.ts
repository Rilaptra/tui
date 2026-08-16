import { emitKeypressEvents } from "node:readline";
import { c } from "./core";

/**
 * Represents a single option within a {@link MultiSelect} menu.
 *
 * @template ValueType The type of the value associated with the option.
 */
export interface MultiSelectOption<ValueType> {
  /** The display label for the option. */
  label: string;
  /** The underlying value associated with the option. */
  value: ValueType;
  /** Optional description text displayed alongside the option. */
  description?: string;
  /** If `true`, the option cannot be toggled by the user. */
  disabled?: boolean;
}

/**
 * Configuration options for the {@link MultiSelect} prompt.
 */
export interface MultiSelectConfig {
  /** The title or question displayed above the menu. */
  title?: string;
  /** The number of columns in the grid layout. Default is `1`. */
  columns?: number;
  /**
   * Whether to clear the menu output after submission.
   * Default is `true`.
   */
  clearOnSubmit?: boolean;
  /**
   * The maximum number of rows visible at once (pagination limit).
   * Default is `7`.
   */
  pageSize?: number;
  /**
   * The minimum number of items that must be selected before the user is
   * allowed to submit. Default is `0` (no minimum).
   */
  minSelect?: number;
}

/**
 * An interactive multi-select CLI prompt.
 *
 * Renders a checklist of options that can be toggled individually with
 * `Space`. Supports grid layouts, pagination with a scrollbar indicator,
 * pre-selected options, disabled options, and a configurable minimum
 * selection count enforced at submission time.
 *
 * ## Keyboard shortcuts
 *
 * | Key | Action |
 * | --- | --- |
 * | `Up` / `Down` | Move the focus one row |
 * | `Left` / `Right` | Move the focus one item |
 * | `PageUp` / `PageDown` | Move one viewport page |
 * | `Space` | Toggle the focused option |
 * | `Enter` | Submit the current selection |
 * | `Ctrl+C` | Exit the process |
 *
 * @template ValueType The type of the values returned. Defaults to `string`.
 *
 * @example
 * ```ts
 * import { MultiSelect } from "@rilaptra/tui";
 *
 * const toppings = await new MultiSelect<string>()
 *   .title("Pick your toppings")
 *   .minSelect(1)
 *   .add("Cheese", "cheese", { selected: true })
 *   .add("Mushrooms", "mushrooms")
 *   .add("Olives", "olives")
 *   .run();
 * ```
 */
export class MultiSelect<ValueType = string> {
  private options: MultiSelectOption<ValueType>[] = [];
  private config: MultiSelectConfig = {
    columns: 1,
    clearOnSubmit: true,
    pageSize: 7,
    minSelect: 0,
  };
  private selectedIndices = new Set<number>();
  private focusedIndex = 0;
  private scrollOffset = 0;

  /**
   * Creates a new MultiSelect prompt.
   *
   * @param config - Initial configuration (see {@link MultiSelectConfig}).
   */
  constructor(config?: MultiSelectConfig) {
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
   * @param count - Number of columns.
   * @returns `this`, for method chaining.
   */
  public columns(count: number): this {
    this.config.columns = count;
    return this;
  }

  /**
   * Sets the page size (maximum visible rows).
   *
   * @param count - Page size.
   * @returns `this`, for method chaining.
   */
  public pageSize(count: number): this {
    this.config.pageSize = count;
    return this;
  }

  /**
   * Sets the minimum number of items that must be selected before
   * submission is allowed.
   *
   * @param count - Minimum selection count.
   * @returns `this`, for method chaining.
   */
  public minSelect(count: number): this {
    this.config.minSelect = count;
    return this;
  }

  /**
   * Adds an option to the multi-select menu.
   *
   * @param label - The display label.
   * @param value - The value to include in the result when selected.
   * @param meta - Additional metadata for the option.
   * @param meta.desc - Description text shown next to the label.
   * @param meta.disabled - Whether the option is disabled (not toggleable).
   * @param meta.selected - Whether the option starts pre-selected.
   * @returns `this`, for method chaining.
   */
  public add(
    label: string,
    value: ValueType,
    meta?: { desc?: string; disabled?: boolean; selected?: boolean },
  ): this {
    const idx = this.options.length;
    this.options.push({
      label,
      value,
      description: meta?.desc,
      disabled: meta?.disabled,
    });
    if (meta?.selected) {
      this.selectedIndices.add(idx);
    }
    return this;
  }

  // --- RUNNER ---

  /**
   * Starts the interactive prompt and waits for the user to submit a
   * selection.
   *
   * @returns A promise that resolves to an array containing the values of
   *          every selected option (in menu order). Resolves to an empty
   *          array if nothing was selected and no `minSelect` is configured.
   * @throws {Error} If no options were added before calling `run()`.
   */
  public async run(): Promise<ValueType[]> {
    if (this.options.length === 0) {
      throw new Error("MultiSelect: No options provided!");
    }

    const { stdin, stdout } = process;
    const columns = this.config.columns || 1;
    const totalDataRows = Math.ceil(this.options.length / columns);
    const viewportHeight = this.config.pageSize || 7;

    if (stdin.setRawMode) stdin.setRawMode(true);
    stdin.resume();
    emitKeypressEvents(stdin);
    stdout.write("\x1B[?25l"); // Hide cursor.

    let isFirstRender = true;
    let errorMessage = "";

    const render = () => {
      // 1. Scroll logic — keep the focused row inside the viewport.
      const currentRow = Math.floor(this.focusedIndex / columns);
      if (currentRow < this.scrollOffset) {
        this.scrollOffset = currentRow;
      } else if (currentRow >= this.scrollOffset + viewportHeight) {
        this.scrollOffset = currentRow - viewportHeight + 1;
      }
      this.scrollOffset = Math.max(
        0,
        Math.min(this.scrollOffset, totalDataRows - viewportHeight),
      );
      if (totalDataRows <= viewportHeight) this.scrollOffset = 0;

      // 2. Clear the previous render.
      const totalRenderedLines = viewportHeight + 2;
      if (!isFirstRender) {
        stdout.write(`\x1B[${totalRenderedLines}A`);
      }

      // 3. Render the header with the live selection count.
      const count = this.selectedIndices.size;
      const titleStr = this.config.title
        ? `${c.cyan("? ")} ${c.bold(this.config.title)}`
        : c.cyan("? Select options:");

      const selectionInfo =
        count > 0
          ? c.green(` (${count} selected)`)
          : c.dim(" (0 selected)");

      stdout.write(`${titleStr}${selectionInfo}\x1B[K\n`);

      // 4. Compute the column width dynamically.
      const maxLabelLen = Math.max(
        ...this.options.map((o) => Bun.stringWidth(o.label)),
      );
      const colWidth = maxLabelLen + 7;

      // 5. Render the viewport rows.
      for (let i = 0; i < viewportHeight; i++) {
        const row = this.scrollOffset + i;
        let lineOutput = "";

        for (let col = 0; col < columns; col++) {
          const idx = row * columns + col;

          if (row < totalDataRows && idx < this.options.length) {
            const opt = this.options[idx];
            const isFocused = idx === this.focusedIndex;
            const isSelected = this.selectedIndices.has(idx);

            // Pointer: "❯ " (2 chars) when focused, otherwise 2 spaces.
            const pointer = isFocused ? c.cyan("❯ ") : "  ";

            // Checkbox icon: "○" / "●" / "🔒".
            let iconStr = isSelected ? "●" : "○";
            if (opt.disabled) iconStr = "🔒";

            let icon = isSelected ? c.green(iconStr) : c.dim(iconStr);
            if (opt.disabled) icon = c.dim(iconStr);

            // Label styling depends on the option state.
            let styledLabel = opt.label;
            if (opt.disabled) styledLabel = c.gray(opt.label);
            else if (isFocused) styledLabel = c.cyanBold(opt.label);
            else if (isSelected) styledLabel = c.green(opt.label);
            else styledLabel = c.white(opt.label);

            const visualContent = `${pointer}${icon} ${styledLabel}`;

            // Padding: pointer (2) + icon + space (1) + label width.
            const currentLen =
              2 + Bun.stringWidth(iconStr) + 1 + Bun.stringWidth(opt.label);
            const paddingNeeded = Math.max(1, colWidth - currentLen);
            const padding = " ".repeat(paddingNeeded);

            lineOutput += visualContent + padding;

            // Description (single-column mode only — grids get messy).
            if (columns === 1 && opt.description && !opt.disabled) {
              lineOutput = `${lineOutput.trimEnd()} ${c.dim(`- ${opt.description}`)}`;
            }
          } else {
            // Empty grid slot — pad with spaces the width of a column so
            // the scrollbar on the right edge never shifts left.
            lineOutput += " ".repeat(colWidth);
          }
        }

        // Scrollbar indicator on the right edge.
        let scrollBar = " ";
        if (totalDataRows > viewportHeight) {
          if (row === this.scrollOffset && this.scrollOffset > 0)
            scrollBar = "▲";
          else if (
            row === this.scrollOffset + viewportHeight - 1 &&
            this.scrollOffset + viewportHeight < totalDataRows
          )
            scrollBar = "▼";
          else scrollBar = "│";
        }

        stdout.write(`${lineOutput}${c.dim(scrollBar)}\x1B[K\n`);
      }

      // 6. Footer: validation error or the shortcut hint.
      if (errorMessage) {
        stdout.write(`${c.red(` ⚠ ${errorMessage}`)}\x1B[K\n`);
      } else {
        stdout.write(
          c.dim(" (Press <space> to select, <enter> to complete)") +
            "\x1B[K\n",
        );
      }

      isFirstRender = false;
    };

    render();

    return new Promise((resolve) => {
      const handleKey = (_: unknown, key: { name: string; ctrl: boolean }) => {
        // Any key dismisses a validation error first.
        if (errorMessage) {
          errorMessage = "";
          render();
          return;
        }

        if (key.ctrl && key.name === "c") {
          stdout.write("\x1B[?25h");
          stdout.write("\n");
          process.exit(0);
        }

        switch (key.name) {
          case "up":
            this.moveFocus(-columns);
            render();
            break;
          case "down":
            this.moveFocus(columns);
            render();
            break;
          case "left":
            this.moveFocus(-1);
            render();
            break;
          case "right":
            this.moveFocus(1);
            render();
            break;
          case "pageup":
            this.moveFocus(-(columns * viewportHeight));
            render();
            break;
          case "pagedown":
            this.moveFocus(columns * viewportHeight);
            render();
            break;
          case "space": {
            const opt = this.options[this.focusedIndex];
            if (!opt.disabled) {
              if (this.selectedIndices.has(this.focusedIndex)) {
                this.selectedIndices.delete(this.focusedIndex);
              } else {
                this.selectedIndices.add(this.focusedIndex);
              }
              render();
            }
            break;
          }
          case "return":
          case "enter": {
            // Enforce the minimum selection count.
            if (
              this.config.minSelect &&
              this.selectedIndices.size < this.config.minSelect
            ) {
              errorMessage = `You must select at least ${this.config.minSelect} items.`;
              render();
              return;
            }

            // Cleanup.
            stdout.write("\x1B[?25h");
            if (stdin.setRawMode) stdin.setRawMode(false);
            stdin.pause();
            stdin.removeListener("keypress", handleKey);

            if (this.config.clearOnSubmit) {
              const totalRenderedLines = viewportHeight + 2;
              stdout.write(`\x1B[${totalRenderedLines}A`);
              stdout.write("\x1B[0J");
            }

            const results = this.options
              .filter((_, idx) => this.selectedIndices.has(idx))
              .map((o) => o.value);

            const title = this.config.title || "Selected";
            const preview =
              results.length > 0 ? c.green(results.join(", ")) : c.dim("None");

            stdout.write(
              `${c.cyan("? ")} ${c.bold(title)} ${preview}\n`,
            );

            resolve(results);
            break;
          }
        }
      };

      stdin.on("keypress", handleKey);
    });
  }

  /**
   * Moves the focus by `step` positions, wrapping around at both ends and
   * skipping disabled options.
   *
   * @param step - Number of positions to move (negative moves up).
   */
  private moveFocus(step: number) {
    const len = this.options.length;
    let newIndex = this.focusedIndex;
    let attempts = 0;

    do {
      newIndex = newIndex + step;
      if (newIndex < 0) newIndex = len - 1;
      else if (newIndex >= len) newIndex = 0;
      attempts++;
    } while (this.options[newIndex].disabled && attempts < len);

    if (attempts < len) {
      this.focusedIndex = newIndex;
    }
  }
}
