/**
 * Example — AutoComplete: token-aware input with live suggestions.
 *
 * Run directly:  bun run examples/autocomplete.ts
 * Run via menu:  bun run example
 */
import { AutoComplete, c } from "../src/index";

export async function run(): Promise<void> {
  console.log(c.dim("— AutoComplete —"));
  console.log(c.dim("Tab accepts a suggestion, ↑/↓ moves the highlight —\n"));

  // 1. selectMode: Enter picks the highlighted suggestion (search-select style).
  const framework = await new AutoComplete({
    title: "Framework (select mode):",
    selectMode: true,
    suggest: (token) =>
      ["astro", "next", "nuxt", "remix", "sveltekit", "solid-start"].filter(
        (f) => f.startsWith(token.toLowerCase()),
      ),
  }).run();

  console.log(`\n→ ${c.cyanBold(framework)}\n`);

  // 2. Command-line mode: Enter confirms the raw text; suggestions come
  //    from an async provider and accept multi-token input.
  const command = await new AutoComplete({
    title: "Command (cmdline mode):",
    initialValue: "",
    separator: " ",
    suggest: async (token, fullInput) => {
      const commands = ["install", "update", "remove", "run", "test", "build"];
      if (token === "") return commands.slice(0, 5);
      return commands.filter((cmd) => cmd.startsWith(token));
    },
  }).run();

  console.log(`\n→ executing ${c.green(`bun ${command}`)}`);
}

if (import.meta.main) {
  await run();
}
