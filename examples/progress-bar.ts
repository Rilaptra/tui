/**
 * Example — ProgressBar: single-line progress bar with styles and gradients.
 *
 * Run directly:  bun run examples/progress-bar.ts
 * Run via menu:  bun run example
 */
import { ProgressBar, c } from "../src/index";

export async function run(): Promise<void> {
  const demo = async (
    label: string,
    config: ConstructorParameters<typeof ProgressBar>[0],
  ) => {
    console.log(c.dim(`— ${label} —`));
    const bar = new ProgressBar(config);
    bar.start();
    for (let i = 0; i <= config.total; i++) {
      bar.update(i);
      await Bun.sleep(30);
    }
    bar.stop(`${label} done`);
    console.log();
  };

  await demo("solid + cyan", { total: 40, title: "Downloading" });

  await demo("blocks style", {
    total: 40,
    title: "Compiling",
    style: "blocks",
    barColor: "green",
  });

  await demo("dots style", {
    total: 40,
    title: "Syncing",
    style: "dots",
    barColor: "magenta",
    showETA: false,
  });

  await demo("gradient", {
    total: 40,
    title: "Deploying",
    barColor: "gradient",
    gradientStart: "#ff520d",
    gradientEnd: "#ffd900",
  });
}

if (import.meta.main) {
  await run();
}
