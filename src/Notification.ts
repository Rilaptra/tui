/**
 * Built-in notification sounds.
 *
 * On Windows these map directly to `ms-winsoundevent` values (full
 * autocomplete support in the toast XML); on macOS and Linux they are
 * mapped to the closest available system sound.
 *
 * `null` produces a silent notification.
 */
export type ToastSound =
  | "Default"
  | "IM"
  | "Mail"
  | "Reminder"
  | "SMS"
  | "Alarm"
  | "Alarm2"
  | "Alarm3"
  | "Alarm4"
  | "Alarm5"
  | "Alarm6"
  | "Alarm7"
  | "Alarm8"
  | "Alarm9"
  | "Alarm10"
  | "Call"
  | "Call2"
  | "Call3"
  | "Call4"
  | "Call5"
  | "Call6"
  | "Call7"
  | "Call8"
  | "Call9"
  | "Call10"
  | null; // null = silent

/**
 * A Windows toast scenario controlling the presentation behavior.
 *
 * - `"reminder"` — stays on screen until dismissed.
 * - `"alarm"` — looping alarm sound, long duration.
 * - `"incomingCall"` — looping ring sound, long duration.
 * - `"urgent"` — critical urgency on Linux, standard elsewhere.
 */
export type ToastScenario = "reminder" | "alarm" | "incomingCall" | "urgent";

/** Where an image is placed inside the toast. */
export type ToastImagePlacement = "appLogoOverride" | "hero" | "inline";

/** A colored button style (Windows only). */
export type ToastButtonStyle = "Success" | "Critical";

/**
 * An image embedded in a toast notification.
 */
export interface ToastImage {
  /**
   * The image source. Accepts `http(s)://` URLs or absolute Windows paths
   * (automatically converted to `file:///` URIs).
   */
  src: string;
  /** Optional alt text for accessibility. */
  alt?: string;
  /** Where the image is placed. Defaults to `"inline"`. */
  placement?: ToastImagePlacement;
  /** When `"circle"`, crops the image into a circle (appLogoOverride only). */
  hintCrop?: "circle";
}

/**
 * An interactive button or context-menu action attached to a toast.
 *
 * Actions use `protocol` activation by default, meaning clicking them opens
 * the given `url` — any URI scheme works, including `https://` and custom
 * application schemes.
 */
export interface ToastAction {
  /** The button label. */
  label: string;
  /** The URI opened when the action is activated. */
  url: string;
  /** The activation mechanism. Defaults to `"protocol"`. */
  activationType?: "foreground" | "background" | "protocol";
  /** When `"contextMenu"`, hides the action in the toast's context menu. */
  placement?: "contextMenu";
  /** Optional icon shown inside the button. */
  imageUri?: string;
  /** Optional colored button style (Windows only). */
  buttonStyle?: ToastButtonStyle;
  /** Optional tooltip shown on hover. */
  toolTip?: string;
}

/**
 * A progress bar embedded in a toast notification (Windows only).
 *
 * Combine with a stable {@link ToastConfig.tag} and repeated
 * {@link ToastBuilder.show} calls to update the toast in place.
 */
export interface ToastProgress {
  /** Optional label above the bar. */
  title?: string;
  /** The status line below the bar (e.g. `"Downloading..."`). */
  status: string;
  /** A number in `[0, 1]`, or `"indeterminate"` for an animated bar. */
  value: number | "indeterminate";
  /** Optional override for the rendered value label (e.g. `"4 MB of 10 MB"`). */
  valueStringOverride?: string;
}

/**
 * Full configuration for a toast notification.
 *
 * Passed directly to {@link Notification.show}, or built fluently with
 * {@link ToastBuilder}.
 */
