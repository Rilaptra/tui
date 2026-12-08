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

| Command              | Description                           |
| -------------------- | ------------------------------------- |
| `bun run lint`       | Lint + auto-fix with Biome            |
| `bun run lint:check` | Lint without fixing (what CI runs)    |
| `bun run typecheck`  | TypeScript check (`tsc --noEmit`)     |
| `bun run test`       | Run the `bun:test` suite              |
| `bun run build`      | Emit `dist/` (JS + `.d.ts`) via `tsc` |
| `bun run example`    | Interactive example gallery           |
| `bun run assets`     | Regenerate the example PNG assets     |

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

Releases are fully automated via GitHub Actions:

1. **CI** ([ci.yml](.github/workflows/ci.yml)) runs Biome lint, `tsc`
   typecheck, tests, and the build on every push to `main` and every PR.
2. **Release** ([release.yml](.github/workflows/release.yml)) triggers on
   pushes to `main`. When the `version` in `package.json` does not have a
   matching `vX.Y.Z` tag yet, it:
   - re-runs the quality gates,
   - creates the tag and a GitHub Release (notes pulled from
     `CHANGELOG.md`),
   - publishes the package to **npmjs.org**,
   - publishes the package to **GitHub Packages** (which makes it appear in
     the repository's _Packages_ sidebar).

So cutting a release is:

```bash
# 1. bump "version" in package.json
# 2. add a "## [X.Y.Z] — YYYY-MM-DD" section to CHANGELOG.md
# 3. commit and push to main — the workflow does the rest
```

### One-time setup: the `NPM_TOKEN` secret

The npmjs.org publish step requires an **automation** access token stored
as the `NPM_TOKEN` secret:

1. Create a token at <npmjs.com> → _Access Tokens_ → _Generate New Token_
   → **Automation** (bypasses 2FA prompts in CI).
2. Add it under the repository's _Settings → Secrets and variables →
   Actions → Repository secrets_ as `NPM_TOKEN`.

Without the secret, the workflow still creates tags/releases and publishes
to GitHub Packages, and prints a warning instead of failing.

### Installing from GitHub Packages

The npmjs.org version is canonical. If you specifically want the GitHub
Packages mirror, point the scope at it in your `.npmrc`:

```ini
@rilaptra:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```
