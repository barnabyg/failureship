import { expect, test } from "@playwright/test";
import { answerAnyNotification, openInboxIfAny, readAnyResult } from "./play";
import { openRunMenu } from "./run-menu";

test("a reload carries on where the player left off", async ({ page }) => {
  await page.goto("/?seed=4&month=2");
  await openInboxIfAny(page);
  await page.getByTestId("option-skip-training").click();
  await readAnyResult(page);
  // The Demand from your boss's boss, stalled, so that it stays open.
  await page.getByTestId("option-stall").click();
  await readAnyResult(page);
  await answerAnyNotification(page);
  await page.getByTestId("hotspot-kitchen").click();

  await page.getByTestId("open-notebook").click();
  await page.getByTestId("mark-boss").selectOption("practitioner");
  await page.getByTestId("close-notebook").click();

  const before = {
    month: await page.getByTestId("month").innerText(),
    actions: await page.getByTestId("actions-left").innerText(),
    real: await page.getByTestId("card-real").innerText(),
    reported: await page.getByTestId("card-reported").innerText(),
    demands: await page.getByTestId("open-demands").innerText(),
  };

  await page.reload();

  expect({
    month: await page.getByTestId("month").innerText(),
    actions: await page.getByTestId("actions-left").innerText(),
    real: await page.getByTestId("card-real").innerText(),
    reported: await page.getByTestId("card-reported").innerText(),
    demands: await page.getByTestId("open-demands").innerText(),
  }).toEqual(before);
  await expect(page.getByTestId("seed")).toHaveText("4");
  await page.getByTestId("open-notebook").click();
  await expect(page.getByTestId("mark-boss")).toHaveValue("practitioner");
  await page.getByTestId("close-notebook").click();
});

test("a reload in the middle of a Scene shows the same Scene", async ({
  page,
}) => {
  await page.goto("/?seed=8");
  await answerAnyNotification(page);
  await page.getByTestId("hotspot-meeting").click();
  const scene = await page.getByTestId("panel-scene").innerText();

  await page.reload();

  expect(await page.getByTestId("panel-scene").innerText()).toBe(scene);
});

test("an address with no seed comes back to the saved run", async ({
  page,
}) => {
  await page.goto("/?seed=8");
  await answerAnyNotification(page);

  await page.goto("/");

  await expect(page.getByTestId("seed")).toHaveText("8");
  await openInboxIfAny(page);
  await expect(page.getByTestId("panel-notification")).toHaveCount(0);
});

test("new run and restart from seed replace the saved run", async ({
  page,
}) => {
  await page.goto("/?seed=8");
  await answerAnyNotification(page);

  await openRunMenu(page);
  await page.getByTestId("seed-input").fill("5");
  await page.getByTestId("restart-seed").click();
  await page.getByTestId("confirm-leave-yes").click();
  await page.reload();
  await expect(page.getByTestId("seed")).toHaveText("5");
  await openInboxIfAny(page);
  await expect(page.getByTestId("panel-notification")).toBeVisible();

  // New run from the middle of a step, with a Buzzword learnt, leaves it behind.
  await page.getByTestId("option-pub").click();
  await openRunMenu(page);
  await page.getByTestId("new-run").click();
  await page.getByTestId("confirm-leave-yes").click();
  const seed = await page.getByTestId("seed").innerText();
  expect(seed).not.toBe("5");
  await expect(page.getByTestId("buzzwords")).toHaveCount(0);
  await openInboxIfAny(page);
  await expect(page.getByTestId("panel-notification")).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("seed")).toHaveText(seed);
});

for (const { what, broken } of [
  { what: "old", broken: '{"version":0,"content":"x","state":{}}' },
  { what: "unreadable", broken: "not a save" },
]) {
  test(`a save that is ${what} offers to start again`, async ({ page }) => {
    await page.goto("/?seed=8");
    await page.evaluate((text) => {
      window.localStorage.setItem("failureship.run", text);
    }, broken);

    await page.reload();

    await expect(page.getByTestId("save-lost")).toBeVisible();
    await page.getByTestId("save-lost-start-again").click();
    await expect(page.getByTestId("save-lost")).toHaveCount(0);
    await expect(page.getByTestId("month")).toContainText("1 of 18");
    await openInboxIfAny(page);
    await expect(page.getByTestId("panel-notification")).toBeVisible();
    await expect(page.getByTestId("seed")).toHaveText("8");
  });
}

// This pair of stock deals differs only in room finishes. When the deal next
// changes incompatibly, retire this example along with the exception in readSave.
test("a run from before the tower refit resumes and saves with the new finish", async ({
  page,
}) => {
  await page.goto("/?seed=2&month=3");
  await expect(page.getByTestId("month")).toContainText("3 of 18");
  await page.evaluate(() => {
    const key = "failureship.run";
    const saved = JSON.parse(localStorage.getItem(key) ?? "null") as {
      content: string;
    };
    saved.content = "bf91675a";
    localStorage.setItem(key, JSON.stringify(saved));
  });
  await page.goto("/");
  await expect(page.getByTestId("month")).toContainText("3 of 18");
  await expect(page.getByTestId("seed")).toHaveText("2");
  await answerAnyNotification(page);
  const fingerprint = await page.evaluate(
    () =>
      (
        JSON.parse(localStorage.getItem("failureship.run") ?? "null") as {
          content: string;
        }
      ).content,
  );
  expect(fingerprint).toBe("2fc6713d");
});
