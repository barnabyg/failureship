import { CanvasTexture, SRGBColorSpace } from "three";
import { palette } from "./scenery";

/** Paint the two broad faces once per landing. The pattern stays fixed when the camera moves. */
function paint(draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 800;
  const c = canvas.getContext("2d");
  if (!c) throw Error("Cannot paint the tower.");
  draw(c);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

export function flooring(level: number) {
  const { floor, trim, seat } = palette(level);
  return paint((c) => {
    c.fillStyle = floor;
    c.fillRect(0, 0, 1600, 800);
    const planks = level > 1;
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
    if (!planks) {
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
      return;
    }
    c.fillStyle = seat;
    c.fillRect(735, 190, 210, 610);
    c.strokeStyle = trim;
    for (const inset of [8, 16, 30]) {
      c.lineWidth = inset === 16 ? 5 : 2;
      c.strokeRect(735 + inset, 190 + inset, 210 - inset * 2, 630);
    }
    if (level >= 3)
      for (let y = 240; y < 840; y += 72) {
        c.save();
        c.translate(840, y);
        c.rotate(Math.PI / 4);
        c.strokeRect(-21, -21, 42, 42);
        c.restore();
      }
  });
}

export function backdrop(level: number) {
  const { wall, trim, seat } = palette(level);
  return paint((c) => {
    c.fillStyle = wall;
    c.fillRect(0, 0, 1600, 800);
    const sky = c.createLinearGradient(0, 0, 0, 700);
    sky.addColorStop(0, level >= 3 ? "#79b7d2" : "#9cb6c0");
    sky.addColorStop(1, level > 1 ? "#ffe8b7" : "#dddcd0");
    function skyline(x: number, y: number, w: number, h: number) {
      const r = level >= 3 ? 90 : 0;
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
          top =
            y +
            h *
              (0.25 +
                Math.min(level - 1, 2) * 0.14 +
                Math.sin(left * 31) * 0.17);
        c.fillStyle = "#627380";
        c.fillRect(left, top, w / 20, h);
        c.fillStyle = "#adc1c4";
        for (let j = 0; j < 9; j++)
          if ((i + j) % 3) c.fillRect(left + 3, top + 15 + j * 25, 5, 8);
      }
      c.fillStyle = wall;
      for (let i = 1; i < 4; i++) c.fillRect(x + (w * i) / 4, y, 7, h);
      if (level === 1)
        for (let i = 0; i < 6; i++) c.fillRect(x, y + i * 17, w, 9);
      c.restore();
    }
    for (const x of [0, 900]) {
      if (level === 1) {
        skyline(x + 54, 180, 248, 310);
        skyline(x + 396, 180, 248, 310);
        c.fillStyle = seat;
        c.fillRect(x, 555, 700, 67);
        c.fillStyle = "#eee5c8";
        c.fillRect(x + 304, 212, 88, 132);
        c.fillStyle = "#30353a";
        c.font = "bold 28px Arial";
        c.fillText("COST", x + 309, 263);
        c.fillText("FIRST", x + 309, 300);
      } else {
        for (let i = 0; i < 700; i += 24) {
          c.fillStyle = "#0003";
          c.fillRect(x + i, 0, 4, 800);
        }
        for (const y of [27, 39, 620, 636]) {
          c.fillStyle = trim;
          c.fillRect(x, y, 700, 4);
        }
        for (const pos of [30, 488]) skyline(x + pos, 86, 180, 485);
        c.fillStyle = trim;
        c.fillRect(x + 246, 92, 205, 390);
        c.fillStyle = level >= 3 ? "#151e27" : "#f9d398";
        c.fillRect(x + 254, 105, 189, 364);
        c.fillStyle = seat;
        c.fillRect(x + 264, 282, 169, 170);
        c.fillStyle = trim;
        c.beginPath();
        c.arc(x + 348, 250, 72, 0, Math.PI * 2);
        c.fill();
      }
    }
  });
}
