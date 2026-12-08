# Examples Guide

Every `@rilaptra/tui` component ships with a runnable example. This guide
explains how to run them and what each one demonstrates.

## The example gallery

```bash
bun run example
```

Opens an **interactive menu** (built with the library's own `Select`
component) listing every demo. Pick one, play with it, and you return to
the menu afterwards.

You can also jump straight to one or more demos by name:

```bash
bun run example notification    # one demo
bun run example select editor   # several demos in sequence
```

## Per-component commands

| Command                           | Component        | What the demo shows                                                     |
| --------------------------------- | ---------------- | ----------------------------------------------------------------------- |
| `bun run example:confirm`         | `Confirm`        | Toggling with arrows/Tab/y/n, safe defaults                             |
| `bun run example:text-prompt`     | `TextPrompt`     | Validation errors, semver + password prompts                            |
| `bun run example:select`          | `Select`         | Descriptions, icons, custom colors, separators, 3-column paginated grid |
| `bun run example:multi-select`    | `MultiSelect`    | min-select validation, pre-selection, disabled options, grid mode       |
| `bun run example:autocomplete`    | `AutoComplete`   | Both `selectMode` behaviors, async suggesters                           |
| `bun run example:tree-select`     | `TreeSelect`     | Directory-only mode, multi-select with checkboxes, depth limit          |
| `bun run example:command-palette` | `CommandPalette` | Full-screen fuzzy filtering, descriptions, cancel                       |
| `bun run example:editor`          | `Editor`         | Alternate buffer editing, undo/redo, word deletion, save                |
| `bun run example:spin-number`     | `SpinNumber`     | Bounds, units, Shift acceleration, manual typing                        |
| `bun run example:progress-bar`    | `ProgressBar`    | All three styles, gradient fill, ETA, failure summary                   |
| `bun run example:notification`    | `Notification`   | **The full toast showcase** — see below                                 |

Each example file under [`examples/`](../examples/) is also directly
runnable: `bun run examples/select.ts`.

## The notification showcase

`bun run example notification` opens a scenario menu covering every
notification capability:

| #   | Scenario               | Demonstrates                                                                         |
| --- | ---------------------- | ------------------------------------------------------------------------------------ |
| 1   | Quick one-liner        | `Notification.show("string")`                                                        |
| 2   | Full configuration     | title, subtitle (attribution), appName, long duration, sound                         |
| 3   | Buttons & context menu | `Success`/`Critical` button styles, right-click actions                              |
| 4   | Live progress updates  | `setTag()` + `updateProgress()` + repeated `show()` — the toast updates **in place** |
| 5   | Alarm & incoming call  | `reminder`, `alarm` (looping sound), `incomingCall` scenarios                        |
| 6   | Image placements       | hero banner, circular `appLogoOverride`, inline image                                |
| 7   | Header grouping        | Three toasts collapsing into one stack                                               |
| 8   | Silent notification    | `setSound(null)`                                                                     |
| 9   | Sound gallery          | A tour of built-in sounds                                                            |
| 10  | Protocol launch        | A clickable toast that opens a URL                                                   |

Scenarios 3–7, and 10 exercise Windows-only features; on macOS/Linux they
degrade gracefully to the platform subset.

### Demo assets

Scenarios that embed images use locally generated PNGs from
`examples/assets/` (no network needed). Regenerate them any time:

```bash
bun run assets
```

The generator ([`scripts/generate-assets.ts`](../scripts/generate-assets.ts))
is itself a dependency-free PNG encoder built on `node:zlib` — feel free to
poke at it.

## Reading the examples as documentation

Every example doubles as a cookbook: each one stays small enough to read
top-to-bottom and shows the recommended construction pattern for its
component (constructor config vs. builder methods, result handling,
cancel handling). Start from the file closest to what you want to build
and copy from there.
