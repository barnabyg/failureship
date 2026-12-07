import { isSeat, type TutorialRecord } from "./tutorial-record";
import { floorNumber, gameContent, panelText as t } from "../content";
import type { PlayerView } from "../engine";

type Mail = PlayerView["inbox"]["items"][number];
type Step = PlayerView["step"];

const months = [
  [t.tutorialMonth1, t.tutorialPlan1, t.tutorialReview1],
  [t.tutorialMonth2, t.tutorialPlan2, t.tutorialReview2],
  [t.tutorialMonth3, t.tutorialPlan3, t.tutorialReview3],
  [t.tutorialMonth4, t.tutorialPlan4, t.tutorialReview4],
  [t.tutorialMonth5, t.tutorialPlan5, t.tutorialReview5],
  [t.tutorialMonth6, t.tutorialPlan6, t.tutorialReview6],
  [t.tutorialMonth7, t.tutorialPlan7, t.tutorialReview7],
] as const;

export function tutorialPlan(view: PlayerView) {
  const floor = floorNumber(view.job.id);
  if (floor === 2) return [t.tutorialUpper, t.tutorialPlanUpper] as const;
  const lesson = months[view.month - 1];
  if (floor === 1 && lesson) return lesson;
  return [t.tutorialFallback, t.tutorialRetry] as const;
}

const mailLessons = new Map([
  ["pub-invite", t.tutorialPub],
  ["training", t.tutorialTraining],
  ["town-hall-seat", t.tutorialTownInvite],
  ["laptops-request", t.tutorialLaptops],
  ["desk-moves", t.tutorialDesks],
  ["deck-for-upstairs", t.tutorialSlides],
  ["made-up-schedule", t.tutorialDates],
  ["bonus-pot", t.tutorialBonus],
  ["word-for-a-word", t.tutorialDeal],
  ["shared-drive", t.tutorialDrive],
  ["welcome-floor-2", t.tutorialWelcome],
  ["monthly-report", t.tutorialReport],
]);

const replies = new Map([
  ["training", t.tutorialTrainingAfter],
  ["town-hall-seat", t.tutorialTownAfter],
  ["desk-moves", t.tutorialDesksAfter],
  ["deck-for-upstairs", t.tutorialSlidesAfter],
  ["made-up-schedule", t.tutorialDatesAfter],
  ["bonus-pot", t.tutorialBonusAfter],
  ["shared-drive", t.tutorialDriveAfter],
]);
const meetings = new Map([
  ["catch-up", t.tutorialCatch],
  ["meeting", t.tutorialAlignment],
  ["lessons-learned", t.tutorialBlame],
  ["quarterly-review", t.tutorialQuarter],
  ["town-hall", t.tutorialTown],
  ["budget-round", t.tutorialCuts],
  ["half-year-review", t.tutorialHalf],
  ["metric-review", t.tutorialMetric],
  ["leadership-induction", t.tutorialInduction],
]);

function suggest(label: string, why: string) {
  return t.tutorialTry.replace("{choice}", label) + " " + why;
}

function reply(
  mail: Extract<Mail, { kind: "notification" }>,
  notes: TutorialRecord,
  view: PlayerView,
) {
  const seat = mail.options.find((o) => o.id === "word-with-the-analyst");
  if (seat?.affordable && !notes.revealed)
    return notes.prediction ? t.tutorialOwnSeat : t.tutorialPredictTip;
  if (seat?.affordable)
    return (
      (notes.approaches?.length ? t.tutorialRepeat + " " : "") +
      t.tutorialSeatReply.replace("{choice}", seat.label)
    );
  const report = mail.options.find((o) => o.id === "report");
  const free = mail.options.find(
    (o) => o.affordable && o.costLabel === gameContent.ui.freeLabel,
  );
  const pick = report?.affordable ? report : free;
  if (!pick) return view.hint;
  const demand = mail.options.some((o) => o.id === "stall");
  const why =
    mailLessons.get(mail.id) ?? (demand ? t.tutorialDemand : t.tutorialFree);
  return [seat?.blockedBy, report?.blockedBy, suggest(pick.label, why)]
    .filter(Boolean)
    .join(" ");
}

function project(view: PlayerView) {
  return t.tutorialProject
    .replace("{name}", view.project.name)
    .replace("{real}", view.project.real)
    .replace("{reported}", view.project.reported);
}

function planStatus(view: PlayerView) {
  const plan = view.grandPlan;
  return plan
    ? t.tutorialPlanStatus
        .replace("{name}", plan.title)
        .replace("{status}", plan.status)
    : "";
}

