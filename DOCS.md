# API Documentation

Welcome to the `@rilaptra/tui` API documentation. This page explains the core
concepts shared by every component and serves as the index into the
per-component reference pages.

**Jump to a component:**

- [core](docs/components/core.md) — `ANSI`, `c`, `KeyPress`, `useInput`, `write`
- [Confirm](docs/components/Confirm.md) — Yes/No confirmation toggle
- [TextPrompt](docs/components/TextPrompt.md) — validated text input
- [Select](docs/components/Select.md) — single-select menu
- [MultiSelect](docs/components/MultiSelect.md) — multi-select checklist
- [AutoComplete](docs/components/AutoComplete.md) — token-aware autocomplete
- [TreeSelect](docs/components/TreeSelect.md) — directory tree browser
- [CommandPalette](docs/components/CommandPalette.md) — fuzzy command launcher
- [Editor](docs/components/Editor.md) — full-screen text editor
- [SpinNumber](docs/components/SpinNumber.md) — numeric stepper
- [ProgressBar](docs/components/ProgressBar.md) — progress bar
- [Notification](docs/components/Notification.md) — native OS notifications

**Other pages:**

- [docs/examples.md](docs/examples.md) — guide to the example gallery

---

## Installation

```bash
bun add @rilaptra/tui
```

All exports live on the package root:

```ts
import { Select, ToastBuilder, c, type KeyPress } from "@rilaptra/tui";
```

## Core concepts

### Component lifecycle

Most components follow the same three-phase lifecycle:

```ts
const result = await new SomeComponent(config)
  .optionalBuilderMethod(...)
  .run();
```

1. **Construction** — pass a config object (or use the fluent builder
   methods where available).
2. **`run()`** — takes over the terminal: enables raw mode, hides the
   cursor, renders the initial frame, and returns a promise.
3. **Resolution** — an awaited promise resolves with the user's answer
   (`string`, `number`, `boolean`, arrays, or `null` when cancelled).
   The terminal is fully restored before the promise resolves.

`Ctrl+C` aborts the process from inside any prompt; `Escape` cancels
(components that support it) and resolves to `null`.

### Rendering model

Components draw with raw ANSI escape sequences and redraw in place by
moving the cursor up N lines and clearing down (`\x1B[NA` + `\x1B[J`) or by
clearing the current line (`\x1B[2K\r`). Viewports render a **fixed number
of rows** on every frame so the output height never changes between
renders — this is what prevents flicker and layout glitches.

### Keyboard input

Two input mechanisms coexist:

- **`useInput`** (from `core`) — reads raw stdin data chunks and decodes
  them into normalized [`KeyPress`](docs/components/core.md#keypress)
  events (`name`, `ctrl`, `meta`, `sequence`). Used by `Confirm` and
  `TreeSelect`.
- **`node:readline` keypress events** — Bun's implementation of
  `emitKeypressEvents`, used by the remaining components.

Both normalize keys to the same logical names: `up`, `down`, `left`,
`right`, `return`, `escape`, `space`, `tab`, `backspace`, `home`, `end`,
`pageup`, `pagedown`.

### Colors and styling

The [`c`](docs/components/core.md#c) object contains ~25 string colorizers
(`cyan`, `green`, `bold`, `dim`, `gray`, `bgBlackCyan`, ...) with the
uniform signature `(text: string) => string`, so they compose freely and
can be passed as callbacks (see the `color` option of
[`SelectOption`](docs/components/Select.md#selectoption)).

Base colors are backed by Bun's native color engine; the rest use literal
escape codes for deterministic output.

### Notifications

[`Notification`](docs/components/Notification.md) sends native OS
notifications — the full Windows Toast API via PowerShell, macOS
notification center via `osascript`, and Linux `notify-send`.
[`ToastBuilder`](docs/components/Notification.md#toastbuilder) is the fluent
front-end. Windows supports the richest feature set: interactive buttons,
embedded progress bars with **tag-based in-place updates**, hero/circular/
inline images, headers, scenarios, and 25+ sounds.

## TypeScript

The package ships its own type declarations (`dist/index.d.ts`). Every
exported class, interface, type, method, and property carries JSDoc with
`@param`/`@returns` and usage examples — your editor's hover documentation
is first-class.

## Versioning

`@rilaptra/tui` follows [Semantic Versioning](https://semver.org/). See
[CHANGELOG.md](CHANGELOG.md) for release notes.
