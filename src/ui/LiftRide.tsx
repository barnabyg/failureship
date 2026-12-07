import { useEffect, useRef, useState } from "react";
import { floorOf } from "../engine";
import { Tower } from "../tower/tower";
import "./lift.css";
import { gameContent, panelText } from "../content";
import { Modal } from "./Modal";

/**
 * A ride in the lift, from one floor to another, by their jobs. It waits until
 * the news that caused it has been read, so it opens only once `riding` is set.
 */
export interface Ride {
  from: string;
  to: string;
  riding: boolean;
}

const rideKey = "failureship.ride";

/** A floor's number, counting from the bottom of the tower. */
function floorNumber(job: string): number {
  return gameContent.floors.findIndex((f) => f.job === job) + 1;
}

/** The ride the player had not finished, if any, so that a reload keeps it. */
export function readRide(): Ride | null {
  try {
    const saved = window.localStorage.getItem(rideKey);
    return saved === null ? null : (JSON.parse(saved) as Ride);
  } catch {
    return null;
  }
}

export function writeRide(ride: Ride | null): void {
  try {
    if (ride === null) window.localStorage.removeItem(rideKey);
    else window.localStorage.setItem(rideKey, JSON.stringify(ride));
  } catch {
    // With storage refused, a reload simply skips the ride.
  }
}

export function LiftRide({
  ride,
  onStepOut,
}: {
  ride: Ride;
  onStepOut: () => void;
}) {
  const windowRef = useRef<HTMLDivElement>(null);
  const exit = useRef<HTMLButtonElement>(null);
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    if (arrived) exit.current?.focus();
  }, [arrived]);
  const from = floorNumber(ride.from);
  const to = floorNumber(ride.to);
  const up = to > from;
  const departure = floorOf(gameContent, ride.from);
  const destination = floorOf(gameContent, ride.to);
  useEffect(() => {
    const element = windowRef.current;
    if (!element) return;
    const tower = new Tower(element, departure.rooms, () => undefined);
    const resize = new ResizeObserver(() => {
      tower.resize();
    });
    resize.observe(element);
    const stop = tower.rideTo(destination.rooms, up, () => {
      setArrived(true);
    });
    return () => {
      stop();
      resize.disconnect();
      tower.dispose();
    };
  }, [departure, destination, up]);
  return (
    <Modal
      wide
      testId="lift-ride"
      title={panelText.liftRideTitle}
      onClose={() => {
        if (arrived) onStepOut();
      }}
    >
      <div className="lift-cabin" data-direction={up ? "up" : "down"}>
        <div className="lift-display" role="status" data-testid="lift-display">
          <span aria-hidden="true">{arrived ? "●" : up ? "▲" : "▼"}</span>
          {arrived ? to : from} ·{" "}
          {arrived ? destination.title : departure.title}
        </div>
        <div className="lift-window" ref={windowRef} aria-hidden="true" />
      </div>
      <p className="lift-ride" data-testid="lift-ride-floors">
        {panelText.liftRideBody
          .replace("{from}", String(from))
          .replace("{to}", String(to))}
      </p>
      <button
        type="button"
        className="primary"
        ref={exit}
        disabled={!arrived}
        data-testid="lift-step-out"
        onClick={onStepOut}
      >
        {panelText.liftRideStepOut}
      </button>
    </Modal>
  );
}
