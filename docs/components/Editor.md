# Editor

> [Back to API index](../../DOCS.md)

A full-screen, multi-line text editor for the terminal — a miniature
Vim/Notepad hybrid. Renders in the alternate screen buffer with a header
bar, numbered gutter, status bar (`NORMAL`, `Ln/Col`), and a shortcut bar.
Survives terminal resizes without reflow artifacts.

```ts
import { Editor } from "@rilaptra/tui";

const commitMessage = await new Editor({
  title: "COMMIT_EDITMSG",
  placeholder: "Describe your changes...",
}).run();
```

## Keyboard shortcuts

| Key                         | Action                                     |
| --------------------------- | ------------------------------------------ |
| Arrows / `Home` / `End`     | Move the cursor                            |
| `Ctrl` + `Left`/`Right`     | Move word-wise                             |
| `PageUp` / `PageDown`       | Move 10 lines                              |
| `Enter`                     | Split the line                             |
| `Tab`                       | Insert two spaces                          |
| `Backspace`                 | Delete backwards (joins lines at column 0) |
| `Ctrl+W` / `Ctrl+Backspace` | Delete the word before the cursor          |
| `Delete`                    | Delete forwards (joins lines at line end)  |
| `Ctrl+Z` / `Ctrl+Y`         | Undo / redo                                |
| `Ctrl+S`                    | Save and return the content                |
| `Ctrl+C`                    | Exit the process                           |

## constructor

```ts
new Editor(config: EditorConfig)
```

### EditorConfig

| Property       | Type     | Required | Default | Description                             |
| -------------- | -------- | -------- | ------- | --------------------------------------- |
| `title`        | `string` | ✔        | —       | Header bar title                        |
| `initialValue` | `string` | ✖        | —       | Initial content (split on `\n`)         |
| `placeholder`  | `string` | ✖        | —       | Shown when the buffer is one empty line |

## run()

```ts
run(): Promise<string>
```

Takes over the whole screen. **Returns:** the buffer content joined by
newlines when the user presses `Ctrl+S`. The alternate buffer is exited and
the terminal fully restored.

## Notes

- **Undo history** keeps up to 50 snapshots, debounced at 300 ms, with
  redo support.
- **Auto-wrap is disabled** (`\x1B[?7l`) while the editor runs and
  re-enabled on exit — this is what prevents resize ghosting.
- The viewport scrolls both horizontally and vertically to keep the cursor
  visible.

## Example

Editing an existing config file's contents:

```ts
import { Editor } from "@rilaptra/tui";
import { readFileSync, writeFileSync } from "node:fs";

const path = "prompter.config.json";
const edited = await new Editor({
  title: path,
  initialValue: readFileSync(path, "utf8"),
}).run();

writeFileSync(path, edited);
console.log("Saved!");
```
