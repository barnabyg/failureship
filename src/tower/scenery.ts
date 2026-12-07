import { box, cylinder, pottedPlant, type Part } from "./fittings";

const records = {
  wall: "#b8b7a2",
  floor: "#818b76",
  wood: "#768281",
  trim: "#dee9d9",
  seat: "#667e72",
  sun: "#e5fff8",
};
const partners = {
  wall: "#884729",
  floor: "#c5824c",
  wood: "#794029",
  trim: "#ffe0a0",
  seat: "#aa542a",
  sun: "#ffd3a5",
};
const club = {
  wall: "#163937",
  floor: "#59342b",
  wood: "#401f18",
  trim: "#efb64d",
  seat: "#982a34",
  sun: "#ffb678",
};
export function palette(floor: number) {
  return floor === 1 ? records : floor === 2 ? partners : club;
}
export const lampPositions = [-6.1, -2.7, 2.7, 6.1];
export const wallHeight = 4.4;

function lighting(floor: number, x: number): Part[] {
  const { wood, trim } = palette(floor);
  const glow = { glow: trim };
  if (floor === 1)
    return [
      box([1.95, 0.09, 0.24], [x, 3.96, -1], wood),
      box([1.91, 0.06, 0.23], [x, 3.92, -0.98], trim, glow),
    ];
  const cluster = floor >= 3;
  return (cluster ? [-0.48, 0, 0.48] : [0]).flatMap((offset) => {
    const y = cluster && offset === 0 ? 4.16 : 3.82;
    return [
      cylinder(0.022, 4.8 - y, [x + offset, y, -1], wood),
      cylinder(cluster ? 0.39 : 0.85, 0.45, [x + offset, y - 0.225, -1], trim),
      cylinder(
        cluster ? 0.31 : 0.73,
        0.12,
        [x + offset, y - 0.27, -1],
        trim,
        glow,
      ),
    ];
  });
}
function seating(floor: number, side: number): Part[] {
  const { seat, wood, trim } = palette(floor);
  // Keep the seating in the strip in front of the desks' click targets.
  const x = side * 3.35,
    z = 3.53,
    table = x - side * 0.98;
  const parts = [
    box([0.88, 0.36, 0.74], [x, 0.03, z], seat),
    box([0.88, 0.56, 0.16], [x, 0.29, z + 0.3], seat),
    ...[-0.39, 0.39].map((dx) =>
      box([0.12, 0.32, 0.72], [x + dx, 0.27, z], seat),
    ),
    cylinder(0.09, 0.5, [table, 0, z], trim),
    cylinder(0.72, 0.07, [table, 0.49, z], wood),
    ...pottedPlant(table, 0.56, z, 1),
  ];
  if (floor >= 3)
    parts.push(
      box([2.9, 0.44, 0.66], [side * 5.45, 0.06, 3.54], seat),
      box([2.9, 0.68, 0.13], [side * 5.45, 0.36, 3.8], seat),
      ...[-3, -2, -1, 0, 1, 2, 3].map((i) =>
        box([0.05, 0.05, 0.04], [side * 5.45 + i * 0.36, 0.76, 3.87], trim),
      ),
    );
  return parts;
}

/** The shell's two painted surfaces are added by the renderer. */
export function floorScenery(floor: number): Part[] {
  const { wall, wood, trim } = palette(floor);
  const parts = [
    box([16.2, 0.32, 8.15], [0, -0.35, 0], wall),
    ...lampPositions.flatMap((x) => lighting(floor, x)),
  ];
  for (const side of [-1, 1]) {
    const x = side * 7.96;
    parts.push(
      box([0.14, wallHeight, 8], [x, 0, 0], wall),
      box([0.2, 0.07, 8], [x, wallHeight, 0], floor === 1 ? wood : trim),
      ...pottedPlant(side * 7.38, 0, side < 0 ? 1.4 : 0.5, 3),
    );
    if (floor === 1) {
      parts.push(
        box([0.18, 2, 8], [x, 0, 0], "#6b7968"),
        box([0.2, 0.07, 8], [x, 2, 0], wood),
      );
      for (let j = 0; j < 4; j++) {
        const file = side * (2 + j * 0.55);
        parts.push(box([0.52, 1.16, 0.6], [file, 0, -3.56], wood));
        for (const y of [0.3, 0.64, 0.98])
          parts.push(box([0.22, 0.07, 0.02], [file, y, -3.25], "#f5f0db"));
      }
    } else {
      parts.push(...seating(floor, side));
      for (let i = 0; i < 16; i++)
        parts.push(box([0.22, 3.9, 0.055], [x, 0, -3.75 + i * 0.5], wood));
      if (floor >= 3)
        for (const y of [0.35, 1.35, 3.92])
          parts.push(box([0.24, 0.055, 8], [x, y, 0], trim));
    }
  }
  if (floor >= 3)
    parts.push(box([16, 0.035, 0.02], [0, -0.16, 4.08], trim, { glow: trim }));
  return parts;
}
