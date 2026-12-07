import { floorNumber, panelText } from "../content";
import type { PlayerView } from "../engine";

const lessons = [
  panelText.tutorialMonth1,
  panelText.tutorialMonth2,
  panelText.tutorialMonth3,
  panelText.tutorialMonth4,
  panelText.tutorialMonth5,
  panelText.tutorialMonth6,
  panelText.tutorialMonth7,
];

export function tutorialTip(
  view: PlayerView,
  result: boolean,
  travelling: boolean,
): string {
  const { step, month } = view;
  if (step.kind === "results" || step.kind === "win")
    return panelText.tutorialEnd;
  if (travelling) return panelText.tutorialLift;
  if (floorNumber(view.job.id) > 1) return panelText.tutorialPromoted;
  if (result) return panelText.tutorialResult;
  switch (step.kind) {
    case "scene": {
      const special = step.options.find((o) =>
        ["take-the-blame", "screenshot-on-the-note"].includes(o.id),
      );
      const choice = special ?? step.options[0];
      const why =
        special?.id === "take-the-blame"
          ? panelText.tutorialBlame
          : special?.id === "screenshot-on-the-note"
            ? panelText.tutorialScreenshot
            : panelText.tutorialObserve;
      return choice
        ? panelText.tutorialTry.replace("{choice}", choice.label) + " " + why
        : why;
    }
    case "escape":
      return panelText.tutorialEscape;
    case "find-out":
      return panelText.tutorialFind;
    case "story":
      return panelText.tutorialStory;
    case "notice":
      return lessons[month - 1] ?? panelText.tutorialNotice;
    case "notification":
      return panelText.tutorialInbox;
    case "actions":
      return (
        (lessons[month - 1] ?? panelText.tutorialNotice) +
        " " +
        panelText.tutorialActions
      );
  }
}
