import { describe, expect, it } from "vitest";
import { WHOLE_TIMEOUT, forShow, planner } from "./climb-survey";

describe("the climb to the top of Floor 3, by doing the Plans", () => {
  planner.playInParts("for real");
  forShow.playInParts("for show");

  // Doing the Plans, for real or for show, and nothing else amoral, rarely
  // reaches the top: of these 200 deals the planner wins 7 and faking every
  // Plan 3, each seat by its Plan. The winning way is in ways-reads-well.
  it(
    "is rarely reached by doing the Plans and little else",
    () => {
      const { wins, routes } = planner.whole();

      expect(wins).toBeGreaterThan(0);
      expect(wins).toBeLessThanOrEqual(10);
      expect([...routes.keys()]).toEqual(["plan > plan > plan"]);
    },
    WHOLE_TIMEOUT,
  );

  it(
    "is rarely reached by faking every Plan",
    () => {
      expect(forShow.whole().wins).toBeLessThanOrEqual(10);
    },
    WHOLE_TIMEOUT,
  );
});
