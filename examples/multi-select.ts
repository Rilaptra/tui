/**
 * Example — MultiSelect: checklist with validation and grid mode.
 *
 * Run directly:  bun run examples/multi-select.ts
 * Run via menu:  bun run example
 */
import { c, MultiSelect } from "../src/index";

export async function run(): Promise<void> {
  console.log(c.dim("— MultiSelect: Space to toggle, Enter to submit —\n"));

  // 1. Checklist with a minimum selection requirement.
  const toppings = await new MultiSelect<string>()
    .title("Pick your toppings (min. 2)")
    .minSelect(2)
    .add("Cheese", "cheese", { desc: "Mozzarella", selected: true })
    .add("Mushrooms", "mushrooms")
    .add("Olives", "olives", { desc: "Kalamata" })
    .add("Pepperoni", "pepperoni")
    .add("Pineapple", "pineapple", { desc: "Controversial", disabled: true })
    .run();

  console.log(`\nToppings: ${c.green(toppings.join(", "))}\n`);

  // 2. Grid layout with many options and pagination.
  const scopes = await new MultiSelect<string>()
    .title("Select commit scopes")
    .columns(2)
    .pageSize(6)
    .add("core", "core", { selected: true })
    .add("ui", "ui")
    .add("api", "api")
    .add("docs", "docs")
    .add("ci", "ci")
    .add("tests", "tests")
    .add("config", "config")
    .add("deps", "deps")
    .add("cli", "cli")
    .add("logger", "logger")
    .run();

  console.log(`\nScopes: ${c.green(scopes.join(", "))}`);
}

if (import.meta.main) {
  await run();
}
