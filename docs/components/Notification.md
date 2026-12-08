# Notification

> [Back to API index](../../DOCS.md)

Cross-platform, native OS notifications: **Windows** toasts (full Toast API
via PowerShell), **macOS** notification center (`osascript`), and **Linux**
`notify-send`.

Windows gets the richest feature set — interactive buttons, embedded
progress bars, hero/circular/inline images, headers, scenarios, 25+
sounds, and **tag-based in-place updates**. macOS and Linux support the
common subset (title, message, subtitle, sound, icon, urgency). Errors are
caught and logged, never thrown — a failed notification cannot crash your
app.

```ts
import { Notification, ToastBuilder } from "@rilaptra/tui";

// Quick one-liner:
await Notification.show("Build succeeded ✅");

// Fluent, full-featured:
await ToastBuilder.create("42 files compiled in 1.2s")
  .setTitle("Build succeeded")
  .setAppName("My Build Tool")
  .setSound("Default")
  .show();
```

## Notification

### Notification.show()

```ts
static show(config: ToastConfig | string): Promise<void>
```

| Parameter | Type                    | Description                                        |
| --------- | ----------------------- | -------------------------------------------------- |
| `config`  | `ToastConfig \| string` | Full config, or a plain string used as the message |

Dispatches the notification to the OS. On Windows this awaits the
PowerShell helper; elsewhere it resolves right after spawning the
notifier. The first Windows send registers an AppUserModelID under the
current user so toasts carry your app name.

### ToastConfig

| Property   | Type                | Default          | Description                                                |
| ---------- | ------------------- | ---------------- | ---------------------------------------------------------- |
| `message`  | `string`            | — _(required)_   | Body message                                               |
| `title`    | `string`            | `"Notification"` | Title                                                      |
| `tag`      | `string`            | —                | Stable id — re-sends with the same tag **update in place** |
| `subtitle` | `string`            | —                | Attribution text at the bottom of the toast                |
| `appName`  | `string`            | `"Bun TUI"`      | Sender name / Windows AppUserModelID                       |
| `duration` | `"short" \| "long"` | `"short"`        | Time on screen (forced `long` with progress/alarm/call)    |
| `sound`    | `ToastSound`        | scenario-based   | Sound, or `null` for silent                                |
| `scenario` | `ToastScenario`     | —                | `reminder` / `alarm` / `incomingCall` / `urgent`           |
| `images`   | `ToastImage[]`      | —                | Embedded images                                            |
| `actions`  | `ToastAction[]`     | —                | Buttons / context-menu actions (max 5 on Windows)          |
| `progress` | `ToastProgress`     | —                | Embedded progress bar                                      |
| `header`   | `ToastHeader`       | —                | Stack-grouping header                                      |
| `launch`   | `string`            | —                | URI opened when the toast body is clicked                  |

### Type reference

#### ToastSound

`"Default" | "IM" | "Mail" | "Reminder" | "SMS" | "Alarm" | "Alarm2"–"Alarm10" | "Call" | "Call2"–"Call10" | null`

Windows maps these directly to `ms-winsoundevent` values; macOS/Linux map
a subset to system sounds. `null` is silent.

#### ToastScenario

| Value            | Behavior                           |
| ---------------- | ---------------------------------- |
| `"reminder"`     | Stays on screen until dismissed    |
| `"alarm"`        | Looping alarm sound, long duration |
| `"incomingCall"` | Looping ring sound, long duration  |
| `"urgent"`       | Critical urgency on Linux          |

#### ToastImage

| Property    | Type                                      | Description                                                      |
| ----------- | ----------------------------------------- | ---------------------------------------------------------------- |
| `src`       | `string`                                  | `http(s)://` URL or absolute path (auto-converted to `file:///`) |
| `alt`       | `string?`                                 | Alt text                                                         |
| `placement` | `"appLogoOverride" \| "hero" \| "inline"` | Where the image sits                                             |
| `hintCrop`  | `"circle"?`                               | Circle-crop (appLogoOverride only)                               |

#### ToastAction

| Property         | Type                                         | Description                              |
| ---------------- | -------------------------------------------- | ---------------------------------------- |
| `label`          | `string`                                     | Button label                             |
| `url`            | `string`                                     | URI opened on activation                 |
| `activationType` | `"foreground" \| "background" \| "protocol"` | Default `"protocol"` — any URI scheme    |
| `placement`      | `"contextMenu"?`                             | Hides the action in the right-click menu |
| `imageUri`       | `string?`                                    | Button icon                              |
| `buttonStyle`    | `"Success" \| "Critical"`                    | Green / red button (Windows)             |
| `toolTip`        | `string?`                                    | Hover tooltip                            |

