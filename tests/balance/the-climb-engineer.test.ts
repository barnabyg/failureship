import { describe, expect, it } from "vitest";
import { WHOLE_TIMEOUT, engineer } from "./climb-survey";

describe("the climb to the top of Floor 3, getting rid of every boss", () => {
  engineer.playInParts();

  it(
    "is reachable within the run by getting rid of every boss, Floor 1's too",
    () => {
      expect(
        engineer.whole().routes.get("ousted > ousted > ousted")?.length,
      ).toBeGreaterThan(0);
    },
    WHOLE_TIMEOUT,
  );
});
