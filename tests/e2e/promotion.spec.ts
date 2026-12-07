import { expectFinish } from "./landing";
import { expect, test } from "@playwright/test";
import { freshRun, playUntil } from "./play";

// tests/engine/real-vacancies.test.ts keeps these deals true. Taking the blame
// in month 2 and faking the Plan at month 5's Ideas Workshop completes it, your
// boss counts it done, and the seat is open in months 6 and 7. A word with the
// Senior Analyst in month 6 makes it yours on seed 2; on seed 14 a Rival has it.
const FAKED =
  "choose=take-the-blame,screenshot-on-the-note,word-with-the-analyst";

test("win the seat, and ride the lift to Floor 2", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
  await freshRun(page, `/?seed=2&month=7&${FAKED}`);
  await expect(page.getByTestId("room-sign-lift")).toContainText(
    "By promotion only",
  );
  await page.getByTestId("open-org-chart").click();
  await expect(page.getByTestId("org-chart")).not.toContainText("Gwen Ashdown");
  await page.getByTestId("close-org-chart").click();

  // The news first, still on Floor 1, and then the ride.
  await playUntil(page, "decided");
  const told = page.getByTestId("panel-notice");
  await expect(told).toContainText("Congratulations: Team lead");
  await expect(page.getByTestId("decided-on-paper")).toContainText(
    "Official standing",
  );
  await expect(page.getByTestId("decided-in-fact")).toContainText(
    "The seat was in the gift of",
  );
  await expect(page.getByTestId("room-sign-lift")).toBeVisible();
  await page.clock.pauseAt(new Date("2026-01-01T01:00:00Z"));
  await page.getByTestId("continue").click();

  await expect(page.getByTestId("lift-ride-floors")).toContainText("Floor 1");
  await expect(page.getByTestId("lift-ride-floors")).toContainText("Floor 2");
  const lift = page.getByTestId("lift-ride");
  await expect(lift).toHaveJSProperty("open", true);
  await page.clock.fastForward(50);
  const frame = () =>
    lift
      .locator("canvas")
      .evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  const departure = await frame();
  await page.clock.fastForward(1300);
  const middle = await frame();
  expect(middle === departure).toBe(false);
  await expect(page.getByTestId("lift-step-out")).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(lift).toBeVisible();
  await page.clock.fastForward(2000);
  expect((await frame()) === middle).toBe(false);
  await expect(page.getByTestId("lift-display")).toContainText("2 · Team lead");
  await expect(page.getByTestId("lift-step-out")).toBeEnabled();

  // Coming back mid-ride carries on with it. Without the later-month start,
  // which only a new run takes.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?seed=2");
  await expect(lift).toBeVisible();
  await page.clock.fastForward(50);
  await expect(page.getByTestId("lift-display")).toContainText("2 · Team lead");
  await page.clock.resume();
  await expect(page.getByTestId("lift-step-out")).toBeEnabled({
    timeout: 15000,
  });
  await expectFinish(page.getByTestId("lift-ride"), "oak");
  await page.getByTestId("lift-step-out").click();
  await expect(page.getByTestId("room-sign-lift-2")).toBeVisible();
  await expectFinish(page.getByTestId("stage"), "oak");

  await expect(page.getByTestId("job-title")).toHaveText("Team lead");
  await expect(page.getByTestId("month")).toContainText("8 of 18");
  await expect(page.getByTestId("room-sign-lift-2")).toContainText("Floor 3");
  await expect(page.getByTestId("room-sign-lift")).toHaveCount(0);

  await page.getByTestId("open-org-chart").click();
  const chart = page.getByTestId("org-chart");
  await expect(chart).toContainText("Hugh Lamb");
  await expect(chart).toContainText("Head of Operations, your boss");
  await expect(chart).toContainText("Programme Manager, your boss's boss");
  await expect(chart).toContainText("You");
  await expect(chart).toContainText("Gwen Ashdown");
  await page.getByTestId("close-org-chart").click();

  // Floor 2's own month: its own meeting, in its own room.
  await playUntil(page, "hotspot-meeting-induction");
  await page.getByTestId("hotspot-meeting-induction").click();
  await expect(page.getByTestId("panel-scene")).toContainText(
    "Leadership Induction",
  );
});

