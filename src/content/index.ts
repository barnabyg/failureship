import actions from "../../content/actions.json";
import balance from "../../content/balance.json";
import behaviours from "../../content/behaviours.json";
import boss from "../../content/boss.json";
import buzzwords from "../../content/buzzwords.json";
import changing from "../../content/changing.json";
import orgChart from "../../content/characters.json";
import deals from "../../content/deals.json";
import demands from "../../content/demands.json";
import dialogs from "../../content/dialogs.json";
import escapes from "../../content/escapes.json";
import events from "../../content/events.json";
import families from "../../content/families.json";
import floors from "../../content/floors.json";
import gauges from "../../content/gauges.json";
import grandPlans from "../../content/grand-plans.json";
import hiddenTruth from "../../content/hidden-truth.json";
import mistakes from "../../content/mistakes.json";
import moves from "../../content/moves.json";
import notebook from "../../content/notebook.json";
import notifications from "../../content/notifications.json";
import officialStory from "../../content/official-story.json";
import overHead from "../../content/over-head.json";
import project from "../../content/project.json";
import promises from "../../content/promises.json";
import reputation from "../../content/reputation.json";
import risks from "../../content/risks.json";
import rivals from "../../content/rivals.json";
import scenes from "../../content/scenes.json";
import sources from "../../content/sources.json";
import standing from "../../content/standing.json";
import threads from "../../content/threads.json";
import ui from "../../content/ui.json";
import vacancies from "../../content/vacancies.json";
import { z } from "zod";
import { ContentError, parseContent } from "../engine";

const {
  hints,
  actionCount,
  claimTitle,
  clueVerdicts,
  costLabel,
  freeLabel,
  blocked,
  bossLanded,
  results,
  gaugeTitles: writtenGaugeTitles,
  ...presentation
} = ui;

export const gameContent = parseContent({
  balance,
  boss,
  overHead,
  mistakes,
  reputation,
  promises,
  deals,
  changing,
  gauges,
  escapes,
  standing,
  families,
  hiddenTruth,
  rivals,
  sources,
  notebook,
  project,
  demands,
  grandPlans,
  vacancies,
  characters: orgChart.characters,
  you: orgChart.you,
  places: orgChart.places,
  behaviours,
  scenes,
  notifications,
  dialogs,
  buzzwords,
  actions,
  moves,
  threads,
  risks,
  events,
  officialStory,
  floors,
  ui: {
    hints,
    actionCount,
    claimTitle,
    clueVerdicts,
    costLabel,
    freeLabel,
    blocked,
    bossLanded,
    results,
  },
});

/** The names of the kinds, for marking suspicions. Nothing about who is which. */
export const kindLabels = {
  believer: gameContent.hiddenTruth.kinds.believer.label,
  incompetent: gameContent.hiddenTruth.kinds.incompetent.label,
  practitioner: gameContent.hiddenTruth.kinds.practitioner.label,
};

