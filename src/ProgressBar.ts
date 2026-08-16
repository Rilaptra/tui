import { ANSI, write } from "./core";

/** An RGB triplet used for gradient interpolation. */
type RGB = { r: number; g: number; b: number };

/**
 * Configuration options for the {@link ProgressBar}.
 */
export interface ProgressBarConfig {
  /** The total value representing 100%. */
  total: number;
  /** The width of the bar in characters. Default is `30`. */
  width?: number;
  /** The label shown in front of the bar. Default is `"Processing"`. */
  title?: string;
  /**
   * The visual style of the bar:
   * `"solid"` (`───`), `"blocks"` (`▓░`), or `"dots"` (`●○`).
   * Default is `"solid"`.
   */
  style?: "solid" | "blocks" | "dots";
  /**
   * The color of the filled portion. Accepts any CSS color string (e.g.
   * `"cyan"`, `"#ff520d"`) or the special value `"gradient"` to fill the
   * bar with a gradient between `gradientStart` and `gradientEnd`.
   * Default is `"cyan"`.
   */
  barColor?: string | "gradient";
  /** The color of the unfilled portion. Default is `"#3a3a3a"`. */
  fillColor?: string;
  /** The color of the title, count, and percentage text. */
  textColor?: string;
  /** Whether to show the `current/total` counter. Default is `true`. */
  showCount?: boolean;
  /** Whether to show the percentage. Default is `true`. */
  showPercentage?: boolean;
  /** Whether to show the elapsed/ETA counter. Default is `true`. */
  showETA?: boolean;
  /** The start color of the gradient (any CSS color). Default is `"#ff520d"`. */
  gradientStart?: string;
  /** The end color of the gradient (any CSS color). Default is `"#ffd900"`. */
  gradientEnd?: string;
}

/**
 * Parses a hex color string (e.g. `"#ff520d"`) into an RGB triplet.
 *
 * @param hex - The hex color string, with or without the leading `#`.
 * @returns The parsed RGB triplet.
 */
function hexToRgb(hex: string): RGB {
  const cleanHex = hex.replace("#", "");
  const r = Number.parseInt(cleanHex.substring(0, 2), 16);
  const g = Number.parseInt(cleanHex.substring(2, 4), 16);
  const b = Number.parseInt(cleanHex.substring(4, 6), 16);
  return { r, g, b };
}

/**
 * A single-line, self-redrawing progress bar with optional gradient fill,
 * ETA estimation, and a completion summary.
 *
 * The bar renders in place by clearing the current line on every update,
 * so it is safe to use alongside other terminal output as long as nothing
 * else writes while the bar is active.
 *
 * @example
 * ```ts
 * import { ProgressBar } from "@rilaptra/tui";
 *
 * const bar = new ProgressBar({ total: 100, title: "Downloading" });
 * bar.start();
 *
 * for (let i = 0; i <= 100; i += 5) {
 *   await Bun.sleep(50);
 *   bar.update(i);
 * }
 *
 * bar.stop("Download complete");
 * ```
 */
export class ProgressBar {
  private config: Required<ProgressBarConfig>;
  private current = 0;
  private startTime: number;

  /**
   * Creates a new ProgressBar.
   *
   * @param config - The bar configuration (see {@link ProgressBarConfig}).
   *                 Only `total` is required.
   */
  constructor(config: ProgressBarConfig) {
    this.config = {
      width: 30,
      title: "Processing",
      style: "solid",
      barColor: "cyan",
      fillColor: "#3a3a3a",
      textColor: "#ffffff",
      showCount: true,
      showPercentage: true,
      showETA: true,
      gradientStart: "#ff520d",
      gradientEnd: "#ffd900",
      ...config,
    };
    this.startTime = Date.now();
  }

  /**
   * Interpolates between two RGB colors.
   *
   * @param c1 - The color at `t = 0`.
   * @param c2 - The color at `t = 1`.
   * @param t - The interpolation factor in `[0, 1]`.
   * @returns The interpolated color as an ANSI escape sequence.
   */
  private interpolateColor(c1: RGB, c2: RGB, t: number): string {
    const r = Math.round(c1.r + (c2.r - c1.r) * t);
    const g = Math.round(c1.g + (c2.g - c1.g) * t);
    const b = Math.round(c1.b + (c2.b - c1.b) * t);
    return Bun.color({ r, g, b, a: 1 }, "ansi") || "";
  }

