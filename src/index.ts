/**
 * `@rilaptra/tui` — a zero-dependency terminal UI toolkit for Bun.
 *
 * The package exports every component and helper directly from the root:
 *
 * ```ts
 * import {
 *   Confirm,
 *   TextPrompt,
 *   Select,
 *   MultiSelect,
 *   AutoComplete,
 *   TreeSelect,
 *   CommandPalette,
 *   Editor,
 *   SpinNumber,
 *   ProgressBar,
 *   Notification,
 *   ToastBuilder,
 *   ANSI,
 *   c,
 *   useInput,
 *   write,
 * } from "@rilaptra/tui";
 * ```
 *
 * See {@link DOCS.md} in the repository for the full, structured API
 * reference.
 *
 * @packageDocumentation
 */

export * from "./core";
export * from "./Confirm";
export * from "./TextPrompt";
export * from "./Select";
export * from "./MultiSelect";
export * from "./AutoComplete";
export * from "./TreeSelect";
export * from "./CommandPalette";
export * from "./Editor";
export * from "./SpinNumber";
export * from "./ProgressBar";
export * from "./Notification";
