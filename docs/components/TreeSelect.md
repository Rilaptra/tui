# TreeSelect

> [Back to API index](../../DOCS.md)

An interactive directory tree browser. Reads the filesystem lazily as you
expand nodes and renders an expandable/collapsible tree with vim-friendly
navigation and a live path preview in the footer.

```ts
import { TreeSelect } from "@rilaptra/tui";

const folder = await new TreeSelect({
  title: "Select a folder",
  onlyDirectories: true,
}).run();
```

## Keyboard shortcuts

| Key                       | Action                                               |
| ------------------------- | ---------------------------------------------------- |
| `Up` / `k` · `Down` / `j` | Move the cursor                                      |
| `Right` / `l`             | Expand the focused directory                         |
| `Left` / `h`              | Collapse, or jump to the parent                      |
| `Space`                   | Toggle selection (multi mode) or pick (single mode)  |
| `Enter`                   | Submit (multi) · toggle a dir / pick a file (single) |
| `Escape`                  | Cancel — resolves `null`                             |
| `Ctrl+C`                  | Exit the process                                     |

## constructor

```ts
new TreeSelect(config: TreeSelectConfig)
```

### TreeSelectConfig

| Property          | Type      | Required | Default         | Description                  |
| ----------------- | --------- | -------- | --------------- | ---------------------------- |
| `title`           | `string`  | ✔        | —               | Heading above the tree       |
| `rootDir`         | `string`  | ✖        | `process.cwd()` | Tree root                    |
| `maxDepth`        | `number`  | ✖        | `10`            | Maximum expansion depth      |
| `onlyDirectories` | `boolean` | ✖        | `false`         | Hide files entirely          |
| `multiSelect`     | `boolean` | ✖        | `false`         | Enable checkbox multi-select |

Hidden entries (dotfiles) are always filtered out.

## run()

```ts
run(): Promise<string | string[] | null>
```

**Returns:**

- single-select mode — the picked path, or `null` when cancelled;
- multi-select mode — an array of all checked paths (empty if none).

## Example

Multi-select files with a depth limit:

```ts
import { TreeSelect, c } from "@rilaptra/tui";

const files = await new TreeSelect({
  title: "Select files to digest",
  rootDir: process.cwd(),
  maxDepth: 3,
  multiSelect: true,
}).run();

for (const file of files as string[]) {
  console.log(c.green(file));
}
```
