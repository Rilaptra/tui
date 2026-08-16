/**
 * Example — Notification: the full native toast showcase.
 *
 * A scenario menu covering (nearly) every capability of ToastBuilder /
 * Notification: quick sends, full configuration, interactive buttons,
 * live in-place progress updates via tags, alarm & incoming-call scenarios,
 * image placements, header grouping, silent mode, the sound gallery, and
 * protocol launches.
 *
 * Run directly:  bun run examples/notification.ts
 * Run via menu:  bun run example
 */
import { join } from "node:path";
import { c, Notification, Select, ToastBuilder } from "../src/index";

const ASSETS = join(import.meta.dir, "assets");

/** Prints a dim explanation header before a scenario runs. */
function explain(text: string): void {
  console.log(`\n${c.bold(c.cyan("▶ " + text))}`);
}

// ─────────────────────────────────────────────────────────────────────────
// Scenario 1 — Quick one-liner
// ─────────────────────────────────────────────────────────────────────────
async function quickSend(): Promise<void> {
  explain("Quick one-liner — Notification.show accepts a plain string.");
  console.log(c.dim("  No config needed for simple pings.\n"));

  await Notification.show("Build succeeded ✅");
}

// ─────────────────────────────────────────────────────────────────────────
// Scenario 2 — Full configuration
// ─────────────────────────────────────────────────────────────────────────
async function fullConfig(): Promise<void> {
  explain("Full configuration — title, subtitle, app name, duration, sound.");
  console.log(c.dim('  The "subtitle" is rendered as attribution text at the'));
  console.log(
    c.dim("  bottom of the toast; appName controls the sender name.\n"),
  );

  await ToastBuilder.create("3 files changed, 42 insertions, 0 deletions")
    .setTitle("Pull request merged")
    .setSubtitle("via @rilaptra/tui")
    .setAppName("Git Notifier")
    .setDuration("long")
    .setSound("Default")
    .show();
}

// ─────────────────────────────────────────────────────────────────────────
// Scenario 3 — Buttons & context menu
// ─────────────────────────────────────────────────────────────────────────
async function buttons(): Promise<void> {
  explain("Buttons — protocol actions, styled buttons, context menu.");
  console.log(c.dim("  'View changes' and 'Dismiss' are regular buttons; the"));
  console.log(
    c.dim("  Success/Critical styles color them green/red (Windows)."),
  );
  console.log(
    c.dim("  'Mute repo' is hidden in the toast's right-click menu.\n"),
  );

  await ToastBuilder.create("main → feature/tui-extract has 1 conflict")
    .setTitle("Merge conflict detected")
    .setAppName("Git Notifier")
    .setSound("IM")
    .addButton("View changes", "https://github.com/Rilaptra/tui", {
      buttonStyle: "Success",
    })
    .addButton("Dismiss", "https://example.com/dismiss", {
      buttonStyle: "Critical",
    })
    .addContextMenu("Mute repo", "https://example.com/mute")
    .show();
}

// ─────────────────────────────────────────────────────────────────────────
// Scenario 4 — Live progress (tag-based in-place updates)
// ─────────────────────────────────────────────────────────────────────────
async function liveProgress(): Promise<void> {
  explain("Live progress — the toast updates in place via a stable tag.");
  console.log(c.dim("  setTag() + repeated show() calls replace the existing"));
  console.log(
    c.dim("  toast instead of stacking new ones. Watch the bar move!\n"),
  );

  const toast = ToastBuilder.create("Starting download...")
    .setTitle("Downloading assets")
    .setAppName("Installer")
    .setSound(null)
    .setTag("download-progress")
    .setProgress("Connecting...", 0, "assets.zip", "0 MB of 50 MB");

  // Initial toast with 0% progress.
  await toast.show();

  // Drive the progress bar from 0 → 100 in 25 steps.
  for (let step = 1; step <= 25; step++) {
    await Bun.sleep(300);
    const mb = Math.round((step / 25) * 50);
    toast
      .updateProgress(step / 25, `Downloading assets.zip`)
      .setProgress(
        `Downloading assets.zip`,
        step / 25,
        "assets.zip",
        `${mb} MB of 50 MB`,
      );
    await toast.show();
  }

  // Final state — completed bar with a fresh status line.
  toast.updateProgress(1, "Download complete ✔");
  await toast.show();
}

