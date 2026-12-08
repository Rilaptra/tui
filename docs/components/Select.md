# Select

> [Back to API index](../../DOCS.md)

A highly flexible single-select menu with grid layouts, pagination with
auto-scroll, per-option icons, descriptions, custom colors, disabled
options, and separators.

```ts
import { Select } from "@rilaptra/tui";

const env = await new Select<string>()
  .title("Target environment")
  .add("Staging", "staging", { desc: "Safe to break" })
  .add("Production", "production", { desc: "Break carefully" })
  .run();
```

## Keyboard shortcuts

| Key                   | Action                         |
| --------------------- | ------------------------------ |
| `Up` / `Down`         | Move one row                   |
| `Left` / `Right`      | Move one item                  |
| `PageUp` / `PageDown` | Move one page                  |
| `Enter`               | Confirm the highlighted option |
| `Ctrl+C`              | Exit the process               |

## constructor

```ts
new Select<ValueType = string>(config?: SelectConfig)
```

### SelectConfig

| Property        | Type      | Required | Default | Description                             |
| --------------- | --------- | -------- | ------- | --------------------------------------- |
| `title`         | `string`  | ✖        | —       | The question above the menu             |
| `columns`       | `number`  | ✖        | `1`     | Grid column count                       |
| `clearOnSubmit` | `boolean` | ✖        | `true`  | Clear the menu after selection          |
| `pageSize`      | `number`  | ✖        | `7`     | Visible rows before pagination kicks in |

## Builder methods

All builder methods return `this` for chaining.

| Method                     | Parameters      | Description                          |
| -------------------------- | --------------- | ------------------------------------ |
| `title(text)`              | `text: string`  | Sets the title                       |
| `columns(count)`           | `count: number` | Sets the grid column count           |
| `pageSize(count)`          | `count: number` | Sets the visible row limit           |
| `add(label, value, meta?)` | see below       | Adds an option                       |
| `separator(label?)`        | `label: string` | Adds a non-selectable separator line |

### add() meta

| Property   | Type            | Description                                            |
| ---------- | --------------- | ------------------------------------------------------ |
| `desc`     | `string`        | Description shown after the label (single-column only) |
| `icon`     | `string`        | Custom icon replacing the default circle               |
| `color`    | `ColorResolver` | Custom label colorizer (e.g. `c.redBold`)              |
| `disabled` | `boolean`       | Skips the option during navigation                     |

## run()

```ts
run(): Promise<ValueType>
```

Starts the prompt. **Returns:** the `value` of the chosen option.

**Throws:** `Error` when no options were added.

## Types

### SelectOption\<ValueType\>

| Property      | Type             | Description      |
| ------------- | ---------------- | ---------------- |
| `label`       | `string`         | Display label    |
| `value`       | `ValueType`      | Returned value   |
| `description` | `string?`        | Side description |
| `icon`        | `string?`        | Custom icon      |
| `color`       | `ColorResolver?` | Custom colorizer |
| `disabled`    | `boolean?`       | Not selectable   |

### ColorResolver

```ts
type ColorResolver = (text: string) => string;
```

Any function that styles a string — every [`c`](core.md#c) helper qualifies.

## Example

A 3-column grid with a paginated long list:

```ts
import { Select, c } from "@rilaptra/tui";

const manager = await new Select<string>()
  .title("Pick a package manager")
  .columns(3)
  .pageSize(4)
  .add("npm", "npm")
  .add("yarn", "yarn")
  .add("pnpm", "pnpm")
  .add("bun", "bun", { color: c.boldWhite })
  .add("deno", "deno")
  .add("volta", "volta")
  .run();
```