export interface ToastConfig {
  /** The notification title. Defaults to a generic app title. */
  title?: string;
  /** The body message. Required. */
  message: string;
  /**
   * A stable identifier. Sending a new notification with the same tag
   * **updates** the existing toast in place instead of stacking a new one.
   */
  tag?: string;
  /** Attribution text rendered at the bottom of the toast. */
  subtitle?: string;
  /**
   * The application name shown as the toast's sender. Also used as the
   * Windows AppUserModelID, so notifications group nicely in Action Center.
   */
  appName?: string;
  /** How long the toast stays visible: `"short"` or `"long"`. */
  duration?: "short" | "long";
  /** The sound played when the toast appears. `null` for silent. */
  sound?: ToastSound;
  /** The presentation scenario (see {@link ToastScenario}). */
  scenario?: ToastScenario;
  /** Images embedded in the toast (see {@link ToastImage}). */
  images?: ToastImage[];
  /** Buttons and context-menu actions (max 5 on Windows). */
  actions?: ToastAction[];
  /** An embedded progress bar (see {@link ToastProgress}). */
  progress?: ToastProgress;
  /**
   * A header that groups this toast with related ones inside a stack
   * ("X new notifications" collapse in Action Center).
   */
  header?: {
    /** A stable identifier for the group. */
    id: string;
    /** The header title shown at the top of the stack. */
    title: string;
    /** Arguments passed on header activation. */
    arguments: string;
    activationType?: "foreground" | "protocol";
  };
  /** A URI opened when the toast body is clicked. */
  launch?: string;
}

/**
 * A fluent builder for toast notifications — the friendly way to construct
 * {@link ToastConfig} objects.
 *
 * Every `set*`/`add*` method returns the builder itself, so calls can be
 * chained and terminated with {@link ToastBuilder.show}.
 *
 * @example
 * ```ts
 * import { ToastBuilder } from "@rilaptra/tui";
 *
 * await ToastBuilder.create("Deploy finished")
 *   .setTitle("CI")
 *   .setAppName("My CI Tool")
 *   .setSound("Default")
 *   .addButton("View logs", "https://ci.example.com/logs")
 *   .show();
 * ```
 */
export class ToastBuilder {
  private config: ToastConfig;

  /**
   * Creates a new builder.
   *
   * @param message - The body message (may also be set later with
   *                  {@link ToastBuilder.setMessage}).
   */
  constructor(message?: string) {
    this.config = { message: message || "" };
  }

  /**
   * Creates a new builder — a slightly nicer entry point than `new`.
   *
   * @param message - The body message.
   * @returns A new {@link ToastBuilder} instance.
   */
  static create(message?: string): ToastBuilder {
    return new ToastBuilder(message);
  }

  /**
   * Sets the notification title.
   *
   * @param title - The title text.
   * @returns `this`, for method chaining.
   */
  setTitle(title: string): this {
    this.config.title = title;
    return this;
  }

  /**
   * Sets the body message.
   *
   * @param message - The message text.
   * @returns `this`, for method chaining.
   */
  setMessage(message: string): this {
    this.config.message = message;
    return this;
  }

  /**
   * Sets the attribution subtitle rendered at the bottom of the toast.
   *
   * @param subtitle - The subtitle text.
   * @returns `this`, for method chaining.
   */
  setSubtitle(subtitle: string): this {
    this.config.subtitle = subtitle;
    return this;
  }

  /**
   * Sets the application name used as the toast's sender (and as the
   * Windows AppUserModelID).
   *
   * @param appName - The application name.
   * @returns `this`, for method chaining.
   */
  setAppName(appName: string): this {
    this.config.appName = appName;
    return this;
  }

  /**
   * Sets how long the toast stays on screen.
   *
   * @param duration - `"short"` or `"long"`.
   * @returns `this`, for method chaining.
   */
  setDuration(duration: "short" | "long"): this {
    this.config.duration = duration;
    return this;
  }

  /**
   * Sets the notification sound.
   *
   * @param sound - One of the {@link ToastSound} values, or `null` for a
   *                silent notification.
   * @returns `this`, for method chaining.
   */
  setSound(sound: ToastSound): this {
    this.config.sound = sound;
    return this;
  }

  /**
   * Sets the presentation scenario (e.g. `"alarm"` for looping sound).
   *
   * @param scenario - One of the {@link ToastScenario} values.
   * @returns `this`, for method chaining.
   */
  setScenario(scenario: ToastScenario): this {
    this.config.scenario = scenario;
    return this;
  }

