# ProgressBar

> [Back to API index](../../DOCS.md)

A single-line, self-redrawing progress bar with three visual styles,
optional gradient fills, ETA estimation, and a completion summary.

```ts
import { ProgressBar } from "@rilaptra/tui";

const bar = new ProgressBar({ total: 100, title: "Downloading" });
bar.start();

for (let i = 0; i <= 100; i += 5) {
  await Bun.sleep(50);
  bar.update(i);
}

bar.stop("Download complete");
```

## constructor

```ts
new ProgressBar(config: ProgressBarConfig)
```

### ProgressBarConfig

| Property         | Type                            | Required | Default        | Description                                  |
| ---------------- | ------------------------------- | -------- | -------------- | -------------------------------------------- |
| `total`          | `number`                        | ✔        | —              | The value representing 100%                  |
| `width`          | `number`                        | ✖        | `30`           | Bar width in characters                      |
| `title`          | `string`                        | ✖        | `"Processing"` | Label before the bar                         |
| `style`          | `"solid" \| "blocks" \| "dots"` | ✖        | `"solid"`      | Bar fill characters (`───`, `▓░`, `●○`)      |
| `barColor`       | `string \| "gradient"`          | ✖        | `"cyan"`       | Any CSS color, or `"gradient"`               |
| `fillColor`      | `string`                        | ✖        | `"#3a3a3a"`    | Color of the unfilled portion                |
| `textColor`      | `string`                        | ✖        | `"#ffffff"`    | Color of title/count/percentage              |
| `showCount`      | `boolean`                       | ✖        | `true`         | Show `current/total`                         |
| `showPercentage` | `boolean`                       | ✖        | `true`         | Show the percentage                          |
| `showETA`        | `boolean`                       | ✖        | `true`         | Show elapsed/ETA                             |
| `gradientStart`  | `string`                        | ✖        | `"#ff520d"`    | Gradient start (with `barColor: "gradient"`) |
| `gradientEnd`    | `string`                        | ✖        | `"#ffd900"`    | Gradient end                                 |

## Methods

| Method      | Signature                                         | Description                                               |
| ----------- | ------------------------------------------------- | --------------------------------------------------------- |
| `start`     | `start(): void`                                   | Renders the bar at 0%                                     |
| `update`    | `update(current: number): void`                   | Sets the progress (clamped to `total`)                    |
| `increment` | `increment(amount?: number): void`                | Advances by `amount` (default `1`)                        |
| `stop`      | `stop(message?: string, success?: boolean): void` | Completes the bar and optionally prints a `✔`/`✖` summary |

## Example

Gradient-filled deploy bar:

```ts
import { ProgressBar } from "@rilaptra/tui";

const steps = ["build", "test", "package", "upload", "verify"];
const bar = new ProgressBar({
  total: steps.length,
  title: "Deploying",
  style: "blocks",
  barColor: "gradient",
  gradientStart: "#ff520d",
  gradientEnd: "#ffd900",
});

bar.start();
for (let i = 0; i < steps.length; i++) {
  await Bun.sleep(500); // ...do the step...
  bar.increment();
}
bar.stop("Deployed to production 🚀");
```
