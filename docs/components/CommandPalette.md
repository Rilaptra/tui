# CommandPalette

> [Back to API index](../../DOCS.md)

A full-screen, fuzzy-filterable command palette (VS Code / Discord style).
Type to filter, `Enter` to activate.

```ts
import { CommandPalette } from "@rilaptra/tui";

const action = await new CommandPalette("Commands", [
  { label: "Run tests", value: "test", icon: "🧪" },
  { label: "Deploy", value: "deploy", icon: "🚀" },
]).run();
```

## Keyboard shortcuts

| Key            | Action                          |
| -------------- | ------------------------------- |
| Printable keys | Append to the query             |
| `Backspace`    | Remove the last query character |
| `Up` / `Down`  | Move the highlight (clamped)    |
| `Enter`        | Activate the highlighted item   |
| `Escape`       | Cancel — resolves `null`        |
| `Ctrl+C`       | Exit the process                |

## constructor

```ts
new CommandPalette(title: string, items: PaletteItem[])
```

| Parameter | Type            | Description                  |
| --------- | --------------- | ---------------------------- |
| `title`   | `string`        | Heading above the query line |
| `items`   | `PaletteItem[]` | The commands to list         |

## run()

```ts
run(): Promise<string | null>
```

**Returns:** the `value` of the activated item, or `null` when cancelled.
The screen is cleared on exit.

## Types

### PaletteItem

| Property      | Type     | Required | Default | Description               |
| ------------- | -------- | -------- | ------- | ------------------------- |
| `label`       | `string` | ✔        | —       | Display label (filtered)  |
| `value`       | `string` | ✔        | —       | Resolved on activation    |
| `description` | `string` | ✖        | —       | Side text (also filtered) |
| `icon`        | `string` | ✖        | `"📄"`  | Icon before the label     |

Filtering is a case-insensitive substring match against `label` **or**
`description`. At most 10 items are rendered.

## Example

A palette that dispatches to handlers:

```ts
import { CommandPalette } from "@rilaptra/tui";

const handlers: Record<string, () => void> = {
  install: () => Bun.$`bun install`,
  test: () => Bun.$`bun test`,
  build: () => Bun.$`bun run build`,
};

const action = await new CommandPalette("What do you want to do?", [
  { label: "Install dependencies", value: "install", icon: "📦" },
  { label: "Run tests", value: "test", icon: "🧪" },
  { label: "Build the project", value: "build", icon: "🔨" },
]).run();

if (action) handlers[action]();
```
