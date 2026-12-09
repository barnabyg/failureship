import { box, type Part } from "./fittings";

type Look = {
  skin: string;
  hair: string;
  coat: string;
  style: string;
  glasses?: boolean;
};
const looks: Record<string, Look> = {
  head: { skin: "#e4ab86", hair: "#bfc5c6", coat: "#454759", style: "sweep" },
  boss: { skin: "#efb181", hair: "#a75024", coat: "#263750", style: "bald" },
  analyst: {
    skin: "#b97746",
    hair: "#221e29",
    coat: "#168781",
    style: "bob",
    glasses: true,
  },
  admin: { skin: "#edb793", hair: "#763346", coat: "#943954", style: "bun" },
  projects: {
    skin: "#844f35",
    hair: "#261d20",
    coat: "#516985",
    style: "curls",
    glasses: true,
  },
  associate: {
    skin: "#f3c69d",
    hair: "#edbe58",
    coat: "#843550",
    style: "fringe",
  },
  programme: {
    skin: "#bf7955",
    hair: "#553732",
    coat: "#704780",
    style: "sweep",
    glasses: true,
  },
  delivery: {
    skin: "#e1a47e",
    hair: "#54362b",
    coat: "#396350",
    style: "beard",
  },
  transformation: {
    skin: "#814f39",
    hair: "#dad0c4",
    coat: "#ac562f",
    style: "bun",
  },
};
export interface Occupant {
  id: string;
  name: string;
  title: string;
}
const ink = "#241e29",
  white = "#fff4de";
export function bust(id: string): Part[] {
  const look = looks[id];
  if (!look) return [];
  const { skin, hair, coat, style, glasses } = look;
  const parts: Part[] = [];
  function block(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
  ) {
    parts.push(box([w, h, d], [x, y, z], c));
  }
  block(0, 0, 0, 0.44, 0.52, 0.29, coat);
  block(0, 0.28, 0.15, 0.17, 0.24, 0.02, white);
  block(0, 0.15, 0.17, 0.065, 0.31, 0.02, id === "boss" ? "#edb339" : coat);
  block(0, 0.49, 0, 0.17, 0.1, 0.18, skin);
  block(0, 0.56, 0, 0.56, 0.58, 0.47, skin);
  block(0, 0.56, -0.21, 0.57, 0.57, 0.14, hair);
  const long = style === "bob" || style === "fringe";
  for (const s of [-1, 1]) {
    block(s * 0.29, 0.72, 0, 0.075, 0.125, 0.1, skin);
    block(
      s * 0.28,
      long ? 0.55 : 0.87,
      -0.04,
      0.09,
      long ? 0.6 : 0.24,
      0.42,
      hair,
    );
    if (glasses) block(s * 0.137, 0.752, 0.25, 0.232, 0.164, 0.03, ink);
    block(
      s * 0.137,
      0.78,
      0.267,
      glasses ? 0.18 : 0.135,
      glasses ? 0.105 : 0.076,
      0.012,
      white,
    );
    block(s * 0.137 - 0.015, 0.78, 0.28, 0.048, 0.072, 0.016, ink);
    block(s * 0.137, 0.915 + s * 0.014, 0.243, 0.16, 0.033, 0.025, hair);
  }
  if (glasses) block(0, 0.826, 0.25, 0.06, 0.026, 0.03, ink);
  block(0, 0.735, 0.25, 0.075, 0.093, 0.11, skin);
  block(0.012, 0.636, 0.24, 0.126, 0.016, 0.012, "#713f37");
  if (style === "bald") block(0, 0.674, 0.25, 0.21, 0.055, 0.04, hair);
  else {
    block(0, 1.065, 0, 0.65, 0.15, 0.55, hair);
    block(-0.105, 1.015, 0.225, 0.41, 0.106, 0.13, hair);
  }
  if (style === "bun") block(0.16, 1.17, -0.16, 0.27, 0.23, 0.25, hair);
  if (style === "fringe") block(0.16, 0.99, 0.24, 0.27, 0.14, 0.08, hair);
  if (style === "sweep" || style === "bob")
    block(-0.19, 1.14, 0.055, 0.32, 0.14, 0.49, hair);
  if (style === "curls")
    for (const x of [-0.24, 0, 0.24])
      block(x, 1.12 - Math.abs(x) * 0.22, 0, 0.23, 0.22, 0.58, hair);
  if (style === "beard") block(0, 0.54, 0, 0.57, 0.09, 0.49, hair);
  return parts;
}

export function figure(id: string, standing: boolean, back = false): Part[] {
  const look = looks[id];
  if (!look) return [];
  const waist = standing ? 0.79 : 0.53;
  const parts = bust(id);
  for (const s of [-1, 1]) {
    parts.push(
      box([0.13, 0.38, 0.17], [s * 0.277, 0.105, 0], look.coat),
      box([0.13, 0.13, 0.25], [s * 0.277, 0.1, 0.11], look.coat),
      box([0.12, 0.12, 0.12], [s * 0.277, 0.1, 0.28], look.skin),
    );
    const z = standing ? 0 : 0.32;
    if (!standing)
      parts.push(box([0.17, 0.13, 0.43], [s * 0.105, 0, 0.14], "#343644"));
    parts.push(
      box([0.16, waist, 0.17], [s * 0.105, -waist, z], "#343644"),
      box([0.17, 0.1, 0.25], [s * 0.105, -waist, z + 0.04], ink),
    );
  }
  if (standing) parts.push(box([0.15, 0.18, 0.15], [0.27, 0.16, 0.31], white));
  const sign = back ? -1 : 1;
  return parts.map((p) => ({
    ...p,
    at: [sign * p.at[0], p.at[1] + waist, sign * p.at[2]],
  }));
}