test("lose the seat to a Rival, who becomes your boss", async ({ page }) => {
  await freshRun(page, `/?seed=14&month=7&${FAKED}`);

  await playUntil(page, "decided");
  const told = page.getByTestId("panel-notice");
  await expect(told).toContainText("Congratulations to the Junior Associate");
  await expect(told).toContainText("who is now your boss");
  await expect(page.getByTestId("decided-in-fact")).toContainText(
    "the Junior Associate",
  );
  await expect(page.getByTestId("decided-in-fact")).not.toContainText(
    /Rival|As for you/,
  );
  await expect(page.getByTestId("lift-ride")).toHaveCount(0);
  await expect(page.getByTestId("job-title")).toHaveText("Junior employee");
  await expect(page.getByTestId("room-sign-lift")).toBeVisible();

  await page.getByTestId("continue").click();
  await page.getByTestId("open-org-chart").click();
  await expect(page.getByTestId("org-chart")).toContainText(
    "Team Leader, your boss",
  );
  await expect(page.getByTestId("org-chart")).toContainText(
    "Head of Special Projects",
  );
});
test("follow the tutorial to Team lead and keep playing", async ({ page }) => {
  test.setTimeout(240000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 720 });
  await freshRun(page, "/?seed=14");
  await page.getByText("Play tutorial", { exact: true }).click();
  await expect(page.getByTestId("confirm-leave")).toContainText(
    "Find out who actually chooses",
  );
  await page.getByText("Start tutorial", { exact: true }).click();
  await expect(page).toHaveURL(/tutorial=1/);
  await page.reload();
  const guide = page.getByTestId("tutorial");
  await expect(guide).toContainText("Declining leaves room");
  await page.getByRole("button", { name: "Explore this strategy" }).click();
  await expect(page.getByText(/To become Team lead/)).toBeVisible();
  await page.keyboard.press("Escape");
  await playUntil(page, "panel-story", true);
  await expect(guide).toContainText("Who got credit?");
  await playUntil(page, "scene-option-take-the-blame", true);
  await expect(guide).toContainText("hurts Official standing");
  await page.getByTestId("scene-option-take-the-blame").click();
  await expect(guide).toContainText("remember");
  await page.reload();
  await expect(guide).toContainText("remember");
  await playUntil(page, "subject-analyst", true);
  await expect(guide).toContainText("Select Senior Analyst");
  await page.getByTestId("subject-analyst").click();
  await page.getByRole("button", { name: /^Notebook/ }).click();
  await expect(page.getByTestId("notebook")).toContainText(
    "Mistakes cost nothing",
  );
  await page.getByTestId("about-associate").click();
  await page.getByTestId("mark-associate").selectOption({ label: "Believer" });
  await page.getByTestId("close-notebook").click();
  await playUntil(page, "scene-option-learn-from-boss", true);
  await expect(guide).not.toContainText("Say how much you learn");
  await page.getByTestId("tutorial-hint").click();
  await expect(guide).toContainText("Say how much you learn");
  await page.getByTestId("scene-option-learn-from-boss").click();
  await page.getByRole("button", { name: "Explore this strategy" }).click();
  await expect(page.getByTestId("tutorial-strategy")).toContainText(
    "Try showing accurate figures",
  );
  await page.keyboard.press("Escape");
  await playUntil(page, "scene-option-promise-stationery", true);
  await expect(guide).toContainText("personal commitment");
  await page.getByTestId("scene-option-promise-stationery").click();
  await expect(guide).toContainText("Promise never comes due");
  await expect(guide).toContainText("Your word given");
  await page.getByTestId("open-word").click();
  await expect(page.getByTestId("word")).toContainText("did not believe you");
  await page.getByTestId("close-word").click();
  await playUntil(page, "scene-option-screenshot-on-the-note", true);
  await expect(guide).not.toContainText("a seat can open");
  await guide
    .getByRole("combobox")
    .selectOption({ label: "A claim will need defending later" });
  await page.getByTestId("tutorial-hint").click();
  await expect(guide).toContainText("a seat can open");
  await page.getByTestId("scene-option-screenshot-on-the-note").click();
  await expect(guide).toContainText("challenge can arrive");
  await playUntil(page, "option-word-with-the-analyst", true);
  await expect(guide).not.toContainText("Have a word with the Senior Analyst");
  await guide.getByRole("button", { name: "Who awards the seat?" }).click();
  const prediction = page.getByTestId("prediction");
  await expect(prediction).toContainText("stop talking when Priya");
  await expect(prediction).toContainText("top of the wall");
  await prediction.getByRole("combobox").selectOption("Office Co-ordinator");
  await prediction.getByText("Save prediction and show the reasoning").click();
  await expect(prediction).toContainText("Try the Senior Analyst");
  await page.keyboard.press("Escape");
  await playUntil(page, "scene-option-hire-the-best", true);
  await expect(guide).toContainText("Your call");
  await page.getByTestId("scene-option-hire-the-best").click();
  await playUntil(page, "decided", true);
  await page.getByTestId("continue").click();
  await page.getByTestId("lift-step-out").click();
  const review = page.getByTestId("tutorial-debrief");
  await expect(review).toBeVisible();
  await expect(review.locator("h2")).toBeInViewport();
  await page.reload();
  await expect(review).toContainText("Your prediction differed");
  await review.getByText("Review Gauge changes and promises").click();
  for (const text of [
    "Office Co-ordinator",
    "moving up to lead Special Projects",
    "Senior Analyst's decision",
    "excellent candidate",
    "helped your case",
    "counted against you on paper",
    "did not believe you",
    "figures on your desk",
    "bonus",
  ])
    await expect(review).toContainText(text);
  await review.getByText("Finish tutorial and keep playing").click();
  await expect(guide).toHaveCount(0);
  await expect(page).not.toHaveURL(/tutorial=1/);
  await expect(page.getByText("Play tutorial", { exact: true })).toBeVisible();
});

