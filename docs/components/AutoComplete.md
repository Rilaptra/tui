# AutoComplete

> [Back to API index](../../DOCS.md)

An interactive text input with live, token-aware autocompletion. The input
line is split into tokens by a separator; the token under the cursor is
underlined and passed to your suggestion provider on every keystroke.
Suggestions render below the input with scroll support, match highlighting,
and a position indicator for long lists.

```ts
import { AutoComplete } from "@rilaptra/tui";

const framework = await new AutoComplete({
  title: "Framework:",
  selectMode: true,
  suggest: (token) =>
    ["astro", "next", "nuxt", "remix", "sveltekit"].filter((f) =>
      f.startsWith(token.toLowerCase()),
    ),
}).run();
```

## Keyboard shortcuts

| Key              | Action                                                  |
| ---------------- | ------------------------------------------------------- |
| `Tab`            | Accept the highlighted suggestion into the active token |
| `Up` / `Down`    | Move the highlight (wraps around)                       |
| `Left` / `Right` | Move the cursor within the input                        |
| `Backspace`      | Delete before the cursor                                |
| `Enter`          | Confirm (see `selectMode`)                              |
| `Ctrl+C`         | Exit the process                                        |

## constructor

```ts
new AutoComplete(config: AutoCompleteConfig)
```

### AutoCompleteConfig

| Property       | Type                    | Required | Default | Description                                         |
| -------------- | ----------------------- | -------- | ------- | --------------------------------------------------- |
| `title`        | `string`                | ✔        | —       | Label before the input                              |
| `suggest`      | `AutoCompleteSuggester` | ✔        | —       | Suggestion provider                                 |
| `separator`    | `string \| RegExp`      | ✖        | `" "`   | Token boundary                                      |
| `limit`        | `number`                | ✖        | `10`    | Max rendered suggestions                            |
| `initialValue` | `string`                | ✖        | `""`    | Pre-filled input                                    |
| `selectMode`   | `boolean`               | ✖        | `false` | `Enter` picks the highlight instead of the raw text |

### The two Enter behaviors

- `selectMode: false` — command-line style. `Enter` confirms the text
  exactly as typed (typo included). Use for command inputs.
- `selectMode: true` — search-select style. `Enter` returns the highlighted
  suggestion, falling back to the raw text when the list is empty. Use for
  configuration editors.

## run()

```ts
run(): Promise<string>
```

**Returns:** the confirmed value per the `selectMode` rules above.

## Types

### AutoCompleteSuggester

```ts
type AutoCompleteSuggester = (
  token: string,
  fullInput: string,
) => Promise<string[]> | string[];
```

Called on every edit with the active token and the full input line. May be
asynchronous — while a query is in flight the previous suggestions stay
rendered.

## Example

Filesystem-aware suggestions with an async provider:

```ts
import { AutoComplete } from "@rilaptra/tui";
import { readdir } from "node:fs/promises";

const target = await new AutoComplete({
  title: "Open file:",
  separator: "/",
  selectMode: true,
  suggest: async (token) => {
    const dir = token.includes("/")
      ? token.slice(0, token.lastIndexOf("/") + 1) || "/"
      : ".";
    const entries = await readdir(dir, { withFileTypes: true });
    return entries.map((e) => dir + e.name).slice(0, 10);
  },
}).run();
```
