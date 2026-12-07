import { panelText } from "../content";
import { monthLabel } from "./Notebook";
import { Section, type Results, count } from "./ResultsSection";

/** "You were told 42 things; 11 were false or misleading." */
export function toldLine(told: Results["told"]): string {
  const things =
    told.count === 1
      ? panelText.resultsThingsOne
      : panelText.resultsThings.replace("{n}", String(told.count));
  const wrong =
    told.wrong === 1
      ? panelText.resultsWrongOne
      : panelText.resultsWrong.replace("{n}", String(told.wrong));
  return panelText.resultsTold
    .replace("{things}", things)
    .replace("{wrong}", wrong);
}

function monthsLabel(months: readonly number[]): string {
  return months.length === 1
    ? monthLabel(months[0] ?? 0)
    : panelText.resultsMonthsLabel.replace("{months}", months.join(", "));
}

export function ResultsEvidence({ step }: { step: Results }) {
  const marked = step.marks.filter((row) => row.mark !== null);
  return (
    <>
      <Section
        testId="marks"
        heading={panelText.resultsMarksHeading}
        summary={
          marked.length === 0
            ? panelText.resultsNone
            : panelText.resultsMarksRight
                .replace(
                  "{right}",
                  String(marked.filter((row) => row.correct).length),
                )
                .replace("{marked}", String(marked.length))
        }
      >
        <table className="results">
          <tbody>
            {step.marks.map((row) => (
              <tr key={row.name} data-testid="result-mark">
                <th scope="row">
                  {row.title}
                  <span className="results-title">{row.name}</span>
                </th>
                <td>{row.mark ?? panelText.notebookNoMark}</td>
                <td>{row.truth}</td>
                <td className="results-kind">
                  {row.mark === null
                    ? ""
                    : row.correct
                      ? panelText.resultsMarkRight
                      : panelText.resultsMarkWrong}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
      <Section
        testId="claims"
        heading={panelText.resultsClaimsHeading}
        summary={count(step.claims)}
      >
        {step.claims.length === 0 ? (
          <p data-testid="results-no-claims">{panelText.resultsNoClaims}</p>
        ) : (
          <table className="results">
            <tbody>
              {step.claims.map((claim, index) => (
                <tr key={index} data-testid="result-claim">
                  <th scope="row">
                    {claim.source}
                    <span className="results-title">
                      {monthLabel(claim.month)}
                    </span>
                  </th>
                  <td>
                    {claim.text}
                    <span className="results-title">{claim.motive}</span>
                  </td>
                  <td className="results-kind">
                    {claim.verdict}
                    <span className="results-title">{claim.note}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Section>
      {step.clues.length > 0 && (
        <Section
          testId="clues"
          heading={panelText.resultsCluesHeading}
          summary={toldLine(step.told)}
        >
          <table className="results">
            <tbody>
              {step.clues.map((clue, index) => (
                <tr key={index} data-testid="result-clue">
                  <th scope="row">
                    {clue.source}
                    <span className="results-title">
                      {monthsLabel(clue.months)}
                    </span>
                  </th>
                  <td>{clue.text}</td>
                  <td className="results-kind">
                    {clue.verdict}
                    {clue.count > 1 && (
                      <span
                        className="results-title"
                        data-testid="result-clue-count"
                      >
                        {panelText.resultsTimesTold.replace(
                          "{n}",
                          String(clue.count),
                        )}
                      </span>
                    )}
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
