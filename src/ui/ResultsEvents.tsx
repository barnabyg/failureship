import { panelText } from "../content";
import { monthLabel } from "./Notebook";
import { Section, type Results, count } from "./ResultsSection";

export function ResultsEvents({ step }: { step: Results }) {
  return (
    <>
      {step.promises.length > 0 && (
        <Section
          testId="promises"
          heading={panelText.resultsPromisesHeading}
          summary={count(step.promises)}
        >
          <div data-testid="results-promises">
            {step.promises.map((row, index) => (
              <p key={index} data-testid="result-promise">
                <strong>{monthLabel(row.month)}. </strong>
                {row.to}: {row.what}. {row.status}.{" "}
                <span className="results-title">
                  {row.heardBy.length > 0
                    ? `${panelText.resultsPromiseHeardBy} ${row.heardBy.join(", ")}.`
                    : panelText.resultsPromiseHeardByNobody}
                </span>
              </p>
            ))}
          </div>
        </Section>
      )}
      {step.deals.length + step.favours.length > 0 && (
        <Section
          testId="deals"
          heading={
            step.deals.length > 0
              ? panelText.resultsDealsHeading
              : panelText.resultsFavoursHeading
          }
          summary={String(step.deals.length + step.favours.length)}
        >
          <div data-testid="results-deals">
            {step.deals.length > 0 && step.favours.length > 0 && (
              <h3>{panelText.resultsDealsHeading}</h3>
            )}
            {step.deals.map((row, index) => (
              <p key={index} data-testid="result-deal">
                <strong>{monthLabel(row.month)}. </strong>
                {row.with}: {row.what}. {row.status}. {row.worth}
              </p>
            ))}
            {step.deals.length > 0 && step.favours.length > 0 && (
              <h3>{panelText.resultsFavoursHeading}</h3>
            )}
            {step.favours.map((line) => (
              <p key={line} data-testid="result-favour">
                {line}
              </p>
            ))}
          </div>
        </Section>
      )}
      {step.threads.length > 0 && (
        <Section
          testId="threads"
          heading={panelText.resultsThreadsHeading}
          summary={count(step.threads)}
        >
          <div data-testid="results-threads">
            {step.threads.map((row, index) => (
              <div key={index} data-testid="result-thread">
                <p>
                  <strong>{monthLabel(row.startedIn)}. </strong>
                  {row.started}
                </p>
                <p>
                  <strong>{monthLabel(row.playedIn)}. </strong>
                  {row.playedOut}
                </p>
              </div>
            ))}
          </div>
        </Section>
      )}
      {step.escapes.length > 0 && (
        <Section
          testId="escapes"
          heading={panelText.resultsEscapesHeading}
          summary={count(step.escapes)}
        >
          <div data-testid="results-escapes">
            {step.escapes.map((row, index) => (
              <p
                key={index}
                data-testid="result-escape"
                data-worked={row.worked}
              >
                <strong>{monthLabel(row.month)}. </strong>
                {row.title}: {row.label}.{" "}
                {row.worked
                  ? panelText.resultsEscapeWorked
                  : panelText.resultsEscapeFailed}{" "}
                {row.why.join(" ")}
                <span className="results-title">{row.kind}</span>
              </p>
            ))}
          </div>
        </Section>
      )}
      {step.risks.length > 0 && (
        <Section
          testId="risks"
          heading={panelText.resultsRisksHeading}
          summary={count(step.risks)}
        >
          <div data-testid="results-risks">
            {step.risks.map((row, index) => (
              <p key={index} data-testid="result-risk">
                <strong>{monthLabel(row.addedIn)}. </strong>
                {row.note} {row.fate}
                {row.cameOutIn !== null && (
                  <span className="results-title">{row.motive}</span>
                )}
              </p>
            ))}
          </div>
        </Section>
      )}
      {step.mistakes.length > 0 && (
        <Section
          testId="mistakes"
          heading={panelText.resultsMistakesHeading}
          summary={count(step.mistakes)}
        >
          <ul>
            {step.mistakes.map((row, index) => (
              <li key={index} data-testid="result-mistake">
                <strong>{monthLabel(row.month)}. </strong>
                {row.choice}
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Section
        testId="milestones"
        heading={panelText.resultsMilestonesHeading}
        summary={
          step.milestones.length === 0
            ? panelText.resultsNone
            : step.milestones.map((row) => row.title).join(", ")
        }
      >
        {step.milestones.length === 0 ? (
          <p>{panelText.resultsNoMilestones}</p>
        ) : (
          <ul>
            {step.milestones.map((row) => (
              <li key={row.title} data-testid="result-milestone">
                <strong>{monthLabel(row.month)}. </strong>
                {row.title}
              </li>
            ))}
          </ul>
        )}
      </Section>
      {step.factEvents.length > 0 && (
        <Section
          testId="fact-events"
          heading={panelText.resultsFactEventsHeading}
          summary={count(step.factEvents)}
        >
          <div data-testid="results-fact-events">
            {step.factEvents.map((event, index) => (
              <p key={index} data-testid="result-fact-event">
                <strong>{monthLabel(event.month)}. </strong>
                {event.note}
                {event.fact !== null && ` ${event.fact}`}
              </p>
            ))}
          </div>
        </Section>
      )}
      {step.played.length > 0 && (
        <Section
          testId="played"
          heading={panelText.resultsPlayedHeading}
          summary={
            [...step.played].sort((a, b) => b.count - a.count)[0]?.family ?? ""
          }
        >
          <table className="results">
            <tbody>
              {step.played.map((row) => (
                <tr key={row.family} data-testid="result-family">
                  <th scope="row">{row.family}</th>
                  <td className="results-kind">{row.count}</td>
                  <td>{row.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
      )}
    </>
  );
}
