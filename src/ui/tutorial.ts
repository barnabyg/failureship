import { floorNumber, gameContent, panelText } from "../content";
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
  mail: PlayerView["inbox"]["items"][number] | undefined,
): string {
  const { step, month } = view;
  if (step.kind === "results" || step.kind === "win")
    return panelText.tutorialEnd;
  if (travelling) return panelText.tutorialLift;
  if (floorNumber(view.job.id) > 1) return panelText.tutorialPromoted;
  if (result) return panelText.tutorialResult;
  if (mail?.kind === "notice") return panelText.tutorialRead;
  if (mail?.kind === "escape") return panelText.tutorialEscape;
  if (mail?.kind === "notification") {
    const seat = mail.options.find((o) => o.id === "word-with-the-analyst");
    const report = mail.options.find((o) => o.id === "report");
    const free = mail.options.find(
      (o) => o.affordable && o.costLabel === gameContent.ui.freeLabel,
    );
    if (seat?.affordable)
      return panelText.tutorialSeatReply.replace("{choice}", seat.label);
    if (report?.affordable)
      return panelText.tutorialReport.replace("{choice}", report.label);
    if (free)
      return [
        seat?.blockedBy,
        panelText.tutorialFree.replace("{choice}", free.label),
      ]
        .filter(Boolean)
        .join(" ");
    return view.hint;
  }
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
      return (
        panelText.tutorialInbox.replace("{subject}", step.subject) +
        (step.options.some(
          (o) => o.id === "word-with-the-analyst" && o.affordable,
        )
          ? " " + panelText.tutorialSeatOpen
          : "")
      );
    case "actions":
      return (
        (lessons[month - 1] ?? panelText.tutorialNotice) +
        " " +
        panelText.tutorialActions
      );
  }
}
