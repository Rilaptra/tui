/**
 * Core primitives shared by every `@rilaptra/tui` component.
 *
 * This module is intentionally tiny and dependency-free. It provides:
 *
 * - {@link ANSI} — raw ANSI escape sequences for cursor and screen control.
 * - {@link c} — a collection of fast string colorizers (built on Bun's native
 *   color engine) used to style component output.
 * - {@link KeyPress} — the normalized keyboard event shape.
 * - {@link useInput} — a raw-mode input hook that decodes escape sequences
 *   into {@link KeyPress} events.
 * - {@link write} — a shortcut for writing to `process.stdout`.
 *
 * @packageDocumentation
 */

/**
 * A collection of raw ANSI escape sequences used for terminal control.
 *
 * @example
 * ```ts
 * import { ANSI, write } from "@rilaptra/tui";
 *
 * write(ANSI.HIDE_CURSOR);
 * write("You cannot see the cursor right now");
 * write(ANSI.SHOW_CURSOR);
 * ```
 */
export const ANSI = {
  /** Hides the terminal cursor (`\x1B[?25l`). */
  HIDE_CURSOR: "\x1B[?25l",
  /** Shows the terminal cursor (`\x1B[?25h`). */
  SHOW_CURSOR: "\x1B[?25h",
  /** Clears the current line and moves the carriage back to column 0. */
  CLEAR_LINE: "\x1B[2K\r",
  /** Clears everything from the cursor position down to the bottom of the screen. */
  CLEAR_DOWN: "\x1B[J",
  /** Switches to the alternate screen buffer (the "full screen" area). */
  ALT_BUFFER: "\x1B[?1049h",
  /** Switches back to the main screen buffer. */
  MAIN_BUFFER: "\x1B[?1049l",
  /** Resets every active text attribute (color, bold, dim, ...). */
  RESET: "\x1B[0m",
  /** Makes the following text bold. */
  BOLD: "\x1B[1m",
  /** Makes the following text dim (reduced intensity). */
  DIM: "\x1B[2m",
  /** Underlines the following text. */
  UNDERLINE: "\x1B[4m",
  /** Foreground color: bright black, commonly rendered as gray. */
  GRAY: "\x1B[90m",
  /** Foreground color: white. */
  WHITE: "\x1B[37m",
  /** Foreground color: bright white. */
  BRIGHT_WHITE: "\x1B[97m",
  /** Foreground color: black. */
  BLACK: "\x1B[30m",
  /** Background color: white. */
  BG_WHITE: "\x1B[47m",
  /** Background color: blue. */
  BG_BLUE: "\x1B[44m",
  /** Background color: black. */
  BG_BLACK: "\x1B[40m",
} as const;

/**
 * A collection of string colorizers used to style terminal output.
 *
 * Every helper is a simple function with the signature
 * `(text: string) => string` that wraps the input with the appropriate ANSI
 * escape codes, so helpers can be passed around as plain callbacks
 * (see the `color` option of {@link SelectOption}).
 *
 * The base color helpers (`cyan`, `green`, `red`, `yellow`) are backed by
 * Bun's native `Bun.color()` engine, which makes them extremely fast. The
 * remaining helpers use literal escape sequences for deterministic output
 * across terminals.
 *
 * @example
 * ```ts
 * import { c } from "@rilaptra/tui";
 *
 * console.log(c.cyanBold("cyan and bold"));
 * console.log(`${c.gray("dim note:")} ${c.boldWhite("important")}`);
 * ```
 */
