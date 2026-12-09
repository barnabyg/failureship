import { createContext, useContext } from "react";
import { gameContent } from "../content";
import { bust } from "../tower/people";

// Project the same solids as the floor, without requiring a second WebGL context.
function portrait(id: string) {
  const parts = bust(id).sort(
    (a, b) => a.at[2] + a.size[2] / 2 - (b.at[2] + b.size[2] / 2),
  );
  if (!parts.length) return null;
  return (
    <svg
      className="portrait"
      aria-hidden="true"
      data-character={id}
      viewBox="-45 0 90 100"
    >
      {parts.map(({ at: [x, y, z], size: [w, h, d], colour }, i) => {
        const left = 100 * (x - w / 2 + 0.22 * (z + d / 2)),
          top = 100 * (1.4 - y - h / 2 + 0.09 * (z + d / 2));
        const dx = 22 * d,
          dy = 9 * d;
        const side = [0, 0, -dx, -dy, -dx, 100 * h - dy, 0, 100 * h].join(" ");
        return (
          <g
            key={i}
            transform={`translate(${String(left)} ${String(top)})`}
            fill={colour}
          >
            <polygon
              points={[0, 0, -dx, -dy, 100 * w - dx, -dy, 100 * w, 0].join(" ")}
            />
            <polygon points={side} />
            <polygon fill="#000" opacity=".23" points={side} />
            <rect width={100 * w} height={100 * h} />
          </g>
        );
      })}
    </svg>
  );
}
const portraits = gameContent.characters.map(({ name, id }) => ({
  name,
  image: portrait(id),
}));
export const BossId = createContext("");
export function BossPortrait() {
  const id = useContext(BossId);
  const boss = gameContent.characters.find((c) => c.id === id);
  return boss ? <Portrait name={boss.name} /> : null;
}
export function Portrait({ name }: { name: string }) {
  return (
    portraits.find(
      (p) =>
        name === p.name ||
        name.endsWith(", " + p.name) ||
        name === "From: " + p.name,
    )?.image ?? null
  );
}
