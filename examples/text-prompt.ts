/**
 * Example — TextPrompt: text input with validation and password masking.
 *
 * Run directly:  bun run examples/text-prompt.ts
 * Run via menu:  bun run example
 */
import { c, TextPrompt } from "../src/index";

export async function run(): Promise<void> {
  console.log(
    c.dim(
      "— TextPrompt: type, navigate with ←/→/Home/End, Enter to submit —\n",
    ),
  );

  const name = await new TextPrompt({
    title: "Project name:",
    placeholder: "my-awesome-app",
    validate: (v) => v.trim().length > 0 || "Name cannot be empty",
  }).run();

  const version = await new TextPrompt({
    title: "Version:",
    initialValue: "1.0.0",
    validate: (v) =>
      /^\d+\.\d+\.\d+$/.test(v) || "Use semver format (e.g. 1.2.3)",
  }).run();

  const token = await new TextPrompt({
    title: "API token:",
    placeholder: "sk-...",
    password: true,
    validate: (v) => v.startsWith("sk-") || "Tokens start with 'sk-'",
  }).run();

  console.log(`\n${c.bold("Summary:")}`);
  console.log(`  name:    ${c.green(name)}`);
  console.log(`  version: ${c.green(version)}`);
  console.log(`  token:   ${c.dim("*".repeat(token.length))}`);
}

if (import.meta.main) {
  await run();
}
