import { expect, test } from "@playwright/test";
import { answerAnyNotification, happened, openInboxIfAny } from "./play";

test("the lift shows the route up, and cannot be taken yet", async ({
  page,
}) => {
  await page.goto("/?seed=1");
  await answerAnyNotification(page);

  const sign = page.getByTestId("room-sign-lift");
  await expect(sign).toContainText("Floor 2");
  await expect(page.getByRole("button", { name: /lift/i })).toHaveCount(0);

  const box = await sign.boundingBox();
  if (!box) throw new Error("The lift has no sign position.");
  await page.mouse.click(box.x + box.width / 2, box.y + box.height + 40);

  await expect(happened(page)).toHaveCount(0);
  await expect(page.getByTestId("actions-left")).toContainText("2");
});

test("every place on the floor can be seen on a laptop screen", async ({
  page,
}) => {
  await page.goto("/?seed=1");

  for (const id of ["hotspot-meeting", "hotspot-kitchen", "room-sign-lift"]) {
    await expect(page.getByTestId(id)).toBeInViewport({ ratio: 1 });
  }
  const status = await page.locator(".status").boundingBox();
  const sign = await page.getByTestId("room-sign-lift").boundingBox();
  if (!status || !sign) throw new Error("Nothing to measure.");
  expect(sign.y).toBeGreaterThanOrEqual(status.y + status.height);
});

test("the furniture is part of the place, and the scenery is not", async ({
  page,
}) => {
  await page.goto("/?seed=1");
  await answerAnyNotification(page);
  const canvas = page.locator("canvas");

  // Bare carpet at the front of the floor, between the two desks.
  await page.mouse.move(640, 660);
  await expect(canvas).toHaveCSS("cursor", "default");
  await page.mouse.click(640, 660);
  await expect(happened(page)).toHaveCount(0);
  await expect(page.getByTestId("actions-left")).toContainText("2");

  // The chair at Your desk, well below its label.
  const label = await page.getByTestId("hotspot-work").boundingBox();
  if (!label) throw new Error("The desk has no label position.");
  const chair = {
    x: label.x + label.width / 2,
    y: label.y + label.height + 70,
  };
  await page.mouse.move(chair.x, chair.y);
  await expect(canvas).toHaveCSS("cursor", "pointer");
  await page.mouse.click(chair.x, chair.y);
  await expect(happened(page)).toBeVisible();
  await expect(page.getByTestId("actions-left")).toContainText("1");
});

test("a place lights up under the mouse, and dims once it is done", async ({
  page,
}) => {
  await page.goto("/?seed=1");
  await answerAnyNotification(page);
  const canvas = page.locator("canvas");
  await page.mouse.move(640, 660);
  // Only the tower: the browser redraws the labels' text a moment after load.
  const lookAtTower = () =>
    canvas.screenshot({ style: ".hotspot { visibility: hidden; }" });
  const resting = await lookAtTower();
  // A frame reaches the screen after it is drawn, so keep looking. Comparing to
  // a boolean also spares a failure from diffing every byte of two images.
  const looksAtRest = async () => (await lookAtTower()).equals(resting);

  const label = await page.getByTestId("hotspot-meeting").boundingBox();
  if (!label) throw new Error("The meeting room has no label position.");
  await page.mouse.move(label.x + label.width / 2, label.y + label.height + 24);
  await expect(canvas).toHaveCSS("cursor", "pointer");
  await expect.poll(looksAtRest).toBe(false);

  await page.mouse.move(640, 660);
  await expect(canvas).toHaveCSS("cursor", "default");
  await expect.poll(looksAtRest).toBe(true);

  await page.getByTestId("hotspot-meeting").click();
  await page.getByTestId("scene-option-say-nothing").click();
  await expect(page.getByTestId("hotspot-meeting")).toBeDisabled();
  await expect.poll(looksAtRest).toBe(false);
});

test("the same colleagues appear on the floor, chart and in the meeting", async ({
  page,
}) => {
  await page.goto("/?seed=1");
  await answerAnyNotification(page);
  const meeting = page.getByTestId("hotspot-meeting");
  const desk = page.getByTestId("hotspot-one-to-one");
  await desk.focus();
  await expect(desk.locator(".staff-card")).toContainText("Priya Venn");
  await expect(desk.locator('[data-character="analyst"]')).toBeVisible();
  await page.getByTestId("open-org-chart").click();
  await expect(
    page.getByTestId("org-chart").locator('[data-character="analyst"]'),
  ).toBeVisible();
  await page.getByTestId("close-org-chart").click();
  await meeting.click();
  await expect(
    page.getByTestId("panel-scene").locator('[data-character="analyst"]'),
  ).toBeVisible();
});
test("the boss has a portrait when speaking at the pub", async ({ page }) => {
  await page.goto("/?seed=1");
  await openInboxIfAny(page);
  await page.getByTestId("option-pub").click();
  await expect(
    page.getByTestId("answer-result").locator('strong [data-character="boss"]'),
  ).toHaveCount(2);
});
