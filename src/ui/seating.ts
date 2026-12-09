import { gameContent } from "../content";
import type { PlayerView, Room } from "../engine";
import type { Occupant } from "../tower/people";

export function seating(rooms: readonly Room[], view: PlayerView) {
  const seats = new Map<string, Occupant[]>();
  const available = view.orgChart.flatMap(({ name, title, reportsTo }) => {
    const character = gameContent.characters.find((c) => c.name === name);
    return character ? [{ id: character.id, name, title, reportsTo }] : [];
  });
  function seat(room: string | undefined, id: string | undefined) {
    const index = available.findIndex((p) => p.id === id);
    if (!room || index < 0) return;
    seats.set(room, [
      ...(seats.get(room) ?? []),
      ...available.splice(index, 1),
    ]);
  }
  const meeting = rooms.find((r) => r.fittings === "meeting-room")?.id;
  const kitchen = rooms.find((r) => r.fittings === "kitchen")?.id;
  const desks = rooms.filter((r) => r.fittings === "desk");
  const step = view.step;
  const inMeeting =
    step.kind === "scene" &&
    gameContent.actions.some((a) => a.place === meeting && a.scene === step.id);
  if (inMeeting) {
    for (const person of step.people)
      seat(meeting, available.find((p) => p.name === person.name)?.id);
  }
  seat(
    desks.find((r) => r.id.startsWith("boss-office"))?.id,
    view.managers.boss,
  );
  seat(
    desks.find((r) =>
      ["head-office", "programme-office", "transformation-office"].includes(
        r.id,
      ),
    )?.id,
    view.managers.head,
  );
  const team = desks.find((r) =>
    ["analyst-desk", "team-desks", "managers-floor"].includes(r.id),
  );
  seat(
    team?.id,
    team?.id === "analyst-desk"
      ? "analyst"
      : available.find((p) => p.reportsTo === gameContent.you.name)?.id,
  );
  seat(
    kitchen,
    available.find((p) => p.id === "admin")?.id ?? available.at(-1)?.id,
  );
  if (!inMeeting)
    for (const person of available.slice(0, 3)) seat(meeting, person.id);
  return seats;
}
