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
] as const;
function completed(view: PlayerView) {
  return (
    !!view.grandPlan &&
    view.grandPlan.status === gameContent.grandPlans?.statuses.completed
  );
}
export function firstTool(view: PlayerView) {
  return (
    view.grandPlan !== null &&
    view.grandPlan.title ===
      gameContent.grandPlans?.plans.find((p) => p.id === "one-tool")?.title
  );
}
function recovery(view: PlayerView, notes: TutorialRecord) {
  if (notes.decision) return t.tutorialLost;
  const status = view.grandPlan?.status;
  if (status && status === gameContent.grandPlans?.statuses.failed)
    return t.tutorialFailed;
  if (status && status === gameContent.grandPlans?.statuses.completed)
    return t.tutorialPending;
  if (firstTool(view) && view.month <= 6)
    return notes.reviewed ? t.tutorialAfterReview : t.tutorialRecoverTool;
  return t.tutorialNoOpening;
}
export function tutorialPlan(view: PlayerView, notes: TutorialRecord) {
  if (floorNumber(view.job.id) > 1)
    return [t.tutorialUpper, t.tutorialPlanUpper] as const;
  if (view.step.kind === "results" || view.step.kind === "win")
    return [t.tutorialEnd, t.tutorialEnd] as const;
  if (view.seatCloses !== undefined)
    return [
      view.step.kind === "scene" && view.step.id === "hiring-panel"
        ? t.tutorialMonth7
        : t.tutorialOpenGoal,
      t.tutorialOpenUntil.replace("{month}", String(view.seatCloses)) +
        " " +
        (view.month === 7 ? t.tutorialPlan7 : t.tutorialPlan6),
    ] as const;
  if (view.month >= 6 || notes.decision || notes.workshop) {
    const advice = recovery(view, notes);
    const goal = completed(view)
      ? t.tutorialPendingGoal
      : advice === t.tutorialRecoverTool
        ? t.tutorialSecondChanceGoal
        : t.tutorialRecoverTitle;
    return [
      goal,
      completed(view) ? advice : advice + " " + t.tutorialRecover,
    ] as const;
  }
  return (
    months[view.month - 1] ?? ([t.tutorialFallback, t.tutorialRetry] as const)
  );
}
export interface Lesson {
  text: string;
  hint?: string;
}
function recommend(
  view: PlayerView,
  label: string,
  why: string,
  extra = "",
): Lesson {
  const hint = [t.tutorialTry.replace("{choice}", label), extra]
    .filter(Boolean)
    .join(" ");
  if (view.month <= 2) return { text: hint + " " + why };
  return {
    text: why,
    hint,
  };
}
const mailLessons = new Map([
  ["new-tool", t.tutorialToolChoice],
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

function reply(
  mail: Extract<Mail, { kind: "notification" }>,
  notes: TutorialRecord,
  view: PlayerView,
) {
  const seat = mail.options.find((o) => o.id === "word-with-the-analyst");
  if (seat?.affordable) {
    const repeat = Boolean(notes.approaches?.length);
    if (!notes.revealed)
      return {
        text: [
          notes.prediction ? t.tutorialOwnSeat : t.tutorialPredictTip,
          repeat ? t.tutorialRepeat : "",
        ].join(" "),
      };
    return {
      text: repeat ? t.tutorialRepeat : t.tutorialOwnSeat,
      hint:
        t.tutorialSeatReply.replace("{choice}", seat.label) +
        (repeat ? " " + t.tutorialRepeatHint : ""),
    };
  }
  const report = mail.options.find((o) => o.id === "report");
  const free = mail.options.find(
    (o) => o.affordable && o.costLabel === gameContent.ui.freeLabel,
  );
  const pick = report?.affordable ? report : free;
  if (!pick) return { text: view.hint };
  const demand = mail.options.some((o) => o.id === "stall");
  const why =
    mailLessons.get(mail.id) ?? (demand ? t.tutorialDemand : t.tutorialFree);
  return recommend(
    view,
    pick.label,
    [seat?.blockedBy, report?.blockedBy, why].filter(Boolean).join(" "),
    mail.id === "new-tool" ? t.tutorialToolHint : "",
  );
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

function workshopResult(view: PlayerView, notes: TutorialRecord) {
  const lines: string[] = [];
  if (notes.forecast) {
    lines.push(t.tutorialForecastSaved + " “" + notes.forecast + "”.");
    if (notes.forecast === t.tutorialForecastRisk)
      lines.push(t.tutorialCheckLater);
    else if (view.grandPlan)
      lines.push(
        (notes.forecast === t.tutorialForecastOpen) === completed(view)
          ? t.tutorialMatched
          : t.tutorialDifferent,
      );
  }
  switch (notes.workshop) {
    case "screenshot-on-the-note":
      lines.push(t.tutorialWorkshopAfter);
      break;
    case "load-the-real-figures":
    case "launch-it-as-theirs":
      lines.push(t.tutorialRealLaunch);
      break;
    default:
      if (notes.workshop) lines.push(t.tutorialNoLaunch);
  }
  lines.push(
    planStatus(view),
    completed(view) ? t.tutorialPending : t.tutorialRecoverTool,
  );
  return lines.join(" ");
}

function aftermath(
  view: PlayerView,
  result: NonNullable<PlayerView["result"]>,
  notes: TutorialRecord,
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
      if (action === "boss-office")
        return notes.praised ? t.tutorialPraiseAfter : t.tutorialCatchAfter;
      if (action === "meeting-hiring")
        return view.seatCloses
          ? t.tutorialIndependentAfter
          : t.tutorialHireAfter;
      const promise = view.promises.find((p) => p.month === view.month);
      if (action === "meeting-budget" && promise)
        return [
          promise.status + ".",
          t.tutorialPromiseAfter,
          promise.status === gameContent.promises?.statuses.refused
            ? t.tutorialRefused
            : t.tutorialAccepted,
        ].join(" ");
      if (action === "meeting-lessons")
        return notes.blame ? t.tutorialBlameAfter : t.tutorialObserve;
      if (action === "meeting-workshop") return workshopResult(view, notes);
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

export function tutorialLesson(
  view: PlayerView,
  result: boolean,
  travelling: boolean,
  mail: Mail | undefined,
  notes: TutorialRecord,
): Lesson {
  if (travelling) return { text: t.tutorialLift };
  if (
    result &&
    view.result &&
    notes.justEscaped &&
    notes.forecast === t.tutorialForecastRisk
  )
    return { text: t.tutorialBillMatched + " " + t.tutorialBillAfter };
  if (result && view.result)
    return {
      text: notes.justEscaped
        ? t.tutorialBillAfter
        : aftermath(view, view.result, notes),
    };
  const step: Step | Mail = mail ?? view.step;
  switch (step.kind) {
    case "results":
    case "win":
      return { text: t.tutorialEnd };
    case "scene": {
      const retry = step.options.find(
        (o) => o.id === "screenshot-for-the-review",
      );
      if (retry)
        return recommend(
          view,
          retry.label,
          t.tutorialLastChance,
          t.tutorialHintLater,
        );
      if (step.id === "hiring-panel")
        return {
          text: view.seatCloses ? t.tutorialIndependent : t.tutorialHireNoSeat,
          hint: t.tutorialIndependentHint,
        };
      const special = step.options.find((o) =>
        [
          "take-the-blame",
          "screenshot-on-the-note",
          "promise-stationery",
        ].includes(o.id),
      );
      const choice =
        special ?? (meetings.has(step.id) ? step.options[0] : undefined);
      const workshop = step.id === "ideas-workshop";
      const why = workshop
        ? t.tutorialWorkshop
        : special?.id === "promise-stationery"
          ? t.tutorialPromise
          : (meetings.get(step.id) ?? t.tutorialObserve);
      return choice
        ? recommend(
            view,
            choice.label,
            why,
            special?.id === "screenshot-on-the-note"
              ? t.tutorialScreenshot
              : "",
          )
        : { text: why };
    }
    case "escape": {
      const choice = step.escapes.filter((e) => !e.needs).at(-1);
      const why =
        (step.id === "tool-hollow-landed" ? t.tutorialToolBill + " " : "") +
        t.tutorialEscapeChoice;
      return choice ? recommend(view, choice.label, why) : { text: view.hint };
    }
    case "find-out":
      return {
        text:
          view.month === 2 &&
          step.sources.every((p) => p.id !== "analyst") &&
          step.subjects.some((p) => p.id === "analyst")
            ? t.tutorialAsk
            : t.tutorialFind,
      };
    case "story": {
      const review = view.seatCloses
        ? view.seatCloses === view.month
          ? t.tutorialReview7
          : t.tutorialRecoveryReview
        : view.month >= 5
          ? recovery(view, notes)
          : (months[view.month - 1]?.[2] ?? t.tutorialStory);
      return {
        text: [
          project(view),
          review,
          ...view.gauges.flatMap((g) =>
            g.moves.filter((m) => m.month === view.month).map((m) => m.note),
          ),
          t.tutorialReviewMoves,
        ].join(" "),
      };
    }
    case "notice":
      if (step.decided) return { text: t.tutorialNoSeat };
      if (view.inbox.items.some(isSeat)) return { text: t.tutorialVacancy };
      return {
        text: mail ? t.tutorialRead : planStatus(view) || t.tutorialResult,
      };
    case "notification": {
      if (mail) return reply(step, notes, view);
      return {
        text:
          t.tutorialInbox.replace("{subject}", step.subject) +
          " " +
          (isSeat(step)
            ? t.tutorialSeatOpen
            : (mailLessons.get(step.id) ?? t.tutorialOpenMail)),
      };
    }
    case "actions": {
      const hint = floorTip(view, notes);
      if (view.month <= 2) return { text: hint };
      const meeting = view.hotspots.some(
        (h) => h.id.startsWith("meeting") && h.state === "available",
      );
      return {
        text:
          (view.month >= 6 || notes.workshop !== undefined) && !view.seatCloses
            ? recovery(view, notes)
            : meeting
              ? t.tutorialFloorChoice
              : t.tutorialSpare,
        hint,
      };
    }
  }
}