// ─────────────────────────────────────────────────────────────────────────
// Scenario 5 — Alarm & incoming call scenarios
// ─────────────────────────────────────────────────────────────────────────
async function scenarios(): Promise<void> {
  explain("Scenarios — reminder, alarm, and incoming call.");
  console.log(c.dim("  alarm/incomingCall force a long duration and loop the"));
  console.log(c.dim("  sound until dismissed (Windows).\n"));

  await ToastBuilder.create("Stand up and stretch!")
    .setTitle("Health reminder")
    .setAppName("Health Bot")
    .setScenario("reminder")
    .setSound("Reminder")
    .show();

  await Bun.sleep(1000);

  await ToastBuilder.create("WAKE UP! Build is broken on main!")
    .setTitle("🚨 CI Alarm")
    .setAppName("CI Monitor")
    .setScenario("alarm")
    .show();

  await Bun.sleep(1000);

  await ToastBuilder.create("Rilaptra is calling...")
    .setTitle("Incoming call")
    .setAppName("Voice Chat")
    .setScenario("incomingCall")
    .show();
}

// ─────────────────────────────────────────────────────────────────────────
// Scenario 6 — Image placements
// ─────────────────────────────────────────────────────────────────────────
async function images(): Promise<void> {
  explain("Images — hero banner, circular app logo, and inline images.");
  console.log(c.dim("  hero → wide banner on top; appLogoOverride → the icon"));
  console.log(
    c.dim("  slot (croppable to a circle); inline → inside the body."),
  );
  console.log(c.dim("  Assets are generated locally by `bun run assets`.\n"));

  await ToastBuilder.create(
    "Version 1.0.0 shipped with 12 components and zero dependencies.",
  )
    .setTitle("@rilaptra/tui release")
    .setAppName("Release Bot")
    .addImage(join(ASSETS, "hero.png"), "hero")
    .addImage(join(ASSETS, "logo.png"), "appLogoOverride", "circle")
    .addImage(join(ASSETS, "inline.png"), "inline")
    .setSound("Mail")
    .show();
}

// ─────────────────────────────────────────────────────────────────────────
// Scenario 7 — Header grouping
// ─────────────────────────────────────────────────────────────────────────
async function headerGrouping(): Promise<void> {
  explain("Header grouping — related toasts collapse into one stack.");
  console.log(c.dim("  Three notifications sharing a header id will group"));
  console.log(
    c.dim("  into a 'N new notifications' stack in Action Center.\n"),
  );

  for (let i = 1; i <= 3; i++) {
    await ToastBuilder.create(`Review request #${i}: PR-${100 + i}`)
      .setTitle("New review request")
      .setAppName("Review Bot")
      .setHeader("reviews", "Code reviews", "https://github.com/pulls")
      .show();
    await Bun.sleep(400);
  }
}

// ─────────────────────────────────────────────────────────────────────────
// Scenario 8 — Silent notification
// ─────────────────────────────────────────────────────────────────────────
async function silent(): Promise<void> {
  explain("Silent notification — setSound(null) mutes everything.");
  console.log(c.dim("  Useful for passive status updates that must not"));
  console.log(c.dim("  interrupt the user.\n"));

  await ToastBuilder.create("Indexing complete. 1,337 files processed.")
    .setTitle("Background job")
    .setAppName("Indexer")
    .setSound(null)
    .setDuration("short")
    .show();
}

