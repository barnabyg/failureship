import { expect, type Locator } from "@playwright/test";

/** Sample a patch of the left wall well away from buttons, rails and lamps.
 * Its position scales with camera height even in the narrower lift window.
 * Broad colour families tolerate differences in GPU shading. */
export async function expectFinish(
  container: Locator,
  expected: "grey" | "oak" | "green",
) {
  const wall = await container
    .locator("canvas")
    .evaluate((canvas: HTMLCanvasElement) => {
      const sample = document.createElement("canvas").getContext("2d");
      if (!sample) throw Error("No canvas for the wall sample.");
      const h = canvas.height;
      sample.drawImage(
        canvas,
        canvas.width / 2 - 0.7 * h,
        0.52 * h,
        0.04 * h,
        0.04 * h,
        0,
        0,
        16,
        16,
      );
      const pixels = sample.getImageData(0, 0, 16, 16).data;
      let red = 0,
        green = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        red += pixels[i] ?? 0;
        green += pixels[i + 1] ?? 0;
      }
      if (green < 256 * 10) return "blank";
      if (red > green * 1.5) return "oak";
      if (green > red * 1.15) return "green";
      return "grey";
    });
  expect(wall).toBe(expected);
}