  /**
   * Wraps `text` in the given CSS color.
   *
   * @param text - The text to colorize.
   * @param color - Any CSS color string understood by `Bun.color`.
   * @returns The colorized string.
   */
  private colorize(text: string, color: string): string {
    const ansiCode = Bun.color(color, "ansi");
    return ansiCode ? `${ansiCode}${text}${ANSI.RESET}` : text;
  }

  /**
   * Renders the bar at its current position. Call once before your loop
   * so the bar is visible from the start.
   */
  public start() {
    this.render();
  }

  /**
   * Sets the current progress and re-renders the bar.
   *
   * @param current - The new progress value. Values above `total` are
   *                  clamped to `total`.
   */
  public update(current: number) {
    this.current = Math.min(current, this.config.total);
    this.render();
  }

  /**
   * Advances the current progress by `amount` and re-renders the bar.
   *
   * @param amount - The amount to add. Default is `1`.
   */
  public increment(amount: number = 1) {
    this.update(this.current + amount);
  }

  /**
   * Completes the bar (jumps to 100%), prints a newline, and optionally
   * writes a summary message.
   *
   * @param message - Optional summary message written after the bar.
   * @param success - When `true` (default) the message is rendered with a
   *                  green `✔`; otherwise with a red `✖`.
   */
  public stop(message?: string, success: boolean = true) {
    this.current = this.config.total;
    this.render(true);
    write("\n"); // Move to the next line.
    if (message) {
      const ansiColor = success
        ? Bun.color("green", "ansi")
        : Bun.color("red", "ansi");
      const icon = success ? "✔" : "✖";
      write(`${ansiColor}${icon} ${message}${ANSI.RESET}\n`);
    }
  }

  /**
   * Renders the bar line in place.
   *
   * @param isFinal - When `true`, the ETA segment is omitted (there is
   *                  nothing left to estimate).
   */
  private render(isFinal = false) {
    const ratio = this.config.total > 0 ? this.current / this.config.total : 0;
    const percent = Math.round(ratio * 100);
    const filled = Math.round(ratio * this.config.width);
    const empty = this.config.width - filled;

    // Parse the gradient endpoints once per render.
    const c1 = hexToRgb(this.config.gradientStart);
    const c2 = hexToRgb(this.config.gradientEnd);

    let barStr = "";
    let fillChar = "─"; // solid
    let emptyChar = "─";

    if (this.config.style === "blocks") {
      fillChar = "▓";
      emptyChar = "░";
    } else if (this.config.style === "dots") {
      fillChar = "●";
      emptyChar = "○";
    }

    // Filled portion (per-character when using the gradient).
    for (let i = 0; i < filled; i++) {
      if (this.config.barColor === "gradient") {
        const t = i / this.config.width;
        barStr += this.interpolateColor(c1, c2, t) + fillChar + ANSI.RESET;
      } else {
        barStr += this.colorize(fillChar, this.config.barColor);
      }
    }

    // Empty portion.
    for (let i = 0; i < empty; i++) {
      barStr += this.colorize(emptyChar, this.config.fillColor);
    }

    // Info segments after the bar.
    const textParts: string[] = [];
    if (this.config.title)
      textParts.push(this.colorize(this.config.title, this.config.textColor));
    if (this.config.showCount)
      textParts.push(
        `${ANSI.DIM}${this.current}/${this.config.total}${ANSI.RESET}`,
      );
    if (this.config.showPercentage)
      textParts.push(
        `${ANSI.BOLD}${this.colorize(`${percent}%`, this.config.textColor)}${ANSI.RESET}`,
      );

    if (this.config.showETA && this.current > 0 && !isFinal) {
      const elapsed = (Date.now() - this.startTime) / 1000;
      const eta = (elapsed / this.current) * (this.config.total - this.current);
      textParts.push(
        `${ANSI.DIM}[${Math.floor(elapsed)}s/${Math.ceil(eta)}s]${ANSI.RESET}`,
      );
    }

    const line = `${barStr} ${textParts.join(" ")}`;

    // Clear the line and write.
    write("\r\x1B[K");
    write(line);
  }
}
