import { useState } from "react";
import { gameContent, panelText as t } from "../content";
import type { PlayerView } from "../engine";
import { Modal } from "./Modal";
import { monthLabel } from "./Notebook";
import { firstTool, type Lesson } from "./tutorial";
import type { TutorialRecord } from "./tutorial-record";

export function Roadmap() {
  return (
    <>
      <h3>{t.tutorialOverview}</h3>
      <ol>
        {[
          t.tutorialRouteOpen,
          t.tutorialRouteFind,
          t.tutorialRouteSupport,
          t.tutorialRouteProtect,
        ].map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ol>
      <p>{t.tutorialReality}</p>
      <p>{t.tutorialFade}</p>
    </>
  );
}
export function PlanLesson({ view }: { view: PlayerView }) {
  if (!view.grandPlan) return null;
  return (
    <>
      <h3>{t.tutorialPlanLesson}</h3>
      <p>{t.tutorialPlanExplain}</p>
      <p>
        <strong>
          {view.grandPlan.title} · {view.grandPlan.status}
        </strong>{" "}
        {view.grandPlan.what}
      </p>
      <p>{firstTool(view) ? t.tutorialPlanPaths : t.tutorialLaterPlan}</p>
    </>
  );
}
export function Advice({
  lesson,
  onPredict,
  onStrategy,
  workshop,
  notes,
  onChange,
}: {
  lesson: Lesson;
  onPredict: (() => void) | undefined;
  onStrategy: () => void;
  workshop: boolean;
  notes: TutorialRecord;
  onChange: (notes: TutorialRecord) => void;
}) {
  const [shown, setShown] = useState(false);
  return (
    <>
      <p data-testid={shown && lesson.hint ? "suggestion" : "advice"}>
        {shown && lesson.hint ? lesson.hint : lesson.text}
      </p>
      {workshop && (
        <label className="forecast">
          {t.tutorialForecast}
          <select
            value={notes.forecast ?? ""}
            onChange={(e) => {
              onChange({ ...notes, forecast: e.target.value });
            }}
          >
            <option value="">{t.tutorialUnsure}</option>
            {[
              t.tutorialForecastOpen,
              t.tutorialForecastWait,
              t.tutorialForecastRisk,
            ].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      )}
      <div className="lesson-actions">
        {onPredict && (
          <button type="button" className="primary" onClick={onPredict}>
            {t.tutorialPredict}
          </button>
        )}
        {lesson.hint && (
          <>
            <button
              data-testid="tutorial-hint"
              type="button"
              aria-expanded={shown}
              onClick={() => {
                setShown(!shown);
              }}
            >
              {shown ? t.tutorialHideHint : t.tutorialHint}
            </button>
          </>
        )}
        <button type="button" onClick={onStrategy}>
          {t.tutorialStrategy}
        </button>
      </div>
    </>
  );
}
export function ReadBoss({ view }: { view: PlayerView }) {
  const signs = view.notebook.clues
    .filter((c) => c.about.includes("boss"))
    .slice(-3);
  return (
    <>
      <h3>{t.tutorialReadBoss}</h3>
      <p>{t.tutorialBossExample}</p>
      {signs.length > 0 && (
        <>
          <strong>{t.tutorialBossSigns}</strong>
          <ul>
            {signs.map((c, i) => (
              <li key={i}>
                {monthLabel(c.month)} · {c.text}
              </li>
            ))}
          </ul>
        </>
      )}
      <p>{t.tutorialBossTest}</p>
    </>
  );
}
export function ReadingPeople() {
  return (
    <details className="lesson" open>
      <summary>{t.tutorialKinds}</summary>
      <p>{t.tutorialBeliever}</p>
      <p>{t.tutorialIncompetent}</p>
      <p>{t.tutorialPractitioner}</p>
      <p>{t.tutorialMark}</p>
    </details>
  );
}

export function Prediction({
  view,
  notes,
  onChange,
  onClose,
}: {
  view: PlayerView;
  notes: TutorialRecord;
  onChange: (notes: TutorialRecord) => void;
  onClose: () => void;
}) {
  const [guess, setGuess] = useState(notes.prediction ?? "");
  const predictionId =
    notes.predictionId ??
    view.notebook.marks.find((p) => p.title === guess)?.id;
  const clues = view.notebook.clues.filter(
    (c) =>
      (c.month === 2 || c.month === 5) &&
      c.about.some((id) => ["analyst", "head", "admin"].includes(id)),
  );
  return (
    <Modal
      wide
      focusTitle
      title={t.tutorialPredict}
      testId="prediction"
      onClose={onClose}
    >
      <p>{clues.length ? t.tutorialCompare : t.tutorialNoClues}</p>
      <ul>
        {clues.map((c, i) => (
          <li key={i}>
            <strong>
              {monthLabel(c.month)} · {c.source}
            </strong>{" "}
            {c.text}
          </li>
        ))}
      </ul>
      {notes.prediction ? (
        <p>
          {t.tutorialYourGuess} <strong>{notes.prediction}</strong>
        </p>
      ) : (
        <label>
          {t.tutorialGuess}{" "}
          <select
            className="tutorial-guess"
            value={guess}
            onChange={(e) => {
              setGuess(e.target.value);
            }}
          >
            <option value="">{t.tutorialUnsure}</option>
            {view.notebook.marks.map((p) => (
              <option key={p.id} value={p.title}>
                {p.title} · {p.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {notes.revealed ? (
        <p>{t.tutorialReason}</p>
      ) : (
        <div className="panel-actions">
          <button
            type="button"
            onClick={() => {
              onChange({
                ...notes,
                predictionId,
                prediction: guess || t.tutorialUnsure,
                revealed: true,
              });
            }}
          >
            {t.tutorialReveal}
          </button>
          <button
            type="button"
            onClick={() => {
              onChange({
                ...notes,
                predictionId,
                prediction: guess || t.tutorialUnsure,
              });
              onClose();
            }}
          >
            {t.tutorialDecide}
          </button>
        </div>
      )}
      <button type="button" onClick={onClose}>
        {t.closeLabel}
      </button>
    </Modal>
  );
}

export function Consequences({
  view,
  all = false,
}: {
  view: PlayerView;
  all?: boolean;
}) {
  const changes = view.gauges
    .flatMap((g) =>
      g.moves
        .filter((m) => all || m.month === view.month)
        .map((m) => ({ ...m, label: g.label })),
    )
    .sort((a, b) => a.month - b.month);
  return (
    <>
      <h3>{t.tutorialDelayed}</h3>
      <p>{t.tutorialGauges}</p>
      {!all && !changes.length && <p>{t.tutorialNoChanges}</p>}
      <ul>
        {changes.map((m, i) => (
          <li key={i}>
            <strong>
              {monthLabel(m.month)} · {m.label} {m.by > 0 ? "+" : ""}
              {m.by}
            </strong>{" "}
            {m.note}
          </li>
        ))}
      </ul>
      {!all &&
        view.promises.map((p) => (
          <p key={p.what}>
            {p.to} · {p.what} · <strong>{p.status}</strong>
          </p>
        ))}
    </>
  );
}

function predictionFeedback(notes: TutorialRecord) {
  if (!notes.prediction || notes.prediction === t.tutorialUnsure)
    return t.tutorialUncertain;
  if (notes.predictionId && notes.deciderId)
    return notes.predictionId === notes.deciderId
      ? t.tutorialRight
      : t.tutorialWrong;
  if (notes.deciderTitle)
    return notes.prediction === notes.deciderTitle
      ? t.tutorialRight
      : t.tutorialWrong;
  return t.tutorialLiftSummary;
}
// Match the public Gauge entry to its content definition. Never inspect hidden events.
function repaid(view: PlayerView) {
  const changes =
    gameContent.threads
      .find((thread) => thread.startedBy === "took-the-blame")
      ?.outcomes.flatMap((o) => o.gauges) ?? [];
  return view.gauges.some((g) =>
    g.moves.some((m) =>
      changes.some((c) => c.gauge === g.id && c.note === m.note),
    ),
  );
}
export function Debrief({
  view,
  notes,
  onFinish,
}: {
  view: PlayerView;
  notes: TutorialRecord;
  onFinish: () => void;
}) {
  return (
    <Modal
      wide
      focusTitle
      title={t.tutorialComplete}
      testId="tutorial-debrief"
      onClose={onFinish}
    >
      <h3>{t.tutorialOpening}</h3>
      {notes.screenshot && <p>{t.tutorialLaunch}</p>}
      {notes.lateLaunch && <p>{t.tutorialLaterLaunch}</p>}
      <p>{notes.opening ?? t.tutorialOpeningFallback}</p>
      <strong>{t.tutorialAppointment}</strong>
      {notes.prediction && (
        <p>
          {t.tutorialYourGuess} <strong>{notes.prediction}</strong>
        </p>
      )}
      {notes.approaches && (
        <p>
          {t.tutorialApproaches} {notes.approaches.join(" → ")}
        </p>
      )}
      {notes.paper && (
        <p>
          <strong>{t.tutorialDebriefPaper}</strong> {notes.paper}
        </p>
      )}
      <p>{notes.decision ?? t.tutorialLiftSummary}</p>
      {notes.hiring && (
        <p>
          {t.tutorialYourHire} “{notes.hiring}”
        </p>
      )}
      {notes.direct && notes.deciderId === "analyst" && (
        <p>{t.tutorialDirect}</p>
      )}
      {notes.approaches &&
        notes.approaches.length > 1 &&
        notes.approaches.every((a) => a === notes.approaches?.[0]) &&
        notes.direct && <p>{t.tutorialRepeated}</p>}
      <p>{predictionFeedback(notes)}</p>
      <h3>{t.tutorialAgainst}</h3>
      <p>
        {notes.blame
          ? repaid(view)
            ? t.tutorialRepaid
            : t.tutorialBlameCost
          : t.tutorialNoPenalty}
      </p>
      <details className="lesson">
        <summary>{t.tutorialReviewHistory}</summary>
        <Consequences view={view} all />
      </details>
      <h3>{t.tutorialRisks}</h3>
      {notes.toolBill && <p>{t.tutorialToolAfter}</p>}
      {notes.bonus && <p>{t.tutorialBonusRisk}</p>}
      {view.promises.map((p) => (
        <p key={p.what}>
          {p.what} · {p.status}.{" "}
          {p.status === gameContent.promises?.statuses.refused
            ? t.tutorialRefused
            : ""}
        </p>
      ))}
      <p>{t.tutorialPlanUpper}</p>
      <h3>{t.tutorialNextRun}</h3>
      <p>{t.tutorialNextAdvice}</p>
      <button type="button" className="primary" onClick={onFinish}>
        {t.tutorialFinish}
      </button>
    </Modal>
  );
}
