# Contributing to @rilaptra/tui

Thanks for your interest in improving `@rilaptra/tui`! This document covers
the development workflow, code conventions, and the release process.

## Getting started

```bash
git clone https://github.com/Rilaptra/tui.git
cd tui
bun install
bun test          # run the test suite
bun run example   # poke at the components interactively
```

## Development commands

| Command | Description |
| --- | --- |
| `bun run typecheck` | TypeScript check (`tsc --noEmit`) |
| `bun run test` | Run the `bun:test` suite |
| `bun run build` | Emit `dist/` (JS + `.d.ts`) via `tsc` |
| `bun run example` | Interactive example gallery |
| `bun run assets` | Regenerate the example PNG assets |

## Code conventions

- **Zero runtime dependencies.** Everything is built on Bun APIs
  (`Bun.color`, `Bun.stringWidth`, `Bun.spawn`) and Node builtins
  (`node:readline`, `node:fs`, `node:path`). Do not add npm dependencies.
- **Bun-only.** The package targets Bun ≥ 1.1.0 and does not need to run
  on Node.js.
- **JSDoc everything exported.** Every class, interface, type, method, and
  property carries English JSDoc with `@param` / `@returns` and, where
  helpful, `@example`. Hover documentation is part of the API surface.
- **Stable render heights.** Components must render a fixed number of rows
  per frame so redraws never flicker — follow the existing viewport
  patterns.
- **Comments in English.**

## Pull requests

1. Fork / branch from `main`.
2. Make your change — include tests and JSDoc.
3. Ensure `bun run typecheck` and `bun test` pass.
4. Update `docs/` and `CHANGELOG.md` if you changed behavior or added APIs.
5. Open a PR describing **what** changed and **why**.

## Testing notes

Interactive components render to a live TTY and read raw stdin, which test
runners cannot drive; unit tests therefore cover the pure logic
(configuration builders, guards, formatters, color helpers). When changing
rendering or input handling, exercise the relevant example manually:

```bash
bun run example select        # etc.
```

## Releasing & publishing

Publishing is maintained by the owner. Steps for reference:

```bash
bun run build                   # produces dist/
bun test                        # green?
npm publish --access public     # scoped packages need --access public
```

> `--access public` is required on the **first** publish of a scoped
> package (`@rilaptra/*`); otherwise npm treats it as restricted. It can be
> omitted once `"publishConfig": { "access": "public" }` is set or after
> the first release.

Tag releases (`v1.2.3`) and add a `CHANGELOG.md` entry for every release.
