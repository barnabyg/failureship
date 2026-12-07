import { panelText } from "../content";
import type { ChartEntry } from "../engine";
import { Chart } from "./Chart";
import { monthLabel } from "./Notebook";
import { Panel } from "./Panel";
import { StandingBar } from "./StandingBar";
import { Section, count, type Results } from "./ResultsSection";
import { ResultsPeople } from "./ResultsPeople";
import { ResultsEvents } from "./ResultsEvents";
import { ResultsEvidence, toldLine } from "./ResultsEvidence";

export function ResultsPanel({
  step,
  orgChart,
  onPlayAgain,
  onNewRun,
}: {
  step: Results;
  orgChart: readonly ChartEntry[];
  onPlayAgain: () => void;
  onNewRun: () => void;
}) {
  return (
    <Panel testId="panel-results" title={step.title} wide>
      <p>{step.intro}</p>
      {step.ending.text !== null && (
        <p className="callout" data-testid="results-ending">
          {step.ending.text}
        </p>
      )}
      {step.route.length > 0 && (
        <div className="callout" data-testid="results-route">
          <h3>{panelText.resultsRouteHeading}</h3>
          {step.route.map((row, index) => (
            <p key={index} data-testid="result-route">
              {row.text}
            </p>
          ))}
        </div>
      )}
      {step.standing && (
        <div data-testid="result-standing">
          <h3>{panelText.resultsStandingHeading}</h3>
          <p>
            <strong>{step.standing.label}: </strong>
            <StandingBar
              standing={step.standing}
              testId="result-standing-bar"
            />{" "}
            {step.standing.band}. {step.standing.onPaper}
          </p>
          <p>
            {step.standing.decides}
            {step.standing.believes !== null && ` ${step.standing.believes}.`}
          </p>
        </div>
      )}
      {step.vacancies.length > 0 && (
        <Section
          testId="vacancies"
          heading={panelText.resultsVacanciesHeading}
          summary=""
          open
        >
          <div data-testid="result-vacancies">
            {step.vacancies.map((vacancy) => (
              <p key={vacancy.month} data-testid="result-vacancy">
                {vacancy.text}{" "}
                {vacancy.onPaper !== null && (
                  <>
                    <strong>{panelText.decidedOnPaper}: </strong>
                    {vacancy.onPaper}.{" "}
                  </>
                )}
                <strong>{panelText.decidedInFact}: </strong>
                {vacancy.inFact}
              </p>
            ))}
          </div>
        </Section>
      )}
      <p className="results-told" data-testid="results-told">
        {toldLine(step.told)}
      </p>
      <div className="panel-actions results-again">
        <button
          type="button"
          className="primary"
          data-testid="results-play-again"
          onClick={onPlayAgain}
        >
          {panelText.playAgainLabel}
        </button>
        <button type="button" data-testid="results-new-run" onClick={onNewRun}>
          {panelText.newRunLabel}
        </button>
      </div>
      <ResultsPeople step={step} />
      <ResultsEvents step={step} />
      <ResultsEvidence step={step} />
      <Section
        testId="charts"
        heading={panelText.resultsChartsHeading}
        summary=""
      >
        <div className="results-charts">
          <div data-testid="results-org-chart">
            <h3>{panelText.orgChartHeading}</h3>
            <Chart entries={orgChart} />
          </div>
          <div data-testid="results-power-map">
            <h3>{panelText.powerMapHeading}</h3>
            <Chart entries={step.powerMap} />
          </div>
        </div>
      </Section>
      {step.changes.length > 0 && (
        <Section
          testId="changes"
          heading={panelText.resultsChangesHeading}
          summary={count(step.changes)}
        >
          <div data-testid="results-changes">
            {step.changes.map((row, index) => (
              <p key={index} data-testid="result-change">
                <strong>{monthLabel(row.month)}. </strong>
                {row.changed}
              </p>
            ))}
          </div>
        </Section>
      )}
    </Panel>
  );
}
