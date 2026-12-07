import { CanvasTexture, SRGBColorSpace } from "three";
import type { Direction, Level } from "./designs";
function paint(draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 800;
  const c = canvas.getContext("2d");
  if (!c) throw Error("Canvas unavailable");
  draw(c);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
export function surface(
  style: Direction,
  level: Level,
  floor: string,
  trim: string,
  accent: string,
) {
  return paint((c) => {
    c.fillStyle = floor;
    c.fillRect(0, 0, 1600, 800);
    const planks = level > 0 && style !== "signal";
    const w = planks ? 200 : 100,
      h = planks ? 28 : 100;
    for (let j = 0; j < 800 / h; j++)
      for (let i = -1; i < 1600 / w; i++) {
        const x = i * w + (planks ? (j * 83) % w : 0);
        c.fillStyle = (i + j) % 2 ? "#ffffff0b" : "#18132313";
        c.fillRect(x, j * h, w, h);
        c.strokeStyle = "#14142330";
        c.strokeRect(x, j * h, w, h);
      }
    if (style === "signal") {
      c.strokeStyle = level ? trim : accent;
      c.lineWidth = 6;
      for (const x of [700, 980]) {
        c.beginPath();
        c.moveTo(x, 180);
        c.lineTo(x, 540);
        c.lineTo(x + (x < 800 ? -190 : 190), 730);
        c.lineTo(x + (x < 800 ? -190 : 190), 800);
        c.stroke();
      }
      if (level === 2) {
        c.strokeStyle = accent;
        c.lineWidth = 10;
        c.strokeRect(18, 18, 1564, 764);
      }
    } else if (level) {
      c.fillStyle = accent;
      c.strokeStyle = trim;
      if (style === "club") {
        c.fillRect(735, 190, 210, 610);
        for (const inset of [8, 16, 30]) {
          c.lineWidth = inset === 16 ? 5 : 2;
          c.strokeRect(735 + inset, 190 + inset, 210 - inset * 2, 630);
        }
        if (level === 2)
          for (let y = 240; y < 840; y += 72) {
            c.save();
            c.translate(840, y);
            c.rotate(Math.PI / 4);
            c.strokeRect(-21, -21, 42, 42);
            c.restore();
          }
      } else
        for (const x of [360, 1230]) {
          c.beginPath();
          c.ellipse(x, 595, 285, 174, 0, 0, Math.PI * 2);
          c.fill();
          for (let r = 1; r < 5; r++) {
            c.beginPath();
            c.ellipse(x, 595, 285 - r * 7, 174 - r * 7, 0, 0, Math.PI * 2);
            c.stroke();
          }
        }
    } else {
      for (const [x, y] of [
        [795, 620],
        [215, 742],
        [1112, 387],
      ] as const) {
        c.strokeStyle = "#42352b42";
        c.lineWidth = 9;
        c.beginPath();
        c.ellipse(x, y, 37, 29, 0, 0, 5.2);
        c.stroke();
      }
    }
  });
}
export function backdrop(
  style: Direction,
  level: Level,
  wall: string,
  trim: string,
  accent: string,
) {
  return paint((c) => {
    c.fillStyle = wall;
    c.fillRect(0, 0, 1600, 800);
    const night = style === "signal" && level > 0,
      club = style === "club",
      garden = style === "garden";
    const sky = c.createLinearGradient(0, 0, 0, 700);
    sky.addColorStop(
      0,
      night ? "#171348" : level === 2 ? "#79b7d2" : "#9cb6c0",
    );
    sky.addColorStop(1, night ? accent : level ? "#ffe8b7" : "#dddcd0");
    function window(x: number, y: number, w: number, h: number, r: number) {
      c.save();
      c.beginPath();
      c.roundRect(x, y, w, h, [r, r, 0, 0]);
      c.strokeStyle = trim;
      c.lineWidth = 16;
      c.stroke();
      c.clip();
      c.fillStyle = sky;
      c.fillRect(x, y, w, h);
      for (let i = 0; i < 24; i++) {
        const left = x + (i * w) / 23,
          top = y + h * (0.25 + level * 0.14 + Math.sin(left * 31) * 0.17);
        c.fillStyle = night ? "#251a49" : garden ? "#678877" : "#627380";
        c.fillRect(left, top, w / 20, h);
        if (garden && level) {
          c.beginPath();
          c.arc(left, top, w / 18, 0, Math.PI * 2);
          c.fill();
        } else {
          c.fillStyle = night ? trim : "#adc1c4";
          for (let j = 0; j < 9; j++)
            if ((i + j) % 3) c.fillRect(left + 3, top + 15 + j * 25, 5, 8);
        }
      }
      c.fillStyle = wall;
      for (let i = 1; i < 4; i++) c.fillRect(x + (w * i) / 4, y, 7, h);
      if (!level) for (let i = 0; i < 6; i++) c.fillRect(x, y + i * 17, w, 9);
      c.restore();
    }
    for (const x of [0, 900]) {
      if (!level) {
        window(x + 54, 180, 248, 310, 0);
        window(x + 396, 180, 248, 310, 0);
        c.fillStyle = accent;
        c.fillRect(x, 555, 700, 67);
        c.fillStyle = "#eee5c8";
        c.fillRect(x + 304, 212, 88, 132);
        c.fillStyle = "#30353a";
        c.font = "bold 28px Arial";
        c.fillText("COST", x + 309, 263);
        c.fillText("FIRST", x + 309, 300);
      } else if (club) {
        for (let i = 0; i < 700; i += 24) {
          c.fillStyle = "#0003";
          c.fillRect(x + i, 0, 4, 800);
        }
        for (const y of [27, 39, 620, 636]) {
          c.fillStyle = trim;
          c.fillRect(x, y, 700, 4);
        }
        for (const pos of [30, 488])
          window(x + pos, 86, 180, 485, level === 2 ? 90 : 0);
        // Commissioned abstract art in a gilt frame.
        c.fillStyle = trim;
        c.fillRect(x + 246, 92, 205, 390);
        c.fillStyle = level === 2 ? "#151e27" : "#f9d398";
        c.fillRect(x + 254, 105, 189, 364);
        c.fillStyle = accent;
        c.fillRect(x + 264, 282, 169, 170);
        c.fillStyle = trim;
        c.beginPath();
        c.arc(x + 348, 250, 72, 0, Math.PI * 2);
        c.fill();
      } else if (garden) {
        const n = level === 2 ? 3 : 2;
        for (let i = 0; i < n; i++)
          window(
            x + 17 + (i * 680) / n,
            46,
            680 / n - 26,
            645,
            level === 2 ? 97 : 0,
          );
      } else {
        window(x + 22, 102, 645, 481, 0);
        for (const y of [23, 44, 640]) {
          c.fillStyle = y === 44 ? accent : trim;
          c.fillRect(x, y, 700, 9);
        }
      }
    }
  });
}
