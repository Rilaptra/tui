/**
 * Example — Confirm: a Yes/No confirmation prompt.
 *
 * Run directly:  bun run examples/confirm.ts
 * Run via menu:  bun run example
 */
import { Confirm, c } from "../src/index";

export async function run(): Promise<void> {
  console.log(
    c.dim("— Confirm: toggle with ←/→/Tab/y/n, submit with Enter —\n"),
  );

  const shouldDelete = await new Confirm({
    title: "Delete node_modules?",
    initialValue: false,
  }).run();

  console.log(
    `\nResult: ${shouldDelete ? c.red("deleted 💥") : c.green("kept safe")}`,
  );

  const deploy = await new Confirm({
    title: "Deploy to production?",
    initialValue: true,
  }).run();

  console.log(
    `\nResult: ${deploy ? c.green("deploying 🚀") : c.yellow("deploy aborted")}`,
  );
}

if (import.meta.main) {
  await run();
}