function aftermath(
  view: PlayerView,
  result: NonNullable<PlayerView["result"]>,
) {
  switch (result.kind) {
    case "claim":
      return view.month === 2 ? t.tutorialAfterClaim : t.tutorialClaimAfter;
    case "answer":
      if (result.optionId === "push-back") return t.tutorialPushAfter;
      if (result.optionId === "make-the-deal") return t.tutorialTradeAfter;
      if (result.optionId === "stall") return t.tutorialStalled;
      switch (result.notificationId) {
        case "monthly-report":
          if (result.optionId === "skip")
            return project(view) + " " + t.tutorialSkipped;
          if (result.optionId === "lie")
            return project(view) + " " + t.tutorialPainted;
          return project(view);
        case "pub-invite":
          return result.optionId === "pub"
            ? t.tutorialPubAfter
            : t.tutorialDeclined;
        case "the-seat":
          return result.optionId === "leave-it-to-the-process"
            ? t.tutorialPassed
            : t.tutorialSeatAfter;
        case "laptops-request":
          return t.tutorialWordAfter;
        default:
          return replies.get(result.notificationId) ?? t.tutorialResult;
      }
    case "happened": {
      const action = result.actionId;
      if (action?.startsWith("work")) return project(view);
      if (action === "meeting") return t.tutorialFirstRead;
      if (action === "boss-office") return t.tutorialCatchAfter;
      if (action === "meeting-hiring") return t.tutorialIndependentAfter;
      if (
        action === "meeting-budget" &&
        view.promises.some((p) => p.month === view.month)
      )
        return [
          t.tutorialPromiseAfter,
          ...view.promises
            .filter((p) => p.month === view.month)
            .map((p) => p.status),
        ].join(" ");
      if (action === "meeting-lessons") return t.tutorialBlameAfter;
      if (action === "meeting-workshop")
        return [t.tutorialWorkshopAfter, planStatus(view)].join(" ");
      if (action?.startsWith("meeting")) return t.tutorialMeetingAfter;
      return t.tutorialResult;
    }
  }
}

function floorTip(view: PlayerView, notes: TutorialRecord) {
  const available = view.hotspots.filter((h) => h.state === "available");
  const meeting = available.find((h) => h.id.startsWith("meeting"));
  if (meeting) return t.tutorialMeet.replace("{place}", meeting.label);
  if (
    !notes.investigated &&
    view.month === 2 &&
    available.some((h) => h.id === "ask-around")
  )
    return t.tutorialInvestigate;
  if (view.month === 3 && available.some((h) => h.id === "boss-office"))
    return t.tutorialPrivate;
  const desk = available.find((h) => h.id.startsWith("work"));
  return desk ? t.tutorialDesk.replace("{place}", desk.label) : view.hint;
}

export function tutorialTip(
  view: PlayerView,
  result: boolean,
  travelling: boolean,
  mail: Mail | undefined,
  notes: TutorialRecord,
): string {
  if (travelling) return t.tutorialLift;
  if (result && view.result)
    return notes.justEscaped
      ? t.tutorialBillAfter
      : aftermath(view, view.result);
  const step: Step | Mail = mail ?? view.step;
  switch (step.kind) {
    case "results":
    case "win":
      return t.tutorialEnd;
    case "scene": {
      if (step.id === "hiring-panel") return t.tutorialIndependent;
      const promise = step.options.find((o) => o.id === "promise-stationery");
      if (promise) return suggest(promise.label, t.tutorialPromise);
      const special = step.options.find((o) =>
        ["take-the-blame", "screenshot-on-the-note"].includes(o.id),
      );
      const choice = special ?? step.options[0];
      const why =
        special?.id === "screenshot-on-the-note"
          ? t.tutorialScreenshot
          : (meetings.get(step.id) ?? t.tutorialObserve);
      return choice ? suggest(choice.label, why) : why;
    }
    case "escape": {
      const choice = step.escapes.filter((e) => !e.needs).at(-1);
      if (!choice) return view.hint;
      return (
        (step.id === "tool-hollow-landed" ? t.tutorialToolBill + " " : "") +
        t.tutorialEscape.replace("{choice}", choice.label)
      );
    }
    case "find-out":
      return view.month === 2 &&
        step.sources.every((p) => p.id !== "analyst") &&
        step.subjects.some((p) => p.id === "analyst")
        ? t.tutorialAsk
        : t.tutorialFind;
    case "story":
      return [
        project(view),
        months[view.month - 1]?.[2] ?? t.tutorialStory,
        ...view.gauges.flatMap((g) =>
          g.moves.filter((m) => m.month === view.month).map((m) => m.note),
        ),
        t.tutorialReviewMoves,
      ].join(" ");
    case "notice":
      if (step.decided) return t.tutorialNoSeat;
      if (view.inbox.items.some(isSeat)) return t.tutorialVacancy;
      if (mail) return t.tutorialRead;
      return planStatus(view) || t.tutorialResult;
    case "notification": {
      if (mail) return reply(step, notes, view);
      const vacancy = step.options.some(
        (o) => o.id === "word-with-the-analyst" && o.affordable,
      );
      return (
        t.tutorialInbox.replace("{subject}", step.subject) +
        " " +
        (vacancy
          ? t.tutorialSeatOpen
          : (mailLessons.get(step.id) ?? t.tutorialOpenMail))
      );
    }
    case "actions":
      return floorTip(view, notes);
  }
}
