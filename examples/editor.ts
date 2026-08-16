/**
 * Example — Editor: full-screen multi-line text editor.
 *
 * Run directly:  bun run examples/editor.ts
 * Run via menu:  bun run example
 */
import { c, Editor } from "../src/index";

export async function run(): Promise<void> {
  console.log(c.dim("— Editor: full-screen editor in the alternate buffer —"));
  console.log(c.dim("  Ctrl+S saves, Ctrl+C cancels, Ctrl+Z/Y undo/redo,"));
  console.log(
    c.dim("  Ctrl+W deletes a word. Everything else just types. —\n"),
  );

  const content = await new Editor({
    title: "COMMIT_EDITMSG",
    placeholder: "Describe your changes...",
    initialValue:
      "feat: extract tui into its own package\n\n- 12 components\n- full JSDoc\n",
  }).run();

  console.log(`\n${c.bold("Saved content:")}`);
  for (const line of content.split("\n")) {
    console.log(`  ${c.green(line)}`);
  }
}

if (import.meta.main) {
  await run();
}
