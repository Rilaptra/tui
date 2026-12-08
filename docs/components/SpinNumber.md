# SpinNumber

> [Back to API index](../../DOCS.md)

An interactive numeric spinner (stepper). Spin the value with the arrow
keys or type digits directly — the typed buffer is validated (one leading
minus, one dot) and clamped to `[min, max]` on commit.

```ts
import { SpinNumber } from "@rilaptra/tui";

const timeout = await new SpinNumber({
  title: "Timeout:",
  min: 100,
  max: 5000,
  step: 100,
  initial: 1000,
  unit: "ms",
}).run();
```

## Keyboard shortcuts

| Key              | Action                             |
| ---------------- | ---------------------------------- |
| `Up` / `Right`   | Increment by `step`                |
| `Down` / `Left`  | Decrement by `step`                |
| `Shift` + Arrows | Increment/decrement by `step × 10` |
| `0-9` `-` `.`    | Start/continue manual typing       |
| `Backspace`      | Trim the typed buffer              |
| `Enter`          | Commit and resolve                 |
| `Ctrl+C`         | Exit the process                   |

The `❮`/`❯` indicators dim when the value is at (or beyond reach of) the
bounds; while typing, the last committed value dims and the buffer shows in
yellow.

## constructor

```ts
new SpinNumber(config: SpinConfig)
```

### SpinConfig

| Property  | Type     | Required | Default    | Description                                |
| --------- | -------- | -------- | ---------- | ------------------------------------------ |
| `title`   | `string` | ✔        | —          | Label before the value                     |
| `min`     | `number` | ✖        | —          | Lowest allowed value                       |
| `max`     | `number` | ✖        | —          | Highest allowed value                      |
| `step`    | `number` | ✖        | `1`        | Step per arrow press                       |
| `initial` | `number` | ✖        | `min ?? 0` | Starting value                             |
| `unit`    | `string` | ✖        | —          | Suffix shown after the value (e.g. `"ms"`) |

## run()

```ts
run(): Promise<number>
```

**Returns:** the committed value, clamped to `[min, max]`.

## Example

Percentage picker with 10x shift acceleration:

```ts
import { SpinNumber } from "@rilaptra/tui";

const quality = await new SpinNumber({
  title: "JPEG quality:",
  min: 0,
  max: 100,
  step: 1,
  initial: 80,
  unit: "%",
}).run();
```
