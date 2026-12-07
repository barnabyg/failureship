import * as T from "three";
import floors from "../../../content/floors.json";
import {
  fittingsFor,
  pottedPlant,
  type Fittings,
  type Part,
} from "../../../src/tower/fittings";
import { backdrop, surface } from "./surfaces";

// Each row runs from the Junior employee to the Middle manager.
const schemes = {
  club: [
    ["#b8b7a2", "#818b76", "#768281", "#dee9d9", "#667e72", "#e5fff8"],
    ["#884729", "#c5824c", "#794029", "#ffe0a0", "#aa542a", "#ffd3a5"],
    ["#163937", "#59342b", "#401f18", "#efb64d", "#982a34", "#ffb678"],
  ],
  garden: [
    ["#9eaba4", "#7d9088", "#c3bfa7", "#d5faf3", "#a8b09a", "#e2faff"],
    ["#d68d64", "#dbb37a", "#ca8c56", "#fff2ca", "#397655", "#fff0c8"],
    ["#e9d8ae", "#f7e8c9", "#ac7041", "#ffdf88", "#18785a", "#ffdfaf"],
  ],
  signal: [
    ["#566174", "#3e4654", "#768191", "#ff932d", "#db641f", "#d4e5ff"],
    ["#243862", "#7e94ac", "#bccce3", "#57e9ff", "#1262de", "#a1dfff"],
    ["#231237", "#291e41", "#332040", "#ffad64", "#b83cff", "#ff9ecb"],
  ],
} as const;
export type Direction = keyof typeof schemes;
export type Level = 0 | 1 | 2;
const shapes: Fittings[] = [
  "meeting-room",
  "kitchen",
  "desk",
  "desk",
  "desk",
  "cluttered-desk",
  "photocopier",
];