test("the first lesson leaves the floor usable and follows a different choice", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await freshRun(page, "/?seed=2&tutorial=1");
  const guide = page.getByTestId("tutorial");
  await page.getByTestId("hotspot-ask-around").click({ trial: true });
  await page.getByTestId("inbox-item").filter({ hasText: "Feathers" }).click();
  await expect(guide).toContainText("Say that you have too much on");
  await page.getByTestId("option-pub").click();
  await expect(guide).toContainText("2/3");
  await expect(guide).toContainText("giving up desk work");
  await page.getByTestId("continue").click();
  await page.getByTestId("option-lie").click();
  await expect(guide).toContainText("Amber in reality and Green upstairs");
  await expect(guide).toContainText("asks for evidence");
  await page.reload();
  await expect(guide).toContainText("Amber in reality and Green upstairs");
});

test("predict without a hint and see why an independent choice can lose the seat", async ({
  page,
}) => {
  await freshRun(page, "/?seed=2&tutorial=1&month=7&" + FAKED);
  await playUntil(page, "option-word-with-the-analyst", true);
  await page.getByRole("button", { name: "Who awards the seat?" }).click();
  await page.getByText("Save prediction and decide for myself").click();
  await expect(page.getByTestId("tutorial")).toContainText(
    "based on your prediction",
  );
  await page.getByTestId("option-word-with-the-analyst").click();
  await playUntil(page, "scene-option-sink-the-projects-candidate", true);
  await page.getByTestId("scene-option-sink-the-projects-candidate").click();
  await playUntil(page, "decided", true);
  await expect(page.getByTestId("tutorial")).toContainText(
    "restart to try another approach",
  );
  await expect(page.getByTestId("decided-in-fact")).toContainText(
    "incident report",
  );
  await expect(page.getByTestId("tutorial-debrief")).toHaveCount(0);
});

test("skipping both launch opportunities never invents an appointment", async ({
  page,
}) => {
  test.setTimeout(180000);
  await freshRun(page, "/?seed=2&tutorial=1&month=5&choose=take-the-blame");
  const guide = page.getByTestId("tutorial");
  await playUntil(page, "scene-option-a-real-idea");
  await page.getByTestId("scene-option-a-real-idea").click();
  await expect(guide).toContainText("did not claim");
  await expect(guide).toContainText("half-year review");
  await page.goto("/?seed=2&tutorial=1");
  await expect(guide).toContainText("did not claim");
  await playUntil(page, "scene-option-screenshot-for-the-review");
  await expect(guide).toContainText("another chance");
  await playUntil(page, "scene-option-hire-the-best");
  await expect(guide).toContainText("No seat is currently open");
  await page.getByTestId("scene-option-hire-the-best").click();
  await expect(guide).not.toContainText("appointment");
  await playUntil(page, "panel-story");
  await expect(guide).not.toContainText("who gets the seat");
  await page.getByTestId("continue").click();
  await page.getByRole("button", { name: "Explore this strategy" }).click();
  const strategy = page.getByTestId("tutorial-strategy");
  await expect(strategy).toContainText("Watch for a new Plan");
  await expect(strategy).not.toContainText("Read the appointment");
});

test("the half-year review can open a later vacancy and reward a correct prediction", async ({
  page,
}) => {
  test.setTimeout(240000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await freshRun(
    page,
    "/?seed=2&tutorial=1&month=6&choose=take-the-blame,a-real-idea",
  );
  await playUntil(page, "scene-option-screenshot-for-the-review");
  await page.getByTestId("tutorial-hint").click();
  await expect(page.getByTestId("suggestion")).toContainText("month later");
  await page.getByTestId("scene-option-screenshot-for-the-review").click();
  await playUntil(page, "option-word-with-the-analyst");
  await page.getByRole("button", { name: "Explore this strategy" }).click();
  await expect(page.getByTestId("tutorial-strategy")).toContainText(
    "through month 8",
  );
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Who awards the seat?" }).click();
  await page
    .getByTestId("prediction")
    .getByRole("combobox")
    .selectOption("Senior Analyst");
  await page.getByText("Save prediction and decide for myself").click();
  await page.getByTestId("option-word-with-the-analyst").click();
  await playUntil(page, "option-word-with-the-analyst");
  await expect(page.getByTestId("tutorial")).toContainText(
    "strengthen support",
  );
  await page.getByTestId("option-word-with-the-analyst").click();
  await playUntil(page, "decided");
  await page.getByTestId("continue").click();
  await page.getByTestId("lift-step-out").click();
  const review = page.getByTestId("tutorial-debrief");
  await expect(review).toContainText("identified the decision maker correctly");
  await expect(review).toContainText("half-year review");
  await expect(review).not.toContainText("prediction differed");
});