const panelSchema = z.strictObject(
  Object.fromEntries(
    [
      "title",
      "tagline",
      "goal",
      "jobHeading",
      "monthHeading",
      "monthLabel",
      "actionsHeading",
      "actionsLeft",
      "buzzwordsHeading",
      "learnedLabel",
      "buzzwordsMore",
      "buzzwordsListHeading",
      "continueLabel",
      "resultHeading",
      "resultHint",
      "resultSpent",
      "resultSpentLast",
      "answerLabel",
      "inboxEmpty",
      "inboxHeading",
      "inboxChoose",
      "inboxToAnswer",
      "inboxNothing",
      "inboxTag",
      "inboxTagNone",
      "inboxHide",
      "inboxToRead",
      "inboxNoAnswer",
      "readInFull",
      "readLess",
      "doneLabel",
      "stepScene",
      "stepFindOut",
      "stepNotice",
      "stepEscape",
      "stepStory",
      "landedEvent",
      "landedMove",
      "landedNotice",
      "landedHeading",
      "stepWin",
      "stepResults",
      "whatNext",
      "tooNarrowHeading",
      "tooNarrowText",
      "intranetLabel",
      "mailToLabel",
      "mailSubjectLabel",
      "mailDisclaimer",
      "stampUrgent",
      "stampConfidential",
      "stampAllStaff",
      "newsletterName",
      "newsletterTagline",
      "newsletterIssue",
      "castHeading",
      "signsHeading",
      "withYouLabel",
      "optionsHeading",
      "seedLabel",
      "runMenuLabel",
      "orgChartHeading",
      "projectHeading",
      "projectOwnerLabel",
      "projectRealLabel",
      "projectReportedLabel",
      "openDemandsHeading",
      "grandPlanHeading",
      "grandPlanShortLabel",
      "grandPlanOpens",
      "powerMapHeading",
      "closeLabel",
      "standingHeading",
      "finalWarningLabel",
      "promisesHeading",
      "promisesEmpty",
      "promisesCount",
      "dealsHeading",
      "favoursHeading",
      "gaugesHeading",
      "gaugesNoMoves",
      "milestonesHeading",
      "resultsStandingHeading",
      "resultsMilestonesHeading",
      "resultsNoMilestones",
      "resultsRivalsHeading",
      "resultsNoRivals",
      "resultsRivalSince",
      "resultsGrandPlansHeading",
      "resultsNoGrandPlans",
      "resultsChangedHeading",
      "resultsDealsHeading",
      "resultsFavoursHeading",
      "resultsPromisesHeading",
      "resultsPromiseHeardBy",
      "resultsPromiseHeardByNobody",
      "resultsMistakesHeading",
      "resultsThreadsHeading",
      "resultsRisksHeading",
      "resultsEscapesHeading",
      "resultsEscapeWorked",
      "resultsEscapeFailed",
      "escapeHeading",
      "escapeNeeds",
      "resultsChangesHeading",
      "resultsBeliefsHeading",
      "resultsHeardNothing",
      "resultsWhoHeading",
      "resultsNoFact",
      "findOutSourceHeading",
      "findOutSubjectHeading",
      "notebookHeading",
      "notebookMarksHeading",
      "notebookCluesHeading",
      "notebookEmpty",
      "notebookNoMark",
      "notebookNew",
      "notebookNewClue",
      "notebookEveryone",
      "notebookAbout",
      "notebookMonthCount",
      "resultsMarksHeading",
      "resultsMarkRight",
      "resultsMarkWrong",
      "resultsCluesHeading",
      "resultsFactEventsHeading",
      "resultsBossHeading",
      "resultsBossNoChoices",
      "resultsHeadHeading",
      "resultsPlayedHeading",
      "resultsClaimsHeading",
      "resultsNoClaims",
      "resultsMonthLabel",
      "resultsMonthsLabel",
      "resultsTold",
      "resultsThings",
      "resultsThingsOne",
      "resultsWrong",
      "resultsWrongOne",
      "resultsTimesTold",
      "resultsChartsHeading",
      "resultsMarksRight",
      "resultsNobody",
      "resultsNone",
      "playAgainLabel",
      "seedInputLabel",
      "seedRefused",
      "restartLabel",
      "newRunLabel",
      "tutorialMonth1",
      "tutorialMonth2",
      "tutorialMonth3",
      "tutorialMonth4",
      "tutorialMonth5",
      "tutorialMonth6",
      "tutorialMonth7",
      "tutorialPlan1",
      "tutorialPlan2",
      "tutorialPlan3",
      "tutorialPlan4",
      "tutorialPlan5",
      "tutorialPlan6",
      "tutorialPlan7",
      "tutorialPlanUpper",
      "tutorialUpper",
      "tutorialStrategy",
      "tutorialFallback",
      "tutorialRetry",
      "tutorialEnd",
      "tutorialLift",
      "tutorialResult",
      "tutorialBlame",
      "tutorialScreenshot",
      "tutorialObserve",
      "tutorialEscape",
      "tutorialFind",
      "tutorialReview1",
      "tutorialReview2",
      "tutorialReview3",
      "tutorialReview4",
      "tutorialReview5",
      "tutorialReview6",
      "tutorialReview7",
      "tutorialStory",
      "tutorialInbox",
      "tutorialSeatOpen",
      "tutorialSeatReply",
      "tutorialReport",
      "tutorialFree",
      "tutorialRead",
      "tutorialTry",
      "tutorialMeet",
      "tutorialDesk",
      "tutorialProject",
      "tutorialPlanStatus",
      "tutorialBudget",
      "tutorialPub",
      "tutorialPubAfter",
      "tutorialTraining",
      "tutorialDemand",
      "tutorialTownInvite",
      "tutorialLaptops",
      "tutorialDesks",
      "tutorialSlides",
      "tutorialDates",
      "tutorialBonus",
      "tutorialDeal",
      "tutorialDrive",
      "tutorialWelcome",
      "tutorialAlignment",
      "tutorialQuarter",
      "tutorialTown",
      "tutorialCuts",
      "tutorialHalf",
      "tutorialMetric",
      "tutorialHiring",
      "tutorialInduction",
      "tutorialMeetingAfter",
      "tutorialBlameAfter",
      "tutorialWorkshopAfter",
      "tutorialSeatAfter",
      "tutorialWordAfter",
      "tutorialToolBill",
      "tutorialMissed",
      "tutorialDeclined",
      "tutorialSkipped",
      "tutorialPainted",
      "tutorialStalled",
      "tutorialPassed",
      "tutorialClaimAfter",
      "tutorialOpenMail",
      "tutorialFinish",
      "tutorialPlay",
      "tutorialTitle",
      "tutorialStart",
      "tutorialRestart",
      "tutorialHeading",
      "tutorialConfirm",
      "leaveTitle",
      "leaveBody",
      "leaveConfirm",
      "leaveCancel",
      "saveLostTitle",
      "saveLostBody",
      "saveLostConfirm",
      "resultsVacanciesHeading",
      "resultsRouteHeading",
      "decidedOnPaper",
      "decidedInFact",
      "liftRideTitle",
      "liftRideBody",
      "liftRideStepOut",
    ].map((key) => [key, z.string().min(1)]),
  ),
);

/** Checks the panels' words, so that a missing one fails loudly at start-up. */
export function parsePanelText(raw: unknown): typeof presentation {
  const parsed = panelSchema.safeParse(raw);
  if (!parsed.success) throw new ContentError(z.prettifyError(parsed.error));
  return raw as typeof presentation;
}

/** Words used only by the panels, such as button labels. */
export const panelText = parsePanelText(presentation);

/**
 * What each Gauge is, by its id in gauges.json, for its tooltip in the header.
 * A Gauge with nothing said fails loudly at start-up.
 */
export function parseGaugeTitles(
  raw: unknown,
  gauges: readonly { id: string }[] = [],
): Record<string, string> {
  const schema = z.strictObject(
    Object.fromEntries(gauges.map((g) => [g.id, z.string().min(1)])),
  );
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw new ContentError(z.prettifyError(parsed.error));
  return parsed.data;
}

export const gaugeTitles = parseGaugeTitles(
  writtenGaugeTitles,
  gameContent.gauges,
);

/** A floor's number, counting from the bottom of the tower. */
export function floorNumber(job: string): number {
  return gameContent.floors.findIndex((f) => f.job === job) + 1;
}
