import { floorNumber } from "../content";
import type { PlayerView } from "../engine";

const lessons = [
  "Your first target is Team lead. You have three actions a month. Answer the inbox first so you know how many you can spare.",
  "Watch who accepts responsibility. Taking blame can protect a relationship, even when it hurts your record.",
  "At the Quarterly Business Review, compare the official account with the project card. A flattering report can leave real trouble waiting.",
  "Open the Notebook for free. Compare two signs before marking someone's kind. Asking at the photocopier buys another opinion, but costs an action.",
  "Look for your boss's Grand Plan. Getting it counted as done can move your boss upstairs and leave a vacancy.",
  "Spend an inbox action to have a word with the Senior Analyst about the seat. A vacancy lasts two months. Official standing shows your paper case. The person with influence can prefer someone else.",
  "Watch the appointment. Compare who actually decides with the reporting lines on the Org Chart.",
];

export function tutorialTip(
  view: PlayerView,
  result: boolean,
  travelling: boolean,
): string {
  const { step, month } = view;
  if (step.kind === "results" || step.kind === "win")
    return "Review who held power and which clues you trusted. Try another deal and see whether the same tactics still work.";
  if (travelling)
    return "Read the appointment before taking the lift. Who had the final say? Remember which approach worked with them.";
  if (floorNumber(view.job.id) > 1)
    return "You made Team lead. On Floor 2, open the Org Chart and identify your new boss. Bigger Moves carry bigger Bills. Look for another Grand Plan or an opening through Internal Audit. Finish the tutorial to keep playing.";
  if (result)
    return "Read the reaction. Check the Notebook for signs and Your word given for commitments. A good reception today can still leave you owing someone.";
  switch (step.kind) {
    case "scene": {
      const special = step.options.find((o) =>
        ["take-the-blame", "screenshot-on-the-note"].includes(o.id),
      );
      const choice = special ?? step.options[0];
      const why =
        special?.id === "take-the-blame"
          ? "Taking the blame helps set up your boss's Plan on this deal. Passing it on risks making an enemy."
          : special?.id === "screenshot-on-the-note"
            ? "The screenshot sells the Plan cheaply. Doing the work for real avoids the risk of being found out."
            : "Watch how people respond. Compare their behaviour with earlier Notebook entries before trusting them.";
      return choice ? "Try “" + choice.label + "”. " + why : why;
    }
    case "escape":
      return "Take the last available Escape for this route. Shifting blame might spare you, but a failed Escape makes the Bill worse.";
    case "find-out":
      return "Ask about someone whose support you need. Buying information can uncover a Hidden Fact. Check either claim against another source.";
    case "story":
      return "Compare what happened with what went on record. Open Gauges to trace changes. Fawning measures how well flattery pays, but cannot win a seat by itself.";
    case "notice":
      return (
        lessons[month - 1] ??
        "Missed the seat? Study who won and why. Look for another vacancy or restart the tutorial to retrace the route."
      );
    case "notification":
      return "File the Monthly Status Report. Have a word with the Senior Analyst about the seat when offered. Take the free reply elsewhere. Spending an action on a Demand leaves less time to work or gather clues.";
    case "actions":
      return (
        (lessons[month - 1] ??
          "If the seat went elsewhere, study the new boss and watch for another opening.") +
        " Answer the inbox first. Attend the meeting each month, then spend spare actions at your desk. You can trade desk time for intelligence or a private catch-up."
      );
  }
}
