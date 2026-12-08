# MultiSelect

> [Back to API index](../../DOCS.md)

An interactive multi-select checklist. Toggle options with `Space`, enforce
a minimum selection count, and submit with `Enter`. Supports grid layouts,
pagination with a scrollbar indicator, pre-selected and disabled options.

```ts
import { MultiSelect } from "@rilaptra/tui";

const scopes = await new MultiSelect<string>()
  .title("Select commit scopes")
  .minSelect(1)
  .add("core", "core", { selected: true })
  .add("ui", "ui")
  .add("api", "api")
  .run();
```

## Keyboard shortcuts

| Key                              | Action                                 |
| -------------------------------- | -------------------------------------- |
| `Up` / `Down` / `Left` / `Right` | Move the focus                         |
| `PageUp` / `PageDown`            | Move one page                          |
| `Space`                          | Toggle the focused option              |
| `Enter`                          | Submit (validated against `minSelect`) |
| `Ctrl+C`                         | Exit the process                       |

## constructor

```ts
new MultiSelect<ValueType = string>(config?: MultiSelectConfig)
```

### MultiSelectConfig

| Property        | Type      | Required | Default | Description                           |
| --------------- | --------- | -------- | ------- | ------------------------------------- |
| `title`         | `string`  | ✖        | —       | The question above the list           |
| `columns`       | `number`  | ✖        | `1`     | Grid column count                     |
| `clearOnSubmit` | `boolean` | ✖        | `true`  | Clear the list after submission       |
| `pageSize`      | `number`  | ✖        | `7`     | Visible rows before pagination        |
| `minSelect`     | `number`  | ✖        | `0`     | Minimum selections required to submit |

## Builder methods

| Method                     | Parameters      | Description                      |
| -------------------------- | --------------- | -------------------------------- |
| `title(text)`              | `text: string`  | Sets the title                   |
| `columns(count)`           | `count: number` | Sets the grid column count       |
| `pageSize(count)`          | `count: number` | Sets the visible row limit       |
| `minSelect(count)`         | `count: number` | Sets the minimum selection count |
| `add(label, value, meta?)` | see below       | Adds an option                   |

### add() meta

| Property   | Type      | Description                       |
| ---------- | --------- | --------------------------------- |
| `desc`     | `string`  | Description shown after the label |
| `disabled` | `boolean` | Option cannot be toggled          |
| `selected` | `boolean` | Option starts checked             |

## run()

```ts
run(): Promise<ValueType[]>
```

Starts the prompt. **Returns:** the values of every checked option, in menu
order (empty array when nothing is selected).

**Throws:** `Error` when no options were added.

## Types

### MultiSelectOption\<ValueType\>

| Property      | Type        | Description                          |
| ------------- | ----------- | ------------------------------------ |
| `label`       | `string`    | Display label                        |
| `value`       | `ValueType` | Included in the result when selected |
| `description` | `string?`   | Side description                     |
| `disabled`    | `boolean?`  | Not toggleable                       |

## Example

Feature picker with descriptions and a disabled controversial option:

```ts
import { MultiSelect, c } from "@rilaptra/tui";

const features = await new MultiSelect<string>()
  .title("Enable features")
  .minSelect(1)
  .add("TypeScript", "ts", { desc: "Strict mode", selected: true })
  .add("Tests", "tests", { desc: "bun:test" })
  .add("CI", "ci")
  .add("Pineapple", "pineapple", { desc: "You wish", disabled: true })
  .run();

console.log(`Enabled: ${c.green(features.join(", "))}`);
```