  /**
   * Adds an image to the toast.
   *
   * @param src - The image source: an `http(s)://` URL or an absolute path.
   * @param placement - Where the image is placed. Defaults to
   *                    `"appLogoOverride"` (the small icon slot).
   * @param hintCrop - Pass `"circle"` to crop app logos into circles.
   * @returns `this`, for method chaining.
   */
  addImage(
    src: string,
    placement: ToastImagePlacement = "appLogoOverride",
    hintCrop?: "circle",
  ): this {
    if (!this.config.images) this.config.images = [];
    this.config.images.push({ src, placement, hintCrop });
    return this;
  }

  /**
   * Sets (or replaces) the embedded progress bar.
   *
   * @param status - The status line (e.g. `"Downloading..."`).
   * @param value - A number in `[0, 1]`, or `"indeterminate"`.
   * @param title - Optional label above the bar.
   * @param valueStringOverride - Optional override for the value label.
   * @returns `this`, for method chaining.
   */
  setProgress(
    status: string,
    value: number | "indeterminate",
    title?: string,
    valueStringOverride?: string,
  ): this {
    this.config.progress = { status, value, title, valueStringOverride };
    return this;
  }

  /**
   * Sets a header that groups this toast with related ones when stacked.
   *
   * @param id - A stable group identifier.
   * @param title - The header title.
   * @param argumentsStr - Arguments passed on header activation.
   * @returns `this`, for method chaining.
   */
  setHeader(id: string, title: string, argumentsStr: string): this {
    this.config.header = { id, title, arguments: argumentsStr };
    return this;
  }

  /**
   * Adds a clickable button to the toast.
   *
   * @param label - The button label.
   * @param url - The URI opened on click.
   * @param opts - Optional extras (`buttonStyle`: `"Success"` or `"Critical"`).
   * @returns `this`, for method chaining.
   */
  addButton(
    label: string,
    url: string,
    opts?: { buttonStyle?: ToastButtonStyle },
  ): this {
    if (!this.config.actions) this.config.actions = [];
    this.config.actions.push({
      label,
      url,
      activationType: "protocol",
      buttonStyle: opts?.buttonStyle,
    });
    return this;
  }

  /**
   * Adds an action hidden in the toast's context menu (right-click).
   *
   * @param label - The menu entry label.
   * @param url - The URI opened on activation.
   * @returns `this`, for method chaining.
   */
  addContextMenu(label: string, url: string): this {
    if (!this.config.actions) this.config.actions = [];
    this.config.actions.push({
      label,
      url,
      activationType: "protocol",
      placement: "contextMenu",
    });
    return this;
  }

  /**
   * Sets the notification tag.
   *
   * Showing a new notification with a tag that is already on screen
   * **updates** the existing toast in place instead of stacking a new one —
   * the key to live progress updates.
   *
   * @param tag - A stable identifier for this notification slot.
   * @returns `this`, for method chaining.
   */
  setTag(tag: string): this {
    this.config.tag = tag;
    return this;
  }

  /**
   * Updates the value (and optionally the status) of the embedded progress
   * bar — intended for repeated in-place updates of a tagged toast.
   *
   * @param value - The new value in `[0, 1]`, or `"indeterminate"`.
   * @param status - Optional replacement status line.
   * @returns `this`, for method chaining.
   * @throws {Error} If {@link ToastBuilder.setProgress} was not called first.
   */
  updateProgress(value: number | "indeterminate", status?: string): this {
    if (!this.config.progress) {
      throw new Error(
        "Progress has not been set. Call .setProgress() first.",
      );
    }
    this.config.progress.value = value;
    if (status) this.config.progress.status = status;
    return this;
  }

  /**
   * Sends the notification.
   *
   * @returns A promise that resolves once the OS notification has been
   *          dispatched.
   * @throws {Error} If no message was set.
   */
  async show(): Promise<void> {
    if (!this.config.message) throw new Error("A message is required!");
    await Notification.show(this.config);
  }
}

/**
 * Escapes a string for safe embedding inside XML attribute values and text
 * nodes.
 *
 * @param unsafe - The raw string.
 * @returns The XML-escaped string.
 */
function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (ch) => {
    switch (ch) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case "'":
        return "&apos;";
      case '"':
        return "&quot;";
      default:
        return ch;
    }
  });
}

