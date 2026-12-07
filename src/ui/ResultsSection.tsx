import type { ReactNode } from "react";
import { panelText } from "../content";
import type { StepView } from "../engine";

export type Results = Extract<StepView, { kind: "results" }>;

/** A part of the results that folds, with a line in its title saying what is in it. */
export function Section({
  testId,
  heading,
  summary,
  open = false,
  children,
}: {
  testId: string;
  heading: string;
  summary: string;
  open?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      className="results-section"
      data-testid={`results-section-${testId}`}
      open={open}
    >
      <summary>
        <span className="results-section-heading">{heading}</span>
        {summary !== "" && (
          <span className="results-section-summary">: {summary}</span>
        )}
      </summary>
      {children}
    </details>
  );
}

export function count(list: readonly unknown[]): string {
  return list.length === 0 ? panelText.resultsNone : String(list.length);
}
