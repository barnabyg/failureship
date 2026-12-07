import { panelText } from "../content";
import { monthLabel } from "./Notebook";
import { Section, type Results } from "./ResultsSection";

/** The names in a list, or the word for nobody. */
function names(list: readonly { name: string }[]): string {
  return list.length === 0
    ? panelText.resultsNobody
    : list.map((row) => row.name).join(", ");
}

export function ResultsPeople({ step }: { step: Results }) {
  const kinds = new Map<string, number>();
  for (const person of step.characters) {
    kinds.set(person.kind, (kinds.get(person.kind) ?? 0) + 1);
  }
  return (
    <>
      <Section
        testId="rivals"
        heading={panelText.resultsRivalsHeading}
        summary={names(step.rivals)}
        open
      >
        <div data-testid="results-rivals">
          {step.rivals.length === 0 && <p>{panelText.resultsNoRivals}</p>}
          {step.rivals.map((row) => (
            <div key={row.name} data-testid="result-rival">
              <p>
                <strong>
                  {row.title}, {row.name}.{" "}
                </strong>
                {row.competed.join(". ")}.{" "}
                <span className="results-title">
                  {panelText.resultsRivalSince.replace(
                    "{n}",
                    String(row.since),
                  )}
                </span>
              </p>
              {row.didNothing !== null && <p>{row.didNothing}</p>}
              {row.did.length > 0 && (
                <ul>
                  {row.did.map((move, index) => (
                    <li key={index} data-testid="result-rival-move">
                      <strong>{monthLabel(move.month)}. </strong>
                      {move.text}
                      {move.family !== null && ` (${move.family})`}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </Section>
      <Section
        testId="grand-plans"
        heading={panelText.resultsGrandPlansHeading}
        summary={
          step.grandPlans.length === 0
            ? panelText.resultsNone
            : step.grandPlans.map((row) => row.plan).join(", ")
        }
      >
        <div data-testid="results-grand-plans">
          {step.grandPlans.length === 0 && (
            <p>{panelText.resultsNoGrandPlans}</p>
          )}
          {step.grandPlans.map((row) => (
            <p key={row.plan} data-testid="result-grand-plan">
              <strong>{monthLabel(row.month)}. </strong>
              {row.title}, {row.name}: {row.plan}. {row.fate}
              {row.keeper !== null && (
                <span className="results-title">{row.keeper}</span>
              )}
            </p>
          ))}
        </div>
      </Section>
      {step.changed.length > 0 && (
        <Section
          testId="changed"
          heading={panelText.resultsChangedHeading}
          summary={names(step.changed)}
        >
          <div data-testid="results-changed">
            {step.changed.map((row) => (
              <p key={row.name} data-testid="result-changed">
                <strong>{monthLabel(row.month)}. </strong>
                {row.title}, {row.name}: {row.from}. {row.to}.{" "}
                <span className="results-title">{row.why.join(" ")}</span>
              </p>
            ))}
          </div>
        </Section>
      )}
      <Section
        testId="boss"
        heading={panelText.resultsBossHeading}
        summary={`${step.boss.name}, ${step.boss.kind}`}
      >
        <div data-testid="results-boss">
          <p>
            {step.boss.title}, {step.boss.name}:{" "}
            <strong data-testid="result-boss-kind">{step.boss.kind}</strong>
          </p>
          {step.boss.verdict !== null && (
            <p data-testid="result-boss-verdict">{step.boss.verdict}</p>
          )}
          {step.boss.choices.length === 0 ? (
            <p>{panelText.resultsBossNoChoices}</p>
          ) : (
            <table className="results">
              <tbody>
                {step.boss.choices.map((row, index) => (
                  <tr key={index} data-testid="result-boss-choice">
                    <th scope="row">
                      {row.choice}
                      <span className="results-title">
                        {monthLabel(row.month)}
                      </span>
                    </th>
                    <td className="results-kind">{row.landed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Section>
      {step.boss.head !== null && (
        <Section
          testId="head"
          heading={panelText.resultsHeadHeading}
          summary={`${step.boss.head.name}, ${step.boss.head.kind}`}
        >
          <div data-testid="results-head">
            <p>
              {step.boss.head.title}, {step.boss.head.name}:{" "}
              <strong data-testid="result-head-kind">
                {step.boss.head.kind}
              </strong>
            </p>
            <p data-testid="result-head-verdict">{step.boss.head.verdict}</p>
          </div>
        </Section>
      )}
      <Section
        testId="who"
        heading={panelText.resultsWhoHeading}
        summary={[...kinds]
          .map(([kind, n]) => `${kind} ${String(n)}`)
          .join(", ")}
      >
        <table className="results">
          <tbody>
            {step.characters.map((person) => (
              <tr key={person.name} data-testid="result-character">
                <th scope="row">
                  {person.title}
                  <span className="results-title">{person.name}</span>
                </th>
                <td className="results-kind">{person.kind}</td>
                <td>{person.fact ?? panelText.resultsNoFact}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
      {step.beliefs.length > 0 && (
        <Section
          testId="beliefs"
          heading={panelText.resultsBeliefsHeading}
          summary={String(step.beliefs.length)}
        >
          <table className="results">
            <tbody>
              {step.beliefs.map((person) => (
                <tr key={person.name} data-testid="result-belief">
                  <th scope="row">
                    {person.title}
                    <span className="results-title">{person.name}</span>
                  </th>
                  <td className="results-kind">{person.believes}</td>
                  <td>
                    {person.reached.length === 0
                      ? panelText.resultsHeardNothing
                      : person.reached.map((row, index) => (
                          <p key={index} data-testid="result-reached">
                            <strong>{monthLabel(row.month)}. </strong>
                            {row.text} {row.how}
                          </p>
                        ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Section>
      )}
    </>
  );
}