/**
 * Cross-platform, native OS notifications — Windows toasts, macOS
 * notification center popups, and Linux `notify-send`.
 *
 * On Windows the full Toast API is used via PowerShell, including images,
 * buttons, progress bars, headers, sounds, scenarios, and tag-based
 * in-place updates. macOS and Linux support the common subset (title,
 * message, subtitle, sound, icon, urgency).
 *
 * Errors are caught and logged rather than thrown, so a failed
 * notification never crashes the host application.
 *
 * @example
 * ```ts
 * import { Notification } from "@rilaptra/tui";
 *
 * // Quick one-liner:
 * await Notification.show("Build succeeded ✅");
 *
 * // Full config:
 * await Notification.show({
 *   title: "Build succeeded",
 *   message: "42 files compiled in 1.2s",
 *   appName: "My Build Tool",
 *   sound: "Default",
 * });
 * ```
 */
export class Notification {
  /**
   * Shows a native OS notification.
   *
   * @param config - A full {@link ToastConfig}, or a plain string used as
   *                 the message body.
   * @returns A promise that resolves once the notification has been
   *          dispatched to the OS. On Windows this waits for the PowerShell
   *          helper to exit; on other platforms it resolves immediately
   *          after spawning the notifier.
   */
  static async show(config: ToastConfig | string): Promise<void> {
    const cfg = typeof config === "string" ? { message: config } : config;
    const title = cfg.title || "Notification";
    const message = cfg.message;
    const appName = cfg.appName || "Bun TUI";

    const platform = process.platform;

    try {
      if (platform === "win32") {
        await Notification.showWindows(cfg, title, message, appName);
      } else if (platform === "darwin") {
        Notification.showMacOS(cfg, title, message);
      } else {
        Notification.showLinux(cfg, title, message);
      }
    } catch (err) {
      console.error("Notification error details:\n", err);
    }
  }

