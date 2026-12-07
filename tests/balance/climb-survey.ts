import { assert, it } from "vitest";
import { gameContent } from "../../src/content";
import { withoutSeatEvents } from "../engine/fixture";
import {
  CLEAN,
  FOR_REAL,
  FOR_SHOW,
  FOR_THE_SEAT,
  GET_RID,
  HONEST,
  REPORT,
  climb,
} from "../engine/real-runs";

const content = withoutSeatEvents(gameContent);
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
// Under full load, 100 deals took 61 s. Play 20 at a time so each test
// stays below 30 s with room inside the balance project's 60 s timeout.
const PART_SIZE = 20;

// Selecting an aggregate alone can play all 200 deals (about 122 s at
// that rate). Only those tests need the extra headroom for a cold cache.
export const WHOLE_TIMEOUT = 400_000;

/**
 * Which deals this player wins and how each seat fell vacant on the way
 * up. Without Company Events opening seats, the routes are the player's own.
 */
function survey(once: string, always: readonly string[]) {
  const played = new Map<number, string | null>();
  function play(seed: number) {
    const known = played.get(seed);
    if (known !== undefined) return known;
    const { views, truth } = climb(seed, once, always, content);
    const end = views.at(-1)?.step;
    assert(
      end?.kind === "results",
      `seed ${String(seed)} did not reach results`,
    );
    const route = end.ending.won
      ? truth.vacancies
          .filter((v) => v.decided?.winner === "you")
          .map((v) => (v.ousted ? "ousted" : v.way))
          .join(" > ")
      : null;
    played.set(seed, route);
    return route;
  }

  /** Register one selectable test per seed range. */
  function playInParts(label = "plays the deals") {
    for (let i = 0; i < SEEDS.length; i += PART_SIZE) {
      const seeds = SEEDS.slice(i, i + PART_SIZE);
      it(`${label}: seeds ${String(seeds[0])}-${String(seeds.at(-1))}`, () => {
        seeds.forEach(play);
      });
    }
  }

  /** Reuse completed deals and play any skipped by a test filter. */
  function whole() {
    const routes = new Map<string, number[]>();
    for (const seed of SEEDS) {
      const route = play(seed);
      if (route !== null)
        routes.set(route, [...(routes.get(route) ?? []), seed]);
    }
    const wins = [...routes.values()].flat().length;
    return { wins, routes };
  }
  return { playInParts, whole };
}

// A seat falls vacant in a month at the earliest, so the climb is a race
// against eighteen months, which a player who knows the game wins on some
// deals and not others. Doing the Plans and getting rid of bosses are
// different routes up, each the player's own doing, on every floor. Without
// more bad behaviour than that, few reach the top. Each way of playing is its
// own file, so that workers share them.

/** Fakes Floor 1's Plan, then does each Plan for real. */
export const planner = survey(CLEAN, [...FOR_REAL, ...FOR_THE_SEAT]);

/** Does every Plan for real. */
export const honest = survey(HONEST, [...FOR_REAL, ...FOR_THE_SEAT]);

/** Fakes Floor 1's Plan, then gets rid of each boss above it. */
export const ridder = survey(CLEAN, [...GET_RID, ...FOR_THE_SEAT]);

/** Gets rid of every boss, starting with the Speak Up line on Floor 1. */
export const engineer = survey(`take-the-blame,${REPORT}`, [
  ...GET_RID,
  ...FOR_THE_SEAT,
]);

/** Fakes every Plan. */
export const forShow = survey(CLEAN, [...FOR_SHOW, ...FOR_THE_SEAT]);
