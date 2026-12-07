import { z } from "zod";
import type { Choice, PlayerView } from "../engine";

// Only keep things the player has seen. The appointment and earlier replies
// disappear from the screen before the lift arrives. Old saves need no migration.
const record = z.object({
  prediction: z.string().optional(),
  predictionId: z.string().optional(),
  deciderId: z.string().optional(),
  deciderTitle: z.string().optional(),
  forecast: z.string().optional(),
  praised: z.boolean().optional(),
  reviewed: z.boolean().optional(),
  lateLaunch: z.boolean().optional(),
  workshop: z.string().optional(),
  planNew: z.boolean().optional(),
  revealed: z.boolean().optional(),
  opening: z.string().optional(),
  decision: z.string().optional(),
  paper: z.string().optional(),
  investigated: z.boolean().optional(),
  direct: z.boolean().optional(),
  blame: z.boolean().optional(),
  justEscaped: z.boolean().optional(),
  screenshot: z.boolean().optional(),
  toolBill: z.boolean().optional(),
  bonus: z.boolean().optional(),
  approaches: z.array(z.string()).optional(),
  hiring: z.string().optional(),
});
export type TutorialRecord = z.infer<typeof record>;
const key = "failureship.tutorial";
export function readTutorial(): TutorialRecord {
  try {
    return record.parse(JSON.parse(localStorage.getItem(key) ?? "{}"));
  } catch {
    return {};
  }
}
export function writeTutorial(value: TutorialRecord | null) {
  try {
    if (value) localStorage.setItem(key, JSON.stringify(value));
    else localStorage.removeItem(key);
  } catch {
    /* Storage is optional, as it is for the run itself. */
  }
}
export function remember(
  previous: TutorialRecord,
  before: PlayerView,
  choice: Choice,
  next: PlayerView,
): TutorialRecord {
  const notes = {
    ...previous,
    planNew:
      !!next.grandPlan && before.grandPlan?.title !== next.grandPlan.title,
    justEscaped:
      choice.type === "escape" && choice.billId === "tool-hollow-landed",
  };
  if (
    choice.type === "action" &&
    choice.actionId === "ask-around" &&
    before.month === 2
  )
    notes.investigated = true;
  if (choice.type === "scene" && choice.optionId === "take-the-blame")
    notes.blame = true;
  if (
    choice.type === "notification" &&
    choice.optionId === "word-with-the-analyst"
  )
    notes.direct = true;
  if (choice.type === "scene") {
    if (choice.sceneId === "catch-up")
      notes.praised = choice.optionId === "learn-from-boss";
    if (choice.sceneId === "half-year-review") notes.reviewed = true;
    if (choice.optionId === "screenshot-for-the-review")
      notes.lateLaunch = true;
    if (choice.sceneId === "ideas-workshop") notes.workshop = choice.optionId;
    if (choice.optionId === "screenshot-on-the-note") notes.screenshot = true;
    if (before.step.kind === "scene" && before.step.id === "hiring-panel")
      notes.hiring = before.step.options.find(
        (o) => o.id === choice.optionId,
      )?.label;
  }
  if (choice.type === "escape" && choice.billId === "tool-hollow-landed")
    notes.toolBill = true;
  if (choice.type === "notification" && choice.optionId === "bonus-allies")
    notes.bonus = true;
  if (
    choice.type === "notification" &&
    choice.notificationId === "the-seat" &&
    next.result?.kind === "answer"
  )
    notes.approaches = [...(notes.approaches ?? []), next.result.answer];
  if (next.step.kind === "notice") {
    if (next.step.decided) {
      notes.decision = next.step.decided.inFact;
      notes.deciderId = next.announcedDecider;
      notes.deciderTitle = before.notebook.marks.find(
        (p) => p.id === next.announcedDecider,
      )?.title;
      notes.paper = next.step.decided.onPaper?.text;
    } else if (
      before.seatCloses === undefined &&
      next.seatCloses !== undefined
    ) {
      notes.opening = next.step.body;
      delete notes.decision;
      delete notes.deciderId;
      delete notes.deciderTitle;
      delete notes.predictionId;
      delete notes.prediction;
      delete notes.revealed;
      delete notes.approaches;
      delete notes.direct;
    }
  }
  return notes;
}
export function isSeat(item: PlayerView["inbox"]["items"][number]) {
  return item.kind === "notification" && item.id === "the-seat";
}
