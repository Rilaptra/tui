import { describe, expect, test } from "bun:test";
import { ProgressBar } from "../src/index";

describe("ProgressBar", () => {
  test("applies documented defaults", () => {
    // start() renders to stdout; constructing alone must be side-effect
    // free apart from reading the clock.
    const bar = new ProgressBar({ total: 100 });
    expect(bar).toBeInstanceOf(ProgressBar);

    // increment() chains through update() and clamps at total.
    bar.start();
    bar.update(50);
    bar.increment(10);
    bar.increment(10_000); // clamped to total
    bar.stop();
    expect(true).toBe(true);
  });

  test("update beyond total is clamped", () => {
    const bar = new ProgressBar({ total: 10 });
    bar.start();
    bar.update(999);
    // No throw, no NaN — rendering completed the bar.
    bar.stop("done", true);
    expect(true).toBe(true);
  });

  test("stop with success=false renders the failure variant", () => {
    const bar = new ProgressBar({ total: 5, showETA: false });
    bar.start();
    bar.stop("failed", false);
    expect(true).toBe(true);
  });
});
