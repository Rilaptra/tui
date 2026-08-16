/**
 * Example — TreeSelect: interactive directory tree browser.
 *
 * Run directly:  bun run examples/tree-select.ts
 * Run via menu:  bun run example
 */
import { c, TreeSelect } from "../src/index";

export async function run(): Promise<void> {
  console.log(c.dim("— TreeSelect: j/k or arrows to move, l/right expands,"));
  console.log(
    c.dim(
      "  h/left collapses or jumps to parent, Space picks, Esc cancels —\n",
    ),
  );

  // 1. Single selection, directories only.
  const folder = await new TreeSelect({
    title: "Select a folder (single, dirs only)",
    rootDir: process.cwd(),
    onlyDirectories: true,
  }).run();

  if (folder === null || Array.isArray(folder)) {
    console.log(c.dim("(cancelled)"));
  } else {
    console.log(`\nFolder: ${c.cyanBold(folder)}\n`);
  }

  // 2. Multi selection across the whole tree (files included).
  const files = await new TreeSelect({
    title: "Select files (multi-select)",
    rootDir: process.cwd(),
    maxDepth: 3,
    multiSelect: true,
  }).run();

  const list = Array.isArray(files) ? files : [];
  console.log(`\n${c.bold(`Selected ${list.length} entries:`)}`);
  for (const f of list) console.log(`  ${c.green(f)}`);
}

if (import.meta.main) {
  await run();
}
