import { pathToFileURL } from "node:url";
import { expect, test } from "@playwright/test";

test("the offline tower studies open every full-size comparison without a server", async ({
  page,
}) => {
  await page.goto(pathToFileURL("docs/tower/index.html").href);
  const studies = page.locator("main section");
  await expect(studies).toHaveCount(3);
  const seen = new Set<string>();
  for (const study of await studies.all()) {
    const links = study.getByRole("link");
    await expect(links).toHaveCount(3);
    for (const link of await links.all()) {
      const image = link.getByRole("img");
      const source = await image.evaluate(async (element: HTMLImageElement) => {
        await element.decode();
        return {
          url: element.src,
          width: element.naturalWidth,
          height: element.naturalHeight,
        };
      });
      expect([source.width, source.height]).toEqual([1600, 900]);
      expect(await link.evaluate((a: HTMLAnchorElement) => a.href)).toBe(
        source.url,
      );
      seen.add(source.url);
    }
  }
  expect(seen.size).toBe(9);
  await studies.first().getByRole("link").first().click();
  await expect(page).toHaveURL(/club-1\.png$/);
  await page.goBack();
  await expect(studies).toHaveCount(3);
});