export const c = {
  /**
   * Colors the text cyan.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  cyan: (text: string) => `${Bun.color("cyan", "ansi")}${text}${ANSI.RESET}`,
  /**
   * Colors the text green.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  green: (text: string) => `${Bun.color("green", "ansi")}${text}${ANSI.RESET}`,
  /**
   * Colors the text red.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  red: (text: string) => `${Bun.color("red", "ansi")}${text}${ANSI.RESET}`,
  /**
   * Colors the text yellow.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  yellow: (text: string) =>
    `${Bun.color("yellow", "ansi")}${text}${ANSI.RESET}`,
  /**
   * Makes the text bold.
   * @param text - The text to style.
   * @returns The styled string.
   */
  bold: (text: string) => `${ANSI.BOLD}${text}${ANSI.RESET}`,
  /**
   * Makes the text dim (reduced intensity).
   * @param text - The text to style.
   * @returns The styled string.
   */
  dim: (text: string) => `${ANSI.DIM}${text}${ANSI.RESET}`,
  /**
   * Colors the text gray (ANSI bright black).
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  gray: (text: string) => `${ANSI.GRAY}${text}${ANSI.RESET}`,
  /**
   * Colors the text white.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  white: (text: string) => `${ANSI.WHITE}${text}${ANSI.RESET}`,
  /**
   * Colors the text bright white.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  brightWhite: (text: string) => `${ANSI.BRIGHT_WHITE}${text}${ANSI.RESET}`,
  /**
   * Colors the text black.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  black: (text: string) => `${ANSI.BLACK}${text}${ANSI.RESET}`,
  /**
   * Underlines the text.
   * @param text - The text to style.
   * @returns The styled string.
   */
  underline: (text: string) => `${ANSI.UNDERLINE}${text}${ANSI.RESET}`,
  /**
   * Colors the text black on a green background.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  bgGreen: (text: string) =>
    `${Bun.color("black", "ansi")}\x1B[42m${text}${ANSI.RESET}`,
  /**
   * Colors the text white on a red background.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  bgRed: (text: string) => `\x1B[41m\x1B[37m${text}${ANSI.RESET}`,
  /**
   * Colors the text black on a white background.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  bgWhiteBlack: (text: string) => `\x1B[47;30m${text}${ANSI.RESET}`,
  /**
   * Colors the text bold white on a blue background.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  bgBlueWhiteBold: (text: string) => `\x1B[44;37;1m${text}${ANSI.RESET}`,
  /**
   * Colors the text white on a black background.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  bgBlackWhite: (text: string) => `\x1B[40;37m${text}${ANSI.RESET}`,
  /**
   * Colors the text cyan on a black background.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  bgBlackCyan: (text: string) => `\x1B[40;36m${text}${ANSI.RESET}`,
  /**
   * Applies a plain black background to the text.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  bgBlack: (text: string) => `\x1B[40m${text}${ANSI.RESET}`,
  /**
   * Colors the text bold cyan.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  cyanBold: (text: string) => `\x1B[36;1m${text}${ANSI.RESET}`,
  /**
   * Colors the text dim cyan.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  cyanDim: (text: string) => `\x1B[36;2m${text}${ANSI.RESET}`,
  /**
   * Colors the text gray and dim.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  grayDim: (text: string) => `\x1B[90;2m${text}${ANSI.RESET}`,
  /**
   * Makes the text bold and white.
   * @param text - The text to style.
   * @returns The styled string.
   */
  boldWhite: (text: string) => `\x1B[37;1m${text}${ANSI.RESET}`,
  /**
   * Colors the text bold yellow.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  yellowBold: (text: string) => `\x1B[33;1m${text}${ANSI.RESET}`,
  /**
   * Colors the text bold green.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  greenBold: (text: string) => `\x1B[32;1m${text}${ANSI.RESET}`,
  /**
   * Colors the text bold red.
   * @param text - The text to colorize.
   * @returns The colorized string.
   */
  redBold: (text: string) => `\x1B[31;1m${text}${ANSI.RESET}`,
};

/**
 * A normalized keyboard event produced by {@link useInput}.
 *
 * Every key — from a plain character to complex escape sequences such as
 * arrow keys — is decoded into this shape so components can switch on
 * `key.name` instead of parsing raw sequences themselves.
 */
export interface KeyPress {
  /**
   * The logical name of the key.
   *
   * Either a single character (e.g. `"a"`, `"1"`), a named key
   * (e.g. `"return"`, `"escape"`, `"up"`, `"down"`, `"left"`, `"right"`,
   * `"space"`, `"tab"`, `"backspace"`, `"home"`, `"end"`, `"pageup"`,
   * `"pagedown"`), or the letter of a Ctrl/Alt combination (e.g. `"c"` for
   * `Ctrl+C`).
   */
  name: string;
  /** Whether Ctrl was held while the key was pressed. */
  ctrl: boolean;
  /** Whether Alt (meta) was held while the key was pressed. */
  meta: boolean;
  /** The raw escape sequence (or literal character) as emitted by the terminal. */
  sequence: string;
}