#### ToastProgress

| Property              | Type                        | Description                                 |
| --------------------- | --------------------------- | ------------------------------------------- |
| `status`              | `string`                    | Status line below the bar                   |
| `value`               | `number \| "indeterminate"` | `[0, 1]` or animated                        |
| `title`               | `string?`                   | Label above the bar                         |
| `valueStringOverride` | `string?`                   | Custom value label (e.g. `"4 MB of 10 MB"`) |

## ToastBuilder

The fluent front-end for `ToastConfig`. Every method returns `this`, so
calls chain and terminate with `.show()`.

```ts
ToastBuilder.create(message?: string)
new ToastBuilder(message?: string)
```

| Method                                                     | Parameters          | Description                                                   |
| ---------------------------------------------------------- | ------------------- | ------------------------------------------------------------- |
| `create(message?)`                                         | `message: string`   | Static factory                                                |
| `setTitle(title)`                                          | `title: string`     | Sets the title                                                |
| `setMessage(message)`                                      | `message: string`   | Sets the body message                                         |
| `setSubtitle(subtitle)`                                    | `subtitle: string`  | Sets attribution text                                         |
| `setAppName(appName)`                                      | `appName: string`   | Sets the sender name                                          |
| `setDuration(duration)`                                    | `"short" \| "long"` | Time on screen                                                |
| `setSound(sound)`                                          | `ToastSound`        | Sound, or `null` for silent                                   |
| `setScenario(scenario)`                                    | `ToastScenario`     | Presentation scenario                                         |
| `addImage(src, placement?, hintCrop?)`                     | see ToastImage      | Adds an image (default placement `appLogoOverride`)           |
| `setProgress(status, value, title?, valueStringOverride?)` | see ToastProgress   | Sets/replaces the progress bar                                |
| `updateProgress(value, status?)`                           | see ToastProgress   | Updates bar value/status — **requires** a prior `setProgress` |
| `setHeader(id, title, argumentsStr)`                       | see config.header   | Sets the grouping header                                      |
| `addButton(label, url, opts?)`                             | `opts.buttonStyle?` | Adds a protocol button                                        |
| `addContextMenu(label, url)`                               | —                   | Adds a context-menu action                                    |
| `setTag(tag)`                                              | `tag: string`       | Enables in-place updates                                      |
| `show()`                                                   | —                   | Sends the notification                                        |

**Throws:** `show()` without a message, and `updateProgress()` before
`setProgress()`.

## Recipes

### Live progress updates (the killer feature)

Combine a stable `tag` with repeated `show()` calls — each send **replaces**
the existing toast instead of stacking:

```ts
const toast = ToastBuilder.create("Starting download...")
  .setTitle("Downloading assets")
  .setAppName("Installer")
  .setTag("download-progress") // ← the magic
  .setProgress("Connecting...", 0, "assets.zip", "0 MB of 50 MB");

await toast.show();

for (let step = 1; step <= 25; step++) {
  await Bun.sleep(300);
  toast.updateProgress(step / 25);
  await toast.show(); // updates the same toast in place
}

toast.updateProgress(1, "Download complete ✔");
await toast.show();
```

### Interactive buttons

```ts
await ToastBuilder.create("main → feature/tui has 1 conflict")
  .setTitle("Merge conflict detected")
  .setSound("IM")
  .addButton("View changes", "https://github.com/Rilaptra/tui", {
    buttonStyle: "Success",
  })
  .addButton("Dismiss", "https://example.com/dismiss", {
    buttonStyle: "Critical",
  })
  .addContextMenu("Mute repo", "https://example.com/mute")
  .show();
```

### Images

```ts
await ToastBuilder.create("Version 1.0.0 shipped.")
  .setTitle("@rilaptra/tui release")
  .addImage("C:\\assets\\hero.png", "hero") // wide banner
  .addImage("C:\\assets\\logo.png", "appLogoOverride", "circle") // icon
  .addImage("https://example.com/shot.png", "inline") // in the body
  .show();
```

### Alarm

```ts
await ToastBuilder.create("WAKE UP! Build is broken on main!")
  .setTitle("🚨 CI Alarm")
  .setScenario("alarm") // looping sound + long duration
  .show();
```

> Try all of these live: `bun run example notification` runs a scenario
> menu covering every feature described above.
