import { useState } from "react";
import { panelText as t } from "../content";
import type { PlayerView } from "../engine";
import { Modal } from "./Modal";
import { monthLabel } from "./Notebook";
import type { TutorialRecord } from "./tutorial-record";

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
              onChange({ ...notes, prediction: guess || t.tutorialUnsure });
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
      {view.promises.map((p) => (
        <p key={p.what}>
          {p.to} · {p.what} · <strong>{p.status}</strong>
        </p>
      ))}
    </>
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
      <p>{notes.opening ?? t.tutorialOpeningFallback}</p>
      <h3>{t.tutorialAppointment}</h3>
      {notes.prediction && (
        <p>
          {t.tutorialYourGuess} <strong>{notes.prediction}</strong>
        </p>
      )}
      {notes.approaches && (
        <p>
          {t.tutorialApproaches}{" "}
          {Array.from(new Set(notes.approaches)).join(" · ")}
        </p>
      )}
      {notes.paper && <p>{notes.paper}</p>}
      <p>{notes.decision ?? t.tutorialLiftSummary}</p>
      {notes.hiring && (
        <p>
          {t.tutorialYourHire} “{notes.hiring}”
        </p>
      )}
      {notes.direct && <p>{t.tutorialDirect}</p>}
      {notes.prediction && <p>{t.tutorialGuessAgain}</p>}
      {notes.blame && <p>{t.tutorialBlameCost}</p>}
      <Consequences view={view} all />
      <h3>{t.tutorialRisks}</h3>
      {notes.toolBill && <p>{t.tutorialToolAfter}</p>}
      {notes.bonus && <p>{t.tutorialBonusRisk}</p>}
      <p>{t.tutorialPlanUpper}</p>
      <button type="button" className="primary" onClick={onFinish}>
        {t.tutorialFinish}
      </button>
    </Modal>
  );
}
