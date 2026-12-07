// Run with Node's --experimental-strip-types to reuse the browser play helpers.
import { chromium, expect } from "@playwright/test";
import { createServer } from "vite";
import { playUntil } from "../tests/e2e/play.ts";
const climb =
  "take-the-blame,screenshot-on-the-note,claim-the-credit,word-with-the-analyst,sign-on-a-door,word-with-the-coordinator-2";
const server = await createServer({
  mode: "e2e",
  server: { port: 0, watch: null },
});
await server.listen();
try {
  const browser = await chromium.launch({
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    for (const [level, month] of [1, 9, 12].entries()) {
      const page = await browser.newPage({
        viewport: { width: 1600, height: 900 },
        reducedMotion: "reduce",
      });
      const choose =
        level === 0
          ? ""
          : level === 1
            ? climb.split(",").slice(0, 4).join(",")
            : climb;
      await page.goto(
        server.resolvedUrls.local[0] +
          "?seed=2&month=" +
          month +
          "&choose=" +
          choose,
      );
      await playUntil(
        page,
        ["hotspot-work", "hotspot-work-2", "hotspot-work-3"][level],
      );
      await expect(page.getByTestId("job-title")).toHaveText(
        ["Junior employee", "Team lead", "Middle manager"][level],
      );
      await expect(page.getByTestId("stage")).toHaveAttribute(
        "data-floor",
        "open",
      );
      await page.mouse.move(0, 0);
      if (process.argv.includes("--playable")) {
        await expect(page.locator(".stage canvas")).toBeVisible();
        await page.screenshot({
          path:
            level === 0
              ? "docs/screenshot.png"
              : "docs/tower/play-" + (level + 1) + ".png",
          animations: "disabled",
        });
        await page.close();
        continue;
      }
      for (const style of ["club", "garden", "signal"]) {
        await page.evaluate(
          async ([direction, index]) => {
            const { illustrate } =
              await import("/tests/tower/preview/designs.ts");
            illustrate(direction, index);
          },
          [style, level],
        );
        await page.screenshot({
          path: "docs/tower/" + style + "-" + (level + 1) + ".png",
          animations: "disabled",
        });
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }
} finally {
  await server.close();
}
