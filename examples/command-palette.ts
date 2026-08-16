/**
 * Example — CommandPalette: full-screen fuzzy command launcher.
 *
 * Run directly:  bun run examples/command-palette.ts
 * Run via menu:  bun run example
 */
import { CommandPalette, c } from "../src/index";

export async function run(): Promise<void> {
  console.log(c.dim("— CommandPalette: type to filter, ↑/↓ to highlight,"));
  console.log(c.dim("  Enter to activate, Esc to cancel —\n"));

  const action = await new CommandPalette("Command Palette", [
    { label: "Install dependencies", value: "install", icon: "📦" },
    { label: "Run tests", value: "test", icon: "🧪" },
    { label: "Build the project", value: "build", icon: "🔨" },
    { label: "Start dev server", value: "dev", icon: "⚡" },
    { label: "Lint & format", value: "lint", icon: "🧹" },
    { label: "Open settings", value: "settings", icon: "⚙️" },
    {
      label: "Deploy to production",
      value: "deploy",
      icon: "🚀",
      description: "Ship it. Carefully.",
    },
    {
      label: "Tear it all down",
      value: "destroy",
      icon: "💥",
      description: "Delete everything, no questions asked",
    },
  ]).run();

  if (action === null) {
    console.log(c.dim("(cancelled)"));
  } else {
    console.log(`\nRunning: ${c.cyanBold(action)}`);
  }
}

if (import.meta.main) {
  await run();
}
