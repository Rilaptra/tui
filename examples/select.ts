/**
 * Example — Select: single-select menu with grids, pagination, and separators.
 *
 * Run directly:  bun run examples/select.ts
 * Run via menu:  bun run example
 */
import { type ColorResolver, c, Select } from "../src/index";

const risky: ColorResolver = (text) => c.redBold(text);

export async function run(): Promise<void> {
  console.log(
    c.dim("— Select: arrows/PageUp/PageDown to move, Enter to pick —\n"),
  );

  // 1. Single column with descriptions, icons, and custom colors.
  const framework = await new Select<string>()
    .title("Choose a framework")
    .add("Astro", "astro", { desc: "Content-focused websites", icon: "🚀" })
    .add("Next.js", "next", { desc: "The React framework", icon: "▲" })
    .add("SvelteKit", "sveltekit", { desc: "Svelte app framework", icon: "🔥" })
    .separator()
    .add("Plain HTML", "html", { desc: "No build step, no problem" })
    .add("DO NOT press this", "selfdestruct", { desc: "Really.", color: risky })
    .run();

  console.log(`\nYou picked: ${c.cyanBold(framework)}\n`);

  // 2. Grid layout (3 columns) with a long paginated list.
  const packageManager = await new Select<string>()
    .title("Pick a package manager (grid)")
    .columns(3)
    .pageSize(4)
    .add("npm", "npm")
    .add("yarn", "yarn")
    .add("pnpm", "pnpm")
    .add("bun", "bun")
    .add("deno", "deno")
    .add("volta", "volta")
    .add("pip", "pip")
    .add("cargo", "cargo")
    .add("gem", "gem")
    .add("gradle", "gradle")
    .add("maven", "maven")
    .add("composer", "composer")
    .run();

  console.log(`\nYou picked: ${c.cyanBold(packageManager)}`);
}

if (import.meta.main) {
  await run();
}