// ─────────────────────────────────────────────────────────────────────────
// Scenario 9 — Sound gallery
// ─────────────────────────────────────────────────────────────────────────
async function soundGallery(): Promise<void> {
  explain("Sound gallery — a tour of the built-in sounds.");
  console.log(c.dim("  Windows supports 25+ ms-winsoundevent values; other"));
  console.log(c.dim("  platforms map them to the closest system sound.\n"));

  const sounds = [
    "Default",
    "IM",
    "Mail",
    "Reminder",
    "SMS",
    "Alarm",
    "Call",
  ] as const;

  for (const sound of sounds) {
    console.log(c.dim(`  ♪ ${sound}...`));
    await ToastBuilder.create(`This is the "${sound}" sound.`)
      .setTitle("Sound gallery")
      .setAppName("Sound Tour")
      .setSound(sound)
      .show();
    await Bun.sleep(1200);
  }
}

// ─────────────────────────────────────────────────────────────────────────
// Scenario 10 — Protocol launch
// ─────────────────────────────────────────────────────────────────────────
async function launchProtocol(): Promise<void> {
  explain("Protocol launch — clicking the toast body opens a URL.");
  console.log(c.dim("  Click anywhere on this toast (not a button) and your"));
  console.log(c.dim("  browser opens the repository.\n"));

  await Notification.show({
    title: "Clickable toast",
    message: "Click me to open the repository in your browser!",
    appName: "Demo",
    sound: "Default",
    duration: "long",
    launch: "https://github.com/Rilaptra/tui",
  });
}

// ─────────────────────────────────────────────────────────────────────────
// Menu
// ─────────────────────────────────────────────────────────────────────────
type Scenario = { label: string; desc: string; fn: () => Promise<void> };

const SCENARIOS: Scenario[] = [
  {
    label: "Quick one-liner",
    desc: "Notification.show(string)",
    fn: quickSend,
  },
  {
    label: "Full configuration",
    desc: "title, subtitle, appName, duration, sound",
    fn: fullConfig,
  },
  {
    label: "Buttons & context menu",
    desc: "Success/Critical styles, right-click menu",
    fn: buttons,
  },
  {
    label: "Live progress updates",
    desc: "tag-based in-place toast updates",
    fn: liveProgress,
  },
  {
    label: "Alarm & incoming call",
    desc: "reminder / alarm / incomingCall scenarios",
    fn: scenarios,
  },
  {
    label: "Image placements",
    desc: "hero, circular logo, inline",
    fn: images,
  },
  {
    label: "Header grouping",
    desc: "collapse related toasts into a stack",
    fn: headerGrouping,
  },
  { label: "Silent notification", desc: "setSound(null)", fn: silent },
  { label: "Sound gallery", desc: "tour of built-in sounds", fn: soundGallery },
  {
    label: "Protocol launch",
    desc: "clickable toast that opens a URL",
    fn: launchProtocol,
  },
];

/**
 * Runs the interactive notification showcase (scenario menu loop).
 * Used by `examples/index.ts` when this demo is picked from the main menu.
 */
export async function run(): Promise<void> {
  await main();
}

async function main(): Promise<void> {
  console.log(c.bold("🔔 Notification showcase — @rilaptra/tui"));
  console.log(
    c.dim("  Native toasts on Windows (full Toast API), macOS, and Linux."),
  );
  console.log(c.dim("  Pick a scenario, watch your screen corners.\n"));

  while (true) {
    const picker = new Select<string>().title("Pick a notification scenario");
    for (const s of SCENARIOS) picker.add(s.label, s.label, { desc: s.desc });
    picker.add("Exit", "__exit__", { icon: "🚪" });

    const choice = await picker.run();
    if (choice === "__exit__") break;

    const scenario = SCENARIOS.find((s) => s.label === choice);
    if (scenario) {
      await scenario.fn();
      console.log(c.dim("\n  (sent — check your notifications)"));
    }
  }
}

if (import.meta.main) {
  await main();
}
