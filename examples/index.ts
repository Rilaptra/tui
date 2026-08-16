/**
 * Example runner — an interactive menu for every @rilaptra/tui demo.
 *
 * Usage:
 *   bun run example                → interactive picker (uses Select itself)
 *   bun run example notification   → jump straight into one demo
 *   bun run example select editor  → run several demos in sequence
 *
 * Each demo is also runnable on its own, e.g. `bun run example:editor`.
 */
import { c, Select } from "../src/index";

interface Demo {
  /** Menu label. */
  label: string;
  /** Module file inside examples/ (without extension). */
  file: string;
  /** One-line description shown in the menu. */
  desc: string;
  /** Menu icon. */
  icon?: string;
}

const DEMOS: Demo[] = [
  {
    label: "Confirm",
    file: "confirm",
    desc: "Yes/No confirmation prompt",
    icon: "✅",
  },
  {
    label: "TextPrompt",
    file: "text-prompt",
    desc: "text input, validation, passwords",
    icon: "⌨️",
  },
  {
    label: "Select",
    file: "select",
    desc: "single-select menu, grids, pagination",
    icon: "🎯",
  },
  {
    label: "MultiSelect",
    file: "multi-select",
    desc: "checklist with min-select validation",
    icon: "📋",
  },
  {
    label: "AutoComplete",
    file: "autocomplete",
    desc: "token-aware live suggestions",
    icon: "💡",
  },
  {
    label: "TreeSelect",
    file: "tree-select",
    desc: "interactive directory tree browser",
    icon: "🌲",
  },
  {
    label: "CommandPalette",
    file: "command-palette",
    desc: "full-screen fuzzy command launcher",
    icon: "🖥️",
  },
  {
    label: "Editor",
    file: "editor",
    desc: "full-screen multi-line text editor",
    icon: "📝",
  },
  {
    label: "SpinNumber",
    file: "spin-number",
    desc: "numeric stepper with typing",
    icon: "🔢",
  },
  {
    label: "ProgressBar",
    file: "progress-bar",
    desc: "styles, gradients, ETA",
    icon: "📊",
  },
  {
    label: "Notification",
    file: "notification",
    desc: "full native toast showcase",
    icon: "🔔",
  },
];

/** Dynamically imports and runs a demo module. */
async function runDemo(demo: Demo): Promise<void> {
  console.log(`\n${c.bold(c.cyan(`━━━ ${demo.label} ━━━`))}`);
  const mod = await import(`./${demo.file}.ts`);
  await mod.run();
  console.log();
}

async function main(): Promise<void> {
  console.log(c.bold("@rilaptra/tui — example gallery"));
  console.log(
    c.dim(
      "  Every component, one menu. Built with the library's own Select.\n",
    ),
  );

  // Direct invocation: `bun run example <name...>`
  const args = process.argv.slice(2).filter((a) => !a.startsWith("-"));
  if (args.length > 0) {
    for (const arg of args) {
      const demo = DEMOS.find(
        (d) => d.file === arg || d.label.toLowerCase() === arg.toLowerCase(),
      );
      if (!demo) {
        console.error(c.red(`Unknown example: ${arg}`));
        console.error(
          c.dim(`Available: ${DEMOS.map((d) => d.file).join(", ")}`),
        );
        process.exit(1);
      }
      await runDemo(demo);
    }
    return;
  }

  // Interactive loop.
  while (true) {
    const picker = new Select<string>()
      .title("Which component do you want to try?")
      .pageSize(11);

    for (const demo of DEMOS) {
      picker.add(demo.label, demo.file, { desc: demo.desc, icon: demo.icon });
    }
    picker.add("Exit", "__exit__", { icon: "🚪" });

    const choice = await picker.run();
    if (choice === "__exit__") break;

    const demo = DEMOS.find((d) => d.file === choice);
    if (demo) await runDemo(demo);
  }
}

if (import.meta.main) {
  await main();
}