  /**
   * Builds the Windows Toast XML document for a config.
   *
   * @param cfg - The toast configuration.
   * @param title - The resolved title.
   * @param message - The resolved message body.
   * @returns The complete toast XML string.
   */
  private static buildWindowsXml(
    cfg: ToastConfig,
    title: string,
    message: string,
  ): string {
    const formatWinPath = (src: string) => {
      if (src && /^[A-Za-z]:\\/.test(src)) {
        return `file:///${src.replace(/\\/g, "/")}`;
      }
      return src;
    };

    let xml = `<?xml version="1.0"?><toast`;

    const toastAttrs: string[] = [];
    // Force a long duration when a progress bar, alarm, or call scenario
    // is present — they need the extra on-screen time.
    const duration =
      cfg.scenario === "alarm" ||
      cfg.scenario === "incomingCall" ||
      cfg.progress
        ? "long"
        : cfg.duration || "short";

    toastAttrs.push(`duration="${duration}"`);
    if (cfg.scenario) toastAttrs.push(`scenario="${cfg.scenario}"`);
    if (cfg.launch) {
      toastAttrs.push(`activationType="protocol"`);
      toastAttrs.push(`launch="${escapeXml(cfg.launch)}"`);
    }

    const useButtonStyle = cfg.actions?.some((a) => a.buttonStyle) || false;
    if (useButtonStyle) toastAttrs.push(`useButtonStyle="true"`);

    xml += ` ${toastAttrs.join(" ")}>`;
    xml += `<visual><binding template="ToastGeneric">`;

    // Hero image (the wide banner at the top).
    const heroImg = cfg.images?.find((i) => i.placement === "hero");
    if (heroImg) {
      xml += `<image placement="hero" src="${escapeXml(formatWinPath(heroImg.src))}" ${heroImg.alt ? `alt="${escapeXml(heroImg.alt)}"` : ""}/>`;
    }

    // Text elements.
    xml += `<text>${escapeXml(title)}</text>`;
    xml += `<text>${escapeXml(message)}</text>`;

    // Progress bar.
    if (cfg.progress) {
      xml += `<progress status="${escapeXml(cfg.progress.status)}" value="${cfg.progress.value === "indeterminate" ? "indeterminate" : cfg.progress.value}"`;
      if (cfg.progress.title)
        xml += ` title="${escapeXml(cfg.progress.title)}"`;
      if (cfg.progress.valueStringOverride)
        xml += ` valueStringOverride="${escapeXml(cfg.progress.valueStringOverride)}"`;
      xml += `/>`;
    }

    // Inline images (inside the text flow).
    const inlineImgs =
      cfg.images?.filter((i) => !i.placement || i.placement === "inline") || [];
    for (const img of inlineImgs) {
      xml += `<image src="${escapeXml(formatWinPath(img.src))}" ${img.alt ? `alt="${escapeXml(img.alt)}"` : ""}/>`;
    }

    // Subtitle / attribution.
    if (cfg.subtitle) {
      xml += `<text placement="attribution">${escapeXml(cfg.subtitle)}</text>`;
    }

    // App logo image (the small icon slot, croppable to a circle).
    const appLogo = cfg.images?.find((i) => i.placement === "appLogoOverride");
    if (appLogo) {
      const imgAttrs = [
        `placement="appLogoOverride"`,
        `src="${escapeXml(formatWinPath(appLogo.src))}"`,
      ];
      if (appLogo.alt) imgAttrs.push(`alt="${escapeXml(appLogo.alt)}"`);
      if (appLogo.hintCrop === "circle") imgAttrs.push(`hint-crop="circle"`);
      xml += `<image ${imgAttrs.join(" ")}/>`;
    }

    xml += `</binding></visual>`;

    // Audio.
    if (cfg.sound === null) {
      xml += `<audio silent="true"/>`;
    } else {
      const defaultSound =
        cfg.scenario === "alarm"
          ? "Alarm"
          : cfg.scenario === "incomingCall"
            ? "Call"
            : "Default";
      const soundName = cfg.sound || defaultSound;
      const loop =
        cfg.scenario === "alarm" || cfg.scenario === "incomingCall"
          ? 'loop="true"'
          : "";
      xml += `<audio src="ms-winsoundevent:Notification.${soundName}" ${loop}/>`;
    }

    // Header.
    if (cfg.header) {
      xml += `<header id="${escapeXml(cfg.header.id)}" title="${escapeXml(cfg.header.title)}" arguments="${escapeXml(cfg.header.arguments)}" activationType="${cfg.header.activationType || "protocol"}"/>`;
    }

    // Actions (max 5 — a Windows platform limit).
    if (cfg.actions && cfg.actions.length > 0) {
      xml += `<actions>`;
      const actions = cfg.actions.slice(0, 5);
      for (const action of actions) {
        const actAttrs = [
          `content="${escapeXml(action.label)}"`,
          `arguments="${escapeXml(action.url)}"`,
          `activationType="${action.activationType || "protocol"}"`,
        ];
        if (action.placement) actAttrs.push(`placement="${action.placement}"`);
        if (action.imageUri)
          actAttrs.push(
            `imageUri="${escapeXml(formatWinPath(action.imageUri))}"`,
          );
        if (action.toolTip)
          actAttrs.push(`hint-toolTip="${escapeXml(action.toolTip)}"`);
        if (action.buttonStyle)
          actAttrs.push(`hint-buttonStyle="${action.buttonStyle}"`);
        xml += `<action ${actAttrs.join(" ")}/>`;
      }
      xml += `</actions>`;
    }

    xml += `</toast>`;
    return xml;
  }