/**
 * Decodes a raw escape sequence into a normalized {@link KeyPress}.
 *
 * @param seq - The raw sequence read from stdin (e.g. `"\x1B[A"` for Up).
 * @returns The decoded key event.
 */
const decodeKey = (seq: string): KeyPress => {
  let name = "";
  let ctrl = false;
  let meta = false;

  if (seq === "\r" || seq === "\n") name = "return";
  else if (seq === "\t") name = "tab";
  else if (seq === "\x7f" || seq === "\b") name = "backspace";
  else if (seq === "\x1b") name = "escape";
  else if (seq === "\x1b[A") name = "up";
  else if (seq === "\x1b[B") name = "down";
  else if (seq === "\x1b[C") name = "right";
  else if (seq === "\x1b[D") name = "left";
  else if (seq === "\x1b[H" || seq === "\x1bOH" || seq === "\x1b[1~")
    name = "home";
  else if (seq === "\x1b[F" || seq === "\x1bOF" || seq === "\x1b[4~")
    name = "end";
  else if (seq === "\x1b[5~") name = "pageup";
  else if (seq === "\x1b[6~") name = "pagedown";
  else if (seq === " ") name = "space";
  else if (
    seq.length === 1 &&
    seq.charCodeAt(0) < 32 &&
    seq.charCodeAt(0) > 0
  ) {
    // Control characters map to Ctrl + the corresponding letter.
    ctrl = true;
    name = String.fromCharCode(seq.charCodeAt(0) + 96);
  } else if (seq.length === 1) {
    name = seq;
  } else if (seq.length === 2 && seq.charCodeAt(0) === 27) {
    // Esc + character maps to Alt + that character.
    meta = true;
    name = seq[1];
  }

  return { name, ctrl, meta, sequence: seq };
};

/**
 * Subscribes to keyboard input in raw mode and decodes every keypress into a
 * {@link KeyPress} event.
 *
 * This is the low-level input primitive used by components such as
 * {@link Confirm} and {@link TreeSelect}. It puts the terminal into raw mode
 * (when attached to a TTY), resumes stdin, and listens for data chunks.
 * Escape sequences are decoded as a whole while regular characters and pasted
 * text are dispatched per character.
 *
 * @param handler - A callback invoked for every decoded keypress.
 * @returns A cleanup function that restores the terminal (leaves raw mode,
 *          pauses stdin) and removes the listener. Always call it when you are
 *          done listening, typically inside the component's teardown path.
 *
 * @example
 * ```ts
 * import { useInput, write, ANSI } from "@rilaptra/tui";
 *
 * const cleanup = useInput((key) => {
 *   if (key.name === "escape") {
 *     cleanup();
 *     write(ANSI.SHOW_CURSOR);
 *   }
 * });
 * ```
 */
export function useInput(handler: (key: KeyPress) => void): () => void {
  // Ensure the terminal is in raw mode so we receive keys immediately.
  if (process.stdin.isTTY) process.stdin.setRawMode(true);
  process.stdin.resume();
  process.stdin.setEncoding("utf8");

  const onData = (chunk: string) => {
    if (chunk.startsWith("\x1b")) {
      // Escape sequences (arrow keys, etc.) arrive as one chunk.
      const key = decodeKey(chunk);
      handler(key);
    } else {
      // Regular characters or pasted text — dispatch per character.
      for (const char of chunk) {
        const key = decodeKey(char);
        handler(key);
      }
    }
  };

  process.stdin.on("data", onData);

  return () => {
    if (process.stdin.isTTY) process.stdin.setRawMode(false);
    process.stdin.pause();
    process.stdin.removeListener("data", onData);
  };
}

/**
 * Writes a string to `process.stdout`.
 *
 * A tiny shortcut so components do not repeat `process.stdout.write`
 * everywhere.
 *
 * @param str - The string (usually containing ANSI codes) to write.
 * @returns `true` if the write was flushed, per `stream.write()` semantics.
 *
 * @example
 * ```ts
 * import { write, ANSI } from "@rilaptra/tui";
 *
 * write(`${ANSI.CLEAR_LINE}rewritten line`);
 * ```
 */
export const write = (str: string): boolean => process.stdout.write(str);
