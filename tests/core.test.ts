import { describe, expect, test } from "bun:test";
import { ANSI, c, write } from "../src/index";

describe("ANSI escape sequences", () => {
  test("cursor control codes", () => {
    expect(ANSI.HIDE_CURSOR).toBe("\x1b[?25l");
    expect(ANSI.SHOW_CURSOR).toBe("\x1b[?25h");
    expect(ANSI.CLEAR_LINE).toBe("\x1b[2K\r");
    expect(ANSI.CLEAR_DOWN).toBe("\x1b[J");
  });

  test("buffer switching codes", () => {
    expect(ANSI.ALT_BUFFER).toBe("\x1b[?1049h");
    expect(ANSI.MAIN_BUFFER).toBe("\x1b[?1049l");
  });

  test("text attribute codes", () => {
    expect(ANSI.RESET).toBe("\x1b[0m");
    expect(ANSI.BOLD).toBe("\x1b[1m");
    expect(ANSI.DIM).toBe("\x1b[2m");
    expect(ANSI.UNDERLINE).toBe("\x1b[4m");
  });
});

describe("c color helpers", () => {
  test("every helper wraps text and resets", () => {
    const helpers = [
      c.cyan,
      c.green,
      c.red,
      c.yellow,
      c.bold,
      c.dim,
      c.gray,
      c.white,
      c.brightWhite,
      c.black,
      c.underline,
      c.bgGreen,
      c.bgRed,
      c.bgWhiteBlack,
      c.bgBlueWhiteBold,
      c.bgBlackWhite,
      c.bgBlackCyan,
      c.bgBlack,
      c.cyanBold,
      c.cyanDim,
      c.grayDim,
      c.boldWhite,
      c.yellowBold,
      c.greenBold,
      c.redBold,
    ];
    for (const fn of helpers) {
      const out = fn("hi");
      expect(out).toContain("hi");
      expect(out.endsWith(ANSI.RESET)).toBe(true);
      expect(out).not.toBe("hi");
    }
  });

  test("helpers are plain functions usable as ColorResolver callbacks", () => {
    const resolver: (text: string) => string = c.dim;
    expect(resolver("x")).toBe(c.dim("x"));
  });

  test("cyanBold combines cyan and bold codes", () => {
    expect(c.cyanBold("hi")).toBe(`\x1b[36;1mhi${ANSI.RESET}`);
  });

  test("gray uses bright black", () => {
    expect(c.gray("hi")).toBe(`\x1b[90mhi${ANSI.RESET}`);
  });

  test("write is exposed and forwards the stream result", () => {
    expect(typeof write("")).toBe("boolean");
  });
});