/** Render one still into the same framing as the game. The real controls stay on top. */
export function illustrate(style: Direction, level: Level) {
  const [wall, floor, wood, trim, accent, sunlight] = schemes[style][level];
  const club = style === "club",
    garden = style === "garden",
    signal = style === "signal";
  const scene = new T.Scene();
  scene.background = new T.Color("#20262b");
  const camera = new T.PerspectiveCamera(
    38,
    innerWidth / innerHeight,
    0.1,
    200,
  );
  camera.position.set(0, 8.5, 18);
  camera.lookAt(0, 2.8, 0);
  const renderer = new T.WebGLRenderer({
    antialias: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  const sun = new T.DirectionalLight(sunlight, garden ? 2.6 : 1.85);
  sun.position.set(level === 0 ? -4 : 9, 10, 5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -13,
    right: 13,
    top: 13,
    bottom: -13,
    far: 40,
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0003;
  scene.add(
    sun,
    new T.HemisphereLight(
      signal ? "#c6caff" : "#fff9ef",
      floor,
      garden ? 1.8 : 1.3,
    ),
  );
  const geometry = {
    box: new T.BoxGeometry(),
    cylinder: new T.CylinderGeometry(0.5, 0.5, 1, 28),
    blob: new T.IcosahedronGeometry(0.5, 1),
    cone: new T.ConeGeometry(0.5, 1, 3),
  };
  function solid(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    colour: string,
    shape: Part["shape"] = "box",
    glow = "#000000",
  ) {
    const mesh = new T.Mesh(
      geometry[shape],
      new T.MeshStandardMaterial({
        color: colour,
        emissive: glow,
        roughness: 0.65,
      }),
    );
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.castShadow = glow === "#000000";
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  }
  function furnish(parts: Part[], x = 0, z = 0) {
    for (const part of parts) {
      const colour =
        part.colour === "#3f4d5c"
          ? accent
          : part.colour === "#7d8388" && level === 2
            ? trim
            : part.colour;
      const mesh = solid(
        x + part.at[0],
        part.at[1],
        z + part.at[2],
        ...part.size,
        colour,
        part.shape,
        part.glow,
      );
      if (part.opacity) {
        mesh.material.transparent = true;
        mesh.material.opacity = part.opacity;
      }
    }
  }
  const lamp = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => solid(x, y, z, w, h, d, trim, "box", trim);
  const light = (x: number, y: number, z: number, power: number) => {
    const bulb = new T.PointLight(trim, power, 8);
    bulb.position.set(x, y, z);
    scene.add(bulb);
  };
  solid(0, -0.19, 0, 16.2, 0.32, 8.15, wall);
  const ground = solid(0, -0.035, 0, 16, 0.06, 8, "white");
  ground.material.map = surface(style, level, floor, trim, accent);
  const rear = solid(0, 2.2, -4, 16, 4.4, 0.12, "white");
  rear.material.map = backdrop(style, level, wall, trim, accent);
  rear.material.emissiveMap = rear.material.map;
  rear.material.emissive.setScalar(0.38);
  for (const sign of [-1, 1]) {
    const x = sign * 7.96;
    solid(x, 2.2, 0, 0.14, 4.4, 8, wall);
    solid(x, 4.4, 0, 0.2, 0.07, 8, level ? trim : wood);
    for (let i = 0; i < 16; i++) {
      const z = -3.75 + i * 0.5;
      if (club && level) solid(x, 1.96, z, 0.22, 3.9, 0.055, wood);
      if (signal && i % 3 === 0) lamp(x, 2, z, 0.18, 3.9, 0.045);
      if (garden && level) {
        solid(x, 1.6, z, 0.22, 3.2, 0.12, wood);
        if (i % 2 === 0) furnish(pottedPlant(x * 0.94, 0, z, 3 + (i % 5)));
      }
    }
    if (club && level === 2) {
      for (const y of [0.35, 1.35, 3.92]) solid(x, y, 0, 0.24, 0.055, 8, trim);
      // A deep buttoned banquette.
      solid(sign * 5.45, 0.28, 3.54, 2.9, 0.44, 0.66, accent);
      solid(sign * 5.45, 0.7, 3.8, 2.9, 0.68, 0.13, accent);
      for (let j = -3; j <= 3; j++)
        solid(sign * 5.45 + j * 0.36, 0.78, 3.72, 0.05, 0.05, 0.04, trim);
    }
    if (garden && !level) {
      for (const z of [-2, 0, 2]) {
        solid(x, 2, z, 0.24, 3.4, 1.65, "#8c9e98");
        for (const y of [0.7, 1.6, 2.5, 3.4])
          solid(x * 0.975, y, z, 0.36, 0.045, 1.65, wood);
        furnish(pottedPlant(x * 0.964, 2.54, z, 1.6));
      }
    }
    if (club && !level) {
      solid(x, 1, 0, 0.18, 2, 8, "#6b7968");
      solid(x, 2, 0, 0.2, 0.07, 8, wood);
    }
    if (garden && level === 2) {
      for (let i = 0; i < 6; i++) {
        const z = -3.4 + i * 1.32;
        solid(x * 0.92, 4.4, z, 1.4, 0.08, 0.12, wood);
        for (let j = 0; j < 4; j++)
          solid(
            x * 0.85,
            4.35 - j * 0.21,
            z,
            0.4,
            0.4,
            0.44,
            j % 2 ? "#609445" : "#347344",
            "blob",
          );
      }
      for (let i = 0; i < 8; i++) {
        const px = sign * (1.6 + i * 0.8);
        solid(px, 4.45, -3.45, 0.085, 0.1, 1.25, wood);
        for (let j = 0; j <= i % 3; j++)
          solid(
            px,
            4.4 - j * 0.18,
            -2.93,
            0.34,
            0.35,
            0.32,
            j % 2 ? "#498c45" : "#255941",
            "blob",
          );
      }
    }
    if (!level) {
      // Filing cabinets.
      for (let j = 0; j < 4; j++) {
        solid(sign * (2 + j * 0.55), 0.58, -3.5, 0.52, 1.16, 0.6, wood);
        for (const y of [0.3, 0.64, 0.98])
          solid(sign * (2 + j * 0.55), y, -3.19, 0.22, 0.07, 0.02, "#f5f0db");
      }
    }
    for (const distance of [2.7, 6.1]) {
      const px = sign * distance;
      if (signal && level === 2) {
        for (const radius of [0.72, 0.93]) {
          const ring = new T.Mesh(
            new T.TorusGeometry(radius, 0.036, 12, 64),
            new T.MeshBasicMaterial({ color: trim }),
          );
          ring.rotation.x = Math.PI * 0.5;
          ring.position.set(px, 3.95 + radius * 0.4, -1);
          scene.add(ring);
        }
        solid(px, 4.57, -1, 0.025, 0.63, 0.025, trim);
      } else if (!level || signal) {
        const length = level === 2 ? 2.85 : 1.95;
        solid(px, 4, -1, length, 0.09, 0.24, wood);
        lamp(px, 3.95, -0.98, length - 0.04, 0.06, 0.23);
        if (signal && level) {
          lamp(px, 4, 0.4, length, 0.055, 0.05);
          for (const side of [-1, 1])
            lamp(px + (side * length) / 2, 4, -0.3, 0.055, 0.055, 1.45);
        }
      } else {
        const count = club && level === 2 ? 3 : 1;
        for (let i = 0; i < count; i++) {
          const pos = px + (i - (count - 1) / 2) * 0.48,
            y = 3.82 + (i % 2) * 0.34;
          solid(pos, 4.36, -1, 0.022, 1.2, 0.022, wood);
          solid(
            pos,
            y,
            -1,
            count === 1 ? 0.85 : 0.39,
            garden ? 0.29 : 0.45,
            count === 1 ? 0.85 : 0.39,
            garden ? wood : trim,
            "cylinder",
          );
          solid(
            pos,
            y - 0.16,
            -1,
            count === 1 ? 0.73 : 0.31,
            0.21,
            count === 1 ? 0.73 : 0.31,
            trim,
            "cylinder",
            trim,
          );
        }
      }
      light(px, 3.45, -1, level ? 12 : 4);
    }
    furnish(pottedPlant(sign * 7.38, 0, 0.7, garden ? 5 : 3));
    if (level) {
      // An upholstered chair and pedestal table beside the front desks.
      const px = sign * 3.35;
      solid(px, 0.21, 3.32, 0.88, 0.36, 0.74, accent);
      solid(px, 0.57, 3.62, 0.88, 0.56, 0.16, accent);
      for (const side of [-1, 1])
        solid(px + side * 0.39, 0.43, 3.32, 0.12, 0.32, 0.72, accent);
      solid(px - sign * 0.98, 0.25, 3.32, 0.09, 0.5, 0.09, trim, "cylinder");
      solid(px - sign * 0.98, 0.52, 3.32, 0.72, 0.07, 0.72, wood, "cylinder");
      furnish(pottedPlant(px - sign * 0.98, 0.56, 3.32, 1));
    }
  }
  if (signal || level === 2) lamp(0, -0.14, 4.08, 16, 0.035, 0.02);
  const rooms = floors[level]?.rooms;
  if (!rooms) throw Error("Missing floor");
  rooms.forEach((room, i) => {
    const fittings = room.id.startsWith("lift")
      ? "lift"
      : room.id === "loading-bay"
        ? "loading-bay"
        : shapes[i];
    furnish(fittingsFor({ ...room, colour: wood, fittings }), room.x, room.z);
    if (fittings === "lift") {
      for (const side of [-1, 1]) {
        const x = room.x + side * 0.91;
        solid(x, 2.73, -1.6, 0.16, 5.46, 0.18, wall);
        if (level || signal) lamp(x, 2.72, -1.49, 0.045, 5.38, 0.025);
      }
      solid(room.x, 5.49, -1.6, 2, 0.11, 0.2, trim);
    }
  });
  renderer.render(scene, camera);
  const canvas = document.querySelector(".stage canvas");
  if (!canvas) throw Error("No stage");
  canvas.replaceWith(renderer.domElement);
  renderer.dispose();
}
