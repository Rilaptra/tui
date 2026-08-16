/**
 * Example — SpinNumber: numeric stepper with manual typing.
 *
 * Run directly:  bun run examples/spin-number.ts
 * Run via menu:  bun run example
 */
import { SpinNumber, c } from "../src/index";

export async function run(): Promise<void> {
  console.log(c.dim("— SpinNumber: arrows spin (Shift = 10x), type digits,"));
  console.log(c.dim("  Enter commits —\n"));

  const timeout = await new SpinNumber({
    title: "Timeout:",
    min: 100,
    max: 5000,
    step: 100,
    initial: 1000,
    unit: "ms",
  }).run();

  console.log(`\nTimeout: ${c.cyanBold(`${timeout}ms`)}\n`);

  const size = await new SpinNumber({
    title: "Batch size:",
    min: 1,
    initial: 10,
    step: 5,
    unit: "items",
  }).run();

  console.log(`\nBatch size: ${c.cyanBold(`${size}`)}`);
}

if (import.meta.main) {
  await run();
}