  /**
   * Shows the toast on Windows by shelling out to PowerShell with the
   * WinRT `ToastNotificationManager` API.
   *
   * Registers an AppUserModelID under the current user (so the toast has a
   * proper sender name) and applies tag/group when {@link ToastConfig.tag}
   * is set, enabling in-place updates.
   *
   * @param cfg - The toast configuration.
   * @param title - The resolved title.
   * @param message - The resolved message body.
   * @param appName - The resolved application name.
   */
  private static async showWindows(
    cfg: ToastConfig,
    title: string,
    message: string,
    appName: string,
  ) {
    const aumid = appName.replace(/[^a-zA-Z0-9_.-]/g, "");
    const finalXml = Notification.buildWindowsXml(cfg, title, message);

    const xmlPs = finalXml.replace(/'/g, "''");
    const appNamePs = appName.replace(/'/g, "''");

    // Apply tag & group when present — required for update-in-place.
    const tagPs = cfg.tag ? cfg.tag.replace(/'/g, "''") : "";

    const psScript = `
 $ProgressPreference = 'SilentlyContinue'
 $regPath = "HKCU:\\Software\\Classes\\AppUserModelId\\${aumid}"
if (-not (Test-Path $regPath)) { New-Item -Path $regPath -Force | Out-Null }
Set-ItemProperty -Path $regPath -Name "DisplayName" -Value '${appNamePs}' -Force
Set-ItemProperty -Path $regPath -Name "ShowInSettings" -Value 0 -Force

try {
  [Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType=WindowsRuntime] | Out-Null
  [Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType=WindowsRuntime] | Out-Null

  $xml = New-Object Windows.Data.Xml.Dom.XmlDocument
  $xml.LoadXml('${xmlPs}')

  $toast = [Windows.UI.Notifications.ToastNotification]::new($xml)

  # Set Tag & Group so the notification can be updated in place.
  if ('${tagPs}' -ne '') {
    $toast.Tag = '${tagPs}'
    $toast.Group = 'BunTUI'
  }

  [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('${aumid}').Show($toast)
} catch {
  Write-Error $_.Exception.Message
}
`.trim();

    const encodedCmd = Buffer.from(psScript, "utf16le").toString("base64");
    const proc = Bun.spawn(
      [
        "powershell",
        "-NoProfile",
        "-NonInteractive",
        "-EncodedCommand",
        encodedCmd,
      ],
      { stdio: ["ignore", "pipe", "pipe"], windowsHide: true },
    );

    await proc.exited;
  }

  /**
   * Shows the notification on macOS via `osascript` (AppleScript).
   *
   * Supports title, subtitle, message, and a small set of mapped sounds.
   *
   * @param cfg - The toast configuration.
   * @param title - The resolved title.
   * @param message - The resolved message body.
   */
  private static showMacOS(cfg: ToastConfig, title: string, message: string) {
    const safeTitle = title.replace(/"/g, '\\"');
    const safeMsg = message.replace(/"/g, '\\"');
    const safeSubtitle = (cfg.subtitle || "").replace(/"/g, '\\"');

    let script = `display notification "${safeMsg}" with title "${safeTitle}"`;
    if (safeSubtitle) script += ` subtitle "${safeSubtitle}"`;

    const soundMap: Record<string, string> = {
      Default: "Glass",
      Mail: "Ping",
      Alarm: "Basso",
      Call: "Ring",
    };

    if (cfg.sound) {
      script += ` sound name "${soundMap[cfg.sound] || "Glass"}"`;
    } else if (cfg.scenario === "alarm") {
      script += ` sound name "Basso"`;
    }

    Bun.spawn(["osascript", "-e", script], {
      stdio: ["ignore", "ignore", "ignore"],
    });
  }

  /**
   * Shows the notification on Linux via `notify-send`.
   *
   * Maps the `alarm`/`urgent` scenarios and `long` duration to critical
   * urgency, and uses the appLogoOverride image as the icon when present.
   *
   * @param cfg - The toast configuration.
   * @param title - The resolved title.
   * @param message - The resolved message body.
   */
  private static showLinux(cfg: ToastConfig, title: string, message: string) {
    const urgency =
      cfg.scenario === "alarm" ||
      cfg.scenario === "urgent" ||
      cfg.duration === "long"
        ? "--urgency=critical"
        : "--urgency=normal";

    const appLogo = cfg.images?.find((i) => i.placement === "appLogoOverride");
    const iconArg = appLogo?.src
      ? `--icon ${appLogo.src}`
      : "--icon dialog-information";

    const safeTitle = title.replace(/"/g, '\\"');
    let safeMsg = message.replace(/"/g, '\\"');
    if (cfg.subtitle) safeMsg += `\n${cfg.subtitle.replace(/"/g, '\\"')}`;

    Bun.spawn(
      [
        "sh",
        "-c",
        `notify-send ${urgency} ${iconArg} "${safeTitle}" "${safeMsg}"`,
      ],
      { stdio: ["ignore", "ignore", "ignore"] },
    );
  }
}
