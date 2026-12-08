# Confirm

> [Back to API index](../../DOCS.md)

An interactive Yes/No confirmation prompt. Renders a compact two-button
toggle that switches with the arrow keys, `Tab`, or `y`/`n`, and confirms
with `Enter`.

```ts
import { Confirm } from "@rilaptra/tui";

const shouldDelete = await new Confirm({
  title: "Delete node_modules?",
  initialValue: false,
}).run();
```

## Keyboard shortcuts

| Key                      | Action                         |
| ------------------------ | ------------------------------ |
| `Left` / `Right` / `Tab` | Toggle between Yes and No      |
| `y` / `n`                | Select Yes / No directly       |
| `Enter`                  | Confirm the highlighted answer |
| `Ctrl+C`                 | Exit the process               |

## constructor

```ts
new Confirm(config: ConfirmConfig)
```

### ConfirmConfig

| Property       | Type      | Required | Default | Description                               |
| -------------- | --------- | -------- | ------- | ----------------------------------------- |
| `title`        | `string`  | ✔        | —       | The question displayed next to the toggle |
| `initialValue` | `boolean` | ✖        | `false` | The initially highlighted answer          |

## Methods

### run()

```ts
run(): Promise<boolean>
```

Starts the prompt and waits for the user to answer.

**Returns:** `true` when confirmed with Yes, `false` with No.

## Example

A delete guard with a safe default:

```ts
import { Confirm, c } from "@rilaptra/tui";

const nuke = await new Confirm({
  title: `Drop the ${c.red("production")} database?`,
  initialValue: false, // No is pre-selected — safe default
}).run();

if (!nuke) {
  console.log("Wise choice.");
  process.exit(0);
}
```
