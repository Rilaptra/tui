# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] — 2026-08-16

Initial release — extracted from
[digester](https://github.com/Rilaptra/digester)'s `src/utils/tui/` into a
standalone, zero-dependency package.

### Added

- **Components** (12 modules):
  - `Confirm` — Yes/No confirmation toggle.
  - `TextPrompt` — validated text input with password masking.
  - `Select` — single-select with grids, pagination, separators.
  - `MultiSelect` — checklist with min-selection validation.
  - `AutoComplete` — token-aware input with live suggestions.
  - `TreeSelect` — directory tree browser (`onlyDirectories` and
    `maxDepth` options now fully implemented).
  - `CommandPalette` — full-screen fuzzy command launcher.
  - `Editor` — full-screen multi-line editor with undo/redo.
  - `SpinNumber` — numeric stepper with manual typing.
  - `ProgressBar` — styled bar with gradients and ETA.
  - `Notification` / `ToastBuilder` — native cross-platform notifications
    (full Windows Toast API incl. buttons, progress, images, headers,
    scenarios, tag-based in-place updates).
  - `core` — `ANSI`, `c`, `KeyPress`, `useInput`, `write`.
- **Zero-dependency** — replaced all `chalk` usage with the native `c`
  color helpers; `Bun.color`/`Bun.spawn` power colors and notifications.
- **Examples** — interactive gallery (`bun run example`) plus per-component
  demos, including a ten-scenario notification showcase.
- **Tests** — `bun:test` suites for core helpers, `ToastBuilder`, and
  `ProgressBar`.
- **Docs** — README, structured API reference (DOCS.md +
  `docs/components/`), examples guide, CHANGELOG, CONTRIBUTING.

[1.0.0]: https://github.com/Rilaptra/tui/releases/tag/v1.0.0
