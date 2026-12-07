import { describe, expect, it } from "vitest";
import { WHOLE_TIMEOUT, ridder } from "./climb-survey";

describe("the climb to the top of Floor 3, getting rid of bosses", () => {
  ridder.playInParts();

  it(
    "is reachable within the run by getting rid of each boss above Floor 1",
    () => {
      const { routes } = ridder.whole();

      expect(routes.get("plan > ousted > ousted")?.length).toBeGreaterThan(0);
      for (const route of routes.keys()) expect(route).toMatch(/ousted$/);
    },
    WHOLE_TIMEOUT,
  );
});
