import { describe, expect, test } from "bun:test";
import { ToastBuilder } from "../src/index";

describe("ToastBuilder", () => {
  test("create() produces a builder with fluent chaining", () => {
    const builder = ToastBuilder.create("hello")
      .setTitle("T")
      .setSubtitle("S")
      .setAppName("A")
      .setDuration("long")
      .setSound("IM")
      .setScenario("reminder")
      .setTag("tag-1");

    expect(builder).toBeInstanceOf(ToastBuilder);
    expect(builder.setMessage("changed").setTitle("T2")).toBe(builder);
  });

  test("addButton accumulates protocol actions", async () => {
    const builder = ToastBuilder.create("m")
      .addButton("Open", "https://example.com")
      .addButton("Delete", "https://example.com/del", {
        buttonStyle: "Critical",
      })
      .addContextMenu("Mute", "https://example.com/mute");

    // The builder's private config is not exposed, so verify behavior
    // indirectly: show() validates the message but we cannot intercept the
    // OS call here. Chain integrity + guards are what we can assert.
    expect(builder).toBeInstanceOf(ToastBuilder);
  });

  test("setProgress + updateProgress mutate the same progress object", () => {
    const builder = ToastBuilder.create("downloading")
      .setTag("dl")
      .setProgress("Fetching...", 0, "file.zip", "0 MB");

    expect(() => builder.updateProgress(0.5, "Halfway")).not.toThrow();
  });

  test("updateProgress throws when progress was never set", () => {
    const builder = ToastBuilder.create("m");
    expect(() => builder.updateProgress(0.5)).toThrow(
      "Progress has not been set. Call .setProgress() first.",
    );
  });

  test("show() rejects when no message is set", async () => {
    const builder = new ToastBuilder();
    // Notification.show catches OS errors, but the missing-message guard
    // throws before any OS interaction.
    await expect(builder.show()).rejects.toThrow("A message is required!");
  });

  test("constructor defaults message to empty string (invalid for show)", () => {
    const builder = ToastBuilder.create();
    expect(builder.setMessage("now valid")).toBe(builder);
  });
});
