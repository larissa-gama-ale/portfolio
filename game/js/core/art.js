"use strict";
// Pixel coordinates are shared by the painted furniture and the collision map.
const officeMap = {
  width: 576,
  height: 344,
  floor: { x: 28, y: 95, w: 520, h: 222 },
  desks: [
    { x: 70, y: 125, w: 78, h: 29 },
    { x: 355, y: 125, w: 78, h: 29 },
    { x: 71, y: 245, w: 78, h: 29 },
    { x: 387, y: 235, w: 78, h: 29 },
  ],
  plants: [
    [43, 108],
    [524, 109],
    [519, 294],
  ],
  staff: [
    {
      id: "marina",
      name: "Marina",
      x: 338,
      y: 173,
      coat: "#d39b70",
      skin: "#b77858",
      hair: "#423135",
    },
    {
      id: "rafael",
      name: "Rafael",
      x: 107,
      y: 159,
      coat: "#739e9e",
      skin: "#bb8968",
      hair: "#292b3c",
    },
    {
      id: "daniel",
      name: "Daniel",
      x: 432,
      y: 273,
      coat: "#9e91b0",
      skin: "#895d4a",
      hair: "#262838",
    },
    {
      id: "camila",
      name: "Camila",
      x: 193,
      y: 142,
      coat: "#7d98b7",
      skin: "#a56d53",
      hair: "#302939",
    },
  ],
  terminal: { id: "computer", name: "Computador", x: 396, y: 151 },
  start: { x: 209, y: 225 },
};
const props = [
  ...officeMap.desks,
  { x: 466, y: 101, w: 41, h: 34 },
  { x: 174, y: 108, w: 40, h: 17 },
  ...officeMap.plants.map(([x, y]) => ({ x: x - 7, y: y - 4, w: 14, h: 11 })),
];
function paintOffice(scene) {
  const texture = scene.textures.createCanvas("office", 576, 344),
    c = texture.context;
  c.imageSmoothingEnabled = false;
  const rect = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const label = (text, x, y, color, size = 7) => {
    c.font = "bold " + size + "px monospace";
    c.fillStyle = color;
    c.fillText(text, x, y);
  };
  const line = (x, y, u, v, color) => {
    c.strokeStyle = color;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(x + 0.5, y + 0.5);
    c.lineTo(u + 0.5, v + 0.5);
    c.stroke();
  };
  rect(0, 0, 576, 344, "#14161c");
  for (let x = 0; x < 576; x += 12)
    for (let y = 0; y < 344; y += 12) rect(x, y, 1, 1, "#2b313b");
  // Raised slab, tiled floor and window wall.
  rect(20, 53, 536, 275, "#0e1015");
  rect(24, 50, 528, 273, "#2e353f");
  rect(28, 95, 520, 222, "#334c5e");
  c.save();
  c.beginPath();
  c.rect(28, 95, 520, 222);
  c.clip();
  for (let y = 95; y < 317; y += 16)
    for (let x = 28; x < 548; x += 16) {
      rect(
        x,
        y,
        15,
        15,
        (Math.floor(x / 16) + Math.floor(y / 16)) % 3 ? "#3e4856" : "#444f5e",
      );
      rect(x, y, 15, 1, "#515e71");
      rect(x, y, 1, 15, "#4f5b6d");
    }
  c.restore();
  // Morning daylight from the two window bays falls across the upper desks.
  for (const start of [44, 375]) {
    for (let i = 0; i < 4; i++) {
      const x = start + i * 32;
      c.fillStyle = "rgba(210,219,229,.065)";
      c.beginPath();
      c.moveTo(x, 99);
      c.lineTo(x + 25, 99);
      c.lineTo(x + 51, 162);
      c.lineTo(x + 26, 162);
      c.fill();
    }
  }
  rect(25, 96, 3, 220, "#6f7f94");
  rect(548, 96, 3, 220, "#292f38");
  rect(28, 50, 520, 48, "#506174");
  rect(28, 50, 520, 4, "#7b89a0");
  rect(28, 91, 520, 8, "#2f3641");
  rect(28, 97, 520, 2, "#8795a8");
  function windowBay(x, w) {
    rect(x, 57, w, 31, "#20242c");
    rect(x + 2, 59, w - 4, 26, "#53637b");
    for (let i = 0; i < w - 7; i += 8) {
      const h = 4 + ((i * 17) % 13);
      rect(x + i + 2, 85 - h, 7, h, "#353d49");
      rect(x + i + 4, 87 - h, 2, 2, i % 3 ? "#8593a7" : "#d3a57b");
    }
    for (let p = 27; p < w - 10; p += 30) {
      rect(x + p, 57, 3, 30, "#323945");
      rect(x + p + 3, 58, 1, 28, "#9ca9ba");
    }
    rect(x - 1, 87, w + 2, 3, "#b4c0ce");
  }
  windowBay(43, 152);
  windowBay(374, 146);
  rect(216, 57, 138, 30, "#252a33");
  rect(219, 60, 132, 23, "#313844");
  label("N E X U S   T E C H", 229, 75, "#dde3eb", 9);
  for (const x of [35, 201, 359, 534]) {
    rect(x, 53, 3, 39, "#8496a4");
    rect(x, 55, 3, 6, "#e4c49a");
  }
  rect(29, 188, 518, 3, "#7b8a9f");
  rect(29, 211, 518, 2, "#7d8ca0");
  for (let x = 37; x < 545; x += 22) rect(x, 200, 7, 1, "#97a4b6");
  label("FINANCEIRO   >", 362, 207, "#d1dae5", 7);
  // South entrance, glass automatic door and edge lights.
  rect(24, 316, 528, 6, "#232831");
  rect(185, 316, 84, 6, "#8e9bae");
  rect(186, 304, 81, 13, "#232730");
  function screen(x, y, w, h, variant) {
    rect(x + 2, y + 2, w, h, "#1f242c");
    rect(x, y, w, h, "#20242c");
    rect(x + 2, y + 2, w - 4, h - 4, "#2e353f");
    rect(x + 3, y + 3, w - 6, 2, variant ? "#9ca9ba" : "#b3becd");
    for (let j = 0; j < 4; j++)
      rect(
        x + 4,
        y + 7 + j * 2,
        3 + ((j * 7 + variant * 2) % (w - 11)),
        1,
        j % 2 ? "#9aa7b8" : "#707f95",
      );
    rect(x + w / 2 - 2, y + h, 4, 3, "#262c35");
    rect(x + w / 2 - 6, y + h + 3, 12, 2, "#2e353f");
  }
  function desk({ x, y, w, h }, index) {
    rect(x + 4, y + 6, w, h + 3, "#313844");
    rect(x + 3, y + 12, 4, h - 6, "#21262e");
    rect(x + w - 8, y + 12, 4, h - 6, "#242932");
    rect(x, y, w, h, "#584e50");
    rect(x, y, w, h - 5, "#b18972");
    rect(x, y, w, 2, "#d0ab8b");
    for (let j = 0; j < 3; j++)
      rect(x + 3 + j * 17, y + 17 + j, 11, 1, "#a27c69");
    screen(x + 10, y - 8, 28, 19, index % 2);
    rect(x + 11, y + 18, 25, 5, "#465160");
    rect(x + 13, y + 19, 20, 1, "#8b9b9b");
    rect(x + 40, y + 18, 4, 4, "#5e6d82");
    rect(x + 53, y + 9, 13, 10, "#bac4ba");
    rect(x + 55, y + 11, 9, 1, "#96a3b5");
    rect(x + 66, y + 4, 5, 6, "#d7bba0");
    rect(x + 67, y + 4, 3, 2, "#674e45");
    if (index === 1) {
      rect(x + 43, y + 3, 9, 6, "#f5c76a");
      line(x + 43, y + 3, x + 47, y + 6, "#664937");
      line(x + 47, y + 6, x + 51, y + 3, "#664937");
    }
    rect(x + 24, y + h + 5, 20, 7, "#2c333d");
    rect(x + 23, y + h + 4, 21, 4, "#627888");
  }
  officeMap.desks.forEach(desk);
  for (const [x, y] of officeMap.plants) {
    rect(x - 6, y - 3, 13, 12, "#b08168");
    rect(x - 8, y - 5, 16, 4, "#d3aa86");
    for (const [dx, dy, w, h, color] of [
      [-10, -14, 8, 7, "#617087"],
      [2, -17, 8, 10, "#589486"],
      [-5, -21, 7, 15, "#72ab91"],
      [-12, -19, 5, 6, "#71a994"],
      [7, -21, 5, 6, "#79b29a"],
    ])
      rect(x + dx, y + dy, w, h, color);
  }
  for (const x of [466, 487]) {
    rect(x, 98, 19, 37, "#232831");
    rect(x + 1, 97, 17, 3, "#99a6b7");
    for (let y = 102; y < 132; y += 6) {
      rect(x + 2, y, 15, 4, "#38414d");
      rect(x + 4, y + 1, 2, 1, "#74dbbb");
      rect(x + 9, y + 1, 6, 1, "#71808d");
    }
  }
  rect(174, 107, 40, 18, "#344758");
  rect(176, 108, 36, 4, "#a4b0c1");
  rect(177, 114, 34, 9, "#77869b");
  rect(191, 115, 5, 2, "#b5bfbb");
  texture.refresh();
}
// Hand-drawn sprite frames, with a badge, shoes and directional silhouettes.
function makePerson(scene, key, coat, skin, hair) {
  const texture = scene.textures.createCanvas(key, 20 * 4, 28 * 4),
    c = texture.context;
  ["down", "left", "right", "up"].forEach((dir, row) => {
    for (let frame = 0; frame < 4; frame++) {
      const dx = frame * 20,
        dy = row * 28,
        step = frame === 1 ? 1 : frame === 3 ? -1 : 0;
      const r = (x, y, w, h, col) => {
        c.fillStyle = col;
        c.fillRect(dx + x, dy + y, w, h);
      };
      r(3, 25, 14, 2, "#233747");
      r(6, 18, 4, 7 + step, "#223446");
      r(11, 18, 4, 7 - step, "#263a4c");
      r(5, 24 + step, 5, 2, "#a1aaad");
      r(11, 24 - step, 5, 2, "#a1aaad");
      r(5, 11, 11, 9, coat);
      r(3, 13 + step, 3, 6, coat);
      r(15, 13 - step, 3, 6, coat);
      r(3, 18 + step, 3, 3, skin);
      r(15, 18 - step, 3, 3, skin);
      r(8, 9, 5, 4, skin);
      r(5, 3, 10, 8, skin);
      r(4, 2, 12, 4, hair);
      r(5, 1, 8, 2, hair);
      if (dir === "up") {
        r(5, 5, 10, 5, hair);
        r(6, 11, 8, 2, coat);
      } else {
        r(dir === "right" ? 4 : 13, 5, 3, 4, hair);
        r(dir === "left" ? 5 : 12, 7, 2, 1, "#352d34");
        r(9, 13, 1, 4, "#314c59");
        r(9, 16, 3, 3, "#e4ebd7");
      }
      texture.add(dir + frame, 0, dx, dy, 20, 28);
    }
  });
  texture.refresh();
}
