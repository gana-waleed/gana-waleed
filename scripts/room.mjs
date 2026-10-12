// Draws room.svg: Gana's room, in pixels, for the README. Everything she loves is in it: a window onto a
// sunset over a Swiss lake (the sun goes down behind the Alps, a sailboat crosses, the stars come out), red roses on the sill,
// an iced coffee, a BMW i4 on the poster, a dog asleep on its cushion, and a neon "OPEN TO INTERNSHIPS".
// Her work is on the desk: a monitor of scrolling C and a RISC-V board with its LED.
//
// Once a loop a forged frame (a red bug, CANShield's enemy) crawls in along the floor for the board's cable:
// the dog wakes and barks, a padlock pops up over the bug ("nope."), the car on the poster flashes its lights
// as it locks, and the bug runs off. The status line under the room gives today's sunset time in Cairo.
//
// No dependencies. All motion is CSS on one loop (each keyframe a time in seconds), so nothing drifts.
//   node scripts/room.mjs [out.svg]
import { writeFileSync } from "node:fs";

const OUT = process.argv[2] || "room.svg";
const P = 4;                                   // one art pixel = 4 x 4
const AW = 216, AH = 96;                       // the room, in art pixels
const W = 880, OX = (W - AW * P) / 2, OY = 38, H = OY + AH * P + 44;
const LOOP = 30;                               // seconds

const C = {
  wall: "#0b2a62", wall2: "#0a2459", floor: "#06173d", floorLine: "#14306b", frame: "#16346f", sill: "#2b4f97",
  desk: "#3a2a4a", deskTop: "#5a4370", leg: "#2b1f38", ink: "#eef2ff", muted: "#9fb4ef", amber: "#ffc878",
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const r = (x, y, w, h, fill, extra = "") => `<rect x="${OX + x * P}" y="${OY + y * P}" width="${w * P}" height="${h * P}" fill="${fill}"${extra}/>`;
const at = (x, y) => `translate(${OX + x * P} ${OY + y * P})`;
const pct = (t) => `${((t / LOOP) * 100).toFixed(3)}%`;
// a sprite from rows of letters (one letter, one colour; '.' is empty); merges runs into one rect
const sprite = (rows, colors) => rows.flatMap((row, y) => {
  const out = []; let x = 0;
  while (x < row.length) {
    if (row[x] === ".") { x++; continue; }
    let e = x; while (e < row.length && row[e] === row[x]) e++;
    out.push(`<rect x="${x * P}" y="${y * P}" width="${(e - x) * P}" height="${P}" fill="${colors[row[x]]}"/>`); x = e;
  }
  return out;
}).join("");
// keyframes from [time, css] pairs, the first and last held to the ends of the loop
const kf = (name, steps) => `@keyframes ${name}{${steps.map(([t, css]) => `${pct(t)}{${css}}`).join("")}}`;

// ---------------------------------------------------------------- a 3 x 5 pixel font, for the neon
const GLYPH = {
  O: ["###", "#.#", "#.#", "#.#", "###"], P: ["###", "#.#", "###", "#..", "#.."], E: ["###", "#..", "##.", "#..", "###"],
  N: ["#.#", "###", "###", "###", "#.#"], T: ["###", ".#.", ".#.", ".#.", ".#."], I: ["###", ".#.", ".#.", ".#.", "###"],
  R: ["##.", "#.#", "##.", "#.#", "#.#"], S: [".##", "#..", ".#.", "..#", "##."], H: ["#.#", "#.#", "###", "#.#", "#.#"], " ": ["...", "...", "...", "...", "..."],
};
const word = (text, x0, y0, fill) => [...text].map((ch, i) => GLYPH[ch].map((line, yy) => [...line].map((px, xx) =>
  px === "#" ? r(x0 + i * 4 + xx, y0 + yy, 1, 1, fill) : "").join("")).join("")).join("");

// ---------------------------------------------------------------- the window: a sunset over a Swiss lake
function windowScene() {
  const X = 8, Y = 6, WW = 72, WH = 52, SHORE = Y + 34;          // the lake's far shore
  const bands = ["#2a1d5e", "#3b2470", "#5b2c7c", "#8a3a82", "#c2477a", "#e8636a", "#f48a5c", "#ffb35e"];
  const sky = bands.map((c, i) => r(X, Y + Math.round((i * 34) / bands.length), WW, Math.ceil(34 / bands.length) + 1, c)).join("");
  // the sun: a pixel disc, going down behind the Alps over most of the loop
  const disc = []; const R = 6;
  for (let yy = -R; yy <= R; yy++) { const half = Math.round(Math.sqrt(R * R - yy * yy)); disc.push(`<rect x="${-half * P}" y="${yy * P}" width="${half * 2 * P}" height="${P}" fill="#ffd98a"/>`); }
  const SUNX = X + 44;
  const sun = `<g transform="${at(SUNX, Y)}"><g class="sun">${disc.join("")}<rect x="${-3 * P}" y="${-2 * P}" width="${3 * P}" height="${P}" fill="#fff1c9"/></g></g>`;
  // the Alps: a far range with snow on its tallest peaks (pink in this light), a nearer, darker one
  const range = (keys, w) => {
    const h = [];
    for (let x = 0; x < w; x++) {
      let i = 0; while (keys[i + 1][0] < x) i++;
      const [x0, h0] = keys[i], [x1, h1] = keys[i + 1];
      h.push(Math.round(h0 + ((h1 - h0) * (x - x0)) / (x1 - x0)));
    }
    return h;
  };
  const far = range([[0, 9], [6, 13], [11, 10], [18, 20], [24, 14], [30, 17], [35, 12], [42, 15], [48, 11], [55, 21], [61, 15], [66, 17], [72, 10]], WW);
  const near = range([[0, 11], [7, 8], [14, 5], [22, 2], [30, 0], [44, 0], [52, 2], [60, 6], [66, 9], [72, 12]], WW);
  let alps = "";
  far.forEach((h, x) => {
    alps += r(X + x, SHORE - h, 1, h, "#5a3478");
    const snow = h >= 14 ? Math.min(4, 1 + ((h - 14) >> 1)) : 0;
    if (snow) alps += r(X + x, SHORE - h, 1, snow, "#f6d3e4");
    if (x % 3 === 0 && h > 11) alps += r(X + x, SHORE - h + snow, 1, 2, "#4a2a68");
  });
  near.forEach((h, x) => { if (h) alps += r(X + x, SHORE - h, 1, h, "#2e1a4a"); });
  // pines on the near slopes
  for (const [px, ph] of [[3, 13], [8, 10], [12, 8], [61, 9], [65, 12], [69, 14]]) {
    for (let k = 0; k < 4; k++) alps += r(X + px - k, SHORE - ph + k + 1, 2 * k + 1, 1, "#1d2a44");
  }
  // a chalet on the left shore; its window lights up at dusk
  const chalet = r(X + 16, SHORE - 4, 6, 4, "#5a3a2e") + r(X + 15, SHORE - 5, 8, 1, "#3a2420") + r(X + 16, SHORE - 6, 6, 1, "#3a2420") + r(X + 17, SHORE - 7, 4, 1, "#3a2420")
    + r(X + 18, SHORE - 3, 2, 1, "#2a1a16");
  const chaletLight = `<rect class="chalet" x="${OX + (X + 18) * P}" y="${OY + (SHORE - 3) * P}" width="${2 * P}" height="${P}" fill="#ffc878"/>`;
  // the lake: the sky again, upside down and darker, ripples, the sun's road on the water, a sailboat crossing
  const water = ["#d9606e", "#b04a7a", "#7a3680", "#4f2670", "#33205e", "#251a52"];
  const lake = water.map((c, i) => r(X, SHORE + i * 3, WW, 3, c)).join("") + r(X, SHORE, WW, 1, "#f4a0a0");
  const ripples = [[4, 3, 6], [20, 7, 5], [37, 11, 7], [52, 5, 4], [60, 14, 6], [12, 15, 5]].map(([rx, ry, rw], i) =>
    r(X + rx, SHORE + ry, rw, 1, "#ffffff", ` class="ripple" opacity=".18" style="animation-delay:${(i * 0.6).toFixed(1)}s"`)).join("");
  const road = [[0, 2], [-1, 4], [1, 6], [-2, 8], [0, 10], [2, 12], [-1, 14]].map(([dx, dy], i) =>
    r(SUNX - 2 + dx, SHORE + dy, 4 + (i % 2), 1, "#ffd98a", ` class="glint" style="animation-delay:${(i * 0.23).toFixed(2)}s"`)).join("");
  const boat = `<g transform="${at(X - 6, SHORE + 3)}"><g class="boat">${sprite(["...w....", "..ww....", ".www....", "wwww.w..", "..k.....", "kkkkkk..", ".kkkk..."],
    { w: "#fff5f0", k: "#2a1838" })}</g></g>`;
  // dusk: the sky darkens and stars come out, then it all comes back for the next sunset
  const dusk = r(X, Y, WW, WH, "#0a0f33", ` class="dusk"`);
  const stars = [[14, 4], [27, 9], [40, 3], [55, 7], [66, 2], [20, 13], [61, 12], [47, 10]].map(([sx, sy], i) =>
    r(X + sx, Y + sy, 1, 1, "#fff", ` class="star" style="animation-delay:${(i * 0.37).toFixed(2)}s"`)).join("");
  const bird = `<rect x="0" y="0" width="${P}" height="${P}" fill="#2a1d3e"/><rect x="${P}" y="${P}" width="${P}" height="${P}" fill="#2a1d3e"/><rect x="${2 * P}" y="0" width="${P}" height="${P}" fill="#2a1d3e"/>`;
  const birds = `<g class="birds">${[[0, 0], [5, 2]].map(([bx, by]) => `<g transform="translate(${bx * P} ${by * P})"><g class="flap">${bird}</g></g>`).join("")}</g>`;
  const clip = `<clipPath id="win"><rect x="${OX + X * P}" y="${OY + Y * P}" width="${WW * P}" height="${WH * P}"/></clipPath>`;
  const glass = `<g clip-path="url(#win)">${sky}${sun}${alps}${chalet}${lake}<g class="road">${road}</g>${ripples}${boat}`
    + `<g transform="${at(X - 10, Y + 10)}">${birds}</g>${dusk}${stars}${chaletLight}</g>`;
  // the frame, its cross and the sill
  const frame = r(X - 2, Y - 2, WW + 4, 2, C.frame) + r(X - 2, Y + WH, WW + 4, 1, C.frame) + r(X - 2, Y, 2, WH, C.frame) + r(X + WW, Y, 2, WH, C.frame)
    + r(X + WW / 2 - 1, Y, 2, WH, C.frame) + r(X, Y + 22, WW, 2, C.frame) + r(X - 4, Y + WH + 1, WW + 8, 3, C.sill) + r(X - 4, Y + WH + 1, WW + 8, 1, "#4a72c4");
  // the sun's warmth on the wall under the window
  const warm = `<rect class="warm" x="${OX + (X - 4) * P}" y="${OY + (Y + WH + 4) * P}" width="${(WW + 8) * P}" height="${16 * P}" fill="url(#warmth)"/>`;
  return { defs: clip, svg: glass + frame + warm, X, Y, WW, WH };
}

// ---------------------------------------------------------------- the roses on the sill
function roses(x, y) {
  const rows = [
    ".rr...rr..", "rRRr.rRRr.", ".rr..rrr..", "..g.rRRr..", "..g..rr...", "...g.g....", "...ggg....",
    "..vvvvv...", "..vwccv...", "..v.ccv...", "..vvvvv...",
  ];
  const col = { r: "#e0324b", R: "#9b1730", g: "#3f9b4f", v: "#9fc4ff", w: "#ffffff", c: "#7fb0ff" };
  const petal = `<g transform="${at(x + 6, y + 2)}"><rect class="petal" x="0" y="0" width="${P}" height="${P}" fill="#e0324b"/></g>`;
  return `<g transform="${at(x, y)}">${sprite(rows, col)}</g>${petal}`;
}

// ---------------------------------------------------------------- the desk and what is on it
function desk() {
  const DX = 96, DY = 62, DW = 108;
  let s = r(DX, DY, DW, 3, C.deskTop) + r(DX, DY + 3, DW, 1, C.desk) + r(DX + 3, DY + 4, 3, 16, C.leg) + r(DX + DW - 6, DY + 4, 3, 16, C.leg)
    + r(DX + 3, DY + 9, DW - 6, 1, C.leg);
  // the monitor: a frame, a screen of C scrolling up, a stand
  const MX = 122, MY = 34, MW = 42, MH = 26;
  s += r(MX, MY, MW, MH, "#0d1426") + r(MX + 1, MY + 1, MW - 2, MH - 2, "#061024") + r(MX + MW / 2 - 2, MY + MH, 4, 2, "#1d2b4a") + r(MX + MW / 2 - 6, MY + MH + 2, 12, 1, "#2b3d63");
  const code = [];
  const palette = ["#7fb0ff", "#ffc878", "#eef2ff", "#ff7ac8", "#9fb4ef", "#7ee0b0"];
  let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 26; i++) {
    let cx = 2 + (i % 5 === 0 ? 0 : 2 + Math.floor(rnd() * 3) * 2);
    const n = 1 + Math.floor(rnd() * 3);
    for (let k = 0; k < n && cx < MW - 6; k++) {
      const w = 2 + Math.floor(rnd() * 8); const ww = Math.min(w, MW - 4 - cx);
      code.push(`<rect x="${cx * P}" y="${i * 2 * P}" width="${ww * P}" height="${P}" fill="${palette[Math.floor(rnd() * palette.length)]}" opacity=".85"/>`);
      cx += w + 1;
    }
  }
  const scroll = `<clipPath id="scr"><rect x="${OX + (MX + 1) * P}" y="${OY + (MY + 1) * P}" width="${(MW - 2) * P}" height="${(MH - 2) * P}"/></clipPath>`
;
  s += scroll + `<g clip-path="url(#scr)"><g transform="${at(MX + 1, MY + 2)}"><g class="code">${code.join("")}${code.join("").replace(/y="(\d+)"/g, (m, v) => `y="${+v + 52 * P}"`)}</g></g>`
    + `<rect class="pass" x="${OX + (MX + 2) * P}" y="${OY + (MY + MH - 6) * P}" width="${(MW - 4) * P}" height="${4 * P}" fill="#0b3a2a"/>`
    + `<text class="pass mono" x="${OX + (MX + 4) * P}" y="${OY + (MY + MH - 3) * P}" font-size="11" fill="#7ee0b0">make test: 30/30 passed</text></g>`;
  // the RISC-V board: a PCB, a chip, pins, an LED that blinks
  const BX = 101, BY = 58;
  s += r(BX, BY, 15, 4, "#0f5e4a") + r(BX + 1, BY + 1, 13, 2, "#127a5f") + r(BX + 4, BY + 1, 5, 2, "#10141c") + r(BX + 4, BY, 1, 1, "#c9d1d9") + r(BX + 6, BY, 1, 1, "#c9d1d9") + r(BX + 8, BY, 1, 1, "#c9d1d9")
    + `<rect class="led" x="${OX + (BX + 12) * P}" y="${OY + (BY + 1) * P}" width="${P}" height="${P}" fill="#ff5d5d"/>`;
  // its cable down the desk's leg to the socket on the wall: what the bug goes for
  s += r(BX + 1, BY + 4, 1, 16, "#1b1b2a") + r(BX - 6, DY + 19, 8, 1, "#1b1b2a") + r(BX - 9, DY + 16, 3, 5, "#c9d1d9") + r(BX - 8, DY + 17, 1, 1, "#14306b") + r(BX - 8, DY + 19, 1, 1, "#14306b");
  // the iced coffee: a tall glass, the coffee, ice that bobs, a striped straw, a drop running down
  const GX = 174, GY = 47;
  s += `<rect x="${OX + GX * P}" y="${OY + GY * P}" width="${7 * P}" height="${15 * P}" fill="rgba(180,210,255,.18)" stroke="rgba(200,225,255,.7)" stroke-width="2"/>`
    + `<rect x="${OX + (GX + 0.5) * P}" y="${OY + (GY + 4) * P}" width="${6 * P}" height="${10.5 * P}" fill="url(#latte)"/>`
    + `<g class="ice"><rect x="${OX + (GX + 1) * P}" y="${OY + (GY + 3) * P}" width="${2 * P}" height="${2 * P}" fill="#e6f2ff" opacity=".9"/>`
    + `<rect x="${OX + (GX + 4) * P}" y="${OY + (GY + 4) * P}" width="${2 * P}" height="${2 * P}" fill="#d6e8ff" opacity=".85"/></g>`
    + `<g class="ice ice2"><rect x="${OX + (GX + 2) * P}" y="${OY + (GY + 6) * P}" width="${2 * P}" height="${2 * P}" fill="#e6f2ff" opacity=".7"/></g>`
    + r(GX + 5, GY - 5, 1, 12, "#ff8fb3") + r(GX + 5, GY - 4, 1, 1, "#fff") + r(GX + 5, GY - 2, 1, 1, "#fff") + r(GX + 5, GY, 1, 1, "#fff") + r(GX + 5, GY - 5, 3, 1, "#ff8fb3")
    + `<rect class="drop" x="${OX + (GX - 0.5) * P}" y="${OY + (GY + 5) * P}" width="${P / 2}" height="${P}" fill="#cfe3ff"/>`;
  // a small lamp, warm
  s += r(190, 50, 1, 12, "#2b3d63") + r(187, 49, 7, 2, "#ffc878") + r(186, 51, 9, 1, "#e0a85a") + r(188, 61, 5, 1, "#2b3d63");
  return s;
}

// ---------------------------------------------------------------- the poster: her BMW i4, from the front
function poster() {
  const X = 176, Y = 8, PW = 34, PH = 24;
  let s = r(X - 1, Y - 1, PW + 2, PH + 2, "#c9d6ff") + r(X, Y, PW, PH, "#071c47");
  // the car, head on: roof, windscreen, mirrors, bonnet, its face
  s += r(X + 11, Y + 3, 12, 1, "#163f8f") + r(X + 10, Y + 4, 14, 3, "#0d1f45") + r(X + 11, Y + 4, 4, 1, "#2a4f9a")
    + r(X + 9, Y + 7, 16, 1, "#163f8f") + r(X + 5, Y + 7, 3, 2, "#1f5fd6") + r(X + 26, Y + 7, 3, 2, "#1f5fd6")
    + r(X + 6, Y + 8, 22, 2, "#2f78f0") + r(X + 8, Y + 8, 6, 1, "#5d9bff")
    + r(X + 4, Y + 10, 26, 6, "#1f5fd6") + r(X + 4, Y + 16, 26, 1, "#1a50b8") + r(X + 7, Y + 15, 20, 2, "#0d1426")
    + r(X + 4, Y + 17, 5, 3, "#0b0f1c") + r(X + 25, Y + 17, 5, 3, "#0b0f1c");
  // the kidneys (silver, slatted), the roundel, the plate
  s += r(X + 12, Y + 11, 4, 4, "#c9d1d9") + r(X + 18, Y + 11, 4, 4, "#c9d1d9") + r(X + 13, Y + 12, 2, 2, "#0d1426") + r(X + 19, Y + 12, 2, 2, "#0d1426")
    + r(X + 16, Y + 10, 2, 1, "#eef2ff") + r(X + 14, Y + 16, 6, 1, "#c9d1d9");
  // the headlights: amber, swept, and they flash when the car locks
  const lamps = r(X + 5, Y + 11, 6, 1, C.amber) + r(X + 6, Y + 12, 4, 1, "#e0a85a") + r(X + 23, Y + 11, 6, 1, C.amber) + r(X + 24, Y + 12, 4, 1, "#e0a85a");
  s += lamps + `<g class="lights">${r(X + 3, Y + 10, 9, 3, "#fff3d6")}${r(X + 22, Y + 10, 9, 3, "#fff3d6")}</g>`;
  s += `<text class="mono" x="${OX + (X + PW / 2) * P}" y="${OY + (Y + PH - 1.4) * P}" font-size="9" fill="${C.muted}" text-anchor="middle" letter-spacing="1">BMW i4</text>`;
  return s;
}

// ---------------------------------------------------------------- the dog, and the bug it sees off
const DOG = { h: "#C8924A", e: "#7A4B22", k: "#14090D", m: "#E3B87A", n: "#14090D", p: "#E3B87A", t: "#C8924A", w: "#ffffff", g: "#FF8FA3" };
const DOG_SLEEP = [
  "....ee............", "...eehhh..........", "..ehhhhhhhhhhh....", ".hkkhhhhhhhhhhhh..", "mmhhhhhhhhhhhhhhh.",
  "nmmhhhhhhhhhhhhhht", ".mmmhhhhhhhhhhhhtt", "..pp.hhhhhhhhhh...",
];
const DOG_UP = [
  "..ee..............", ".eehhh............", ".ehkhhh...........", "nmmhhhh...........", ".mgghhhhhhhhhhh.t.",
  "..mhhhhhhhhhhhhtt.", "...hhhhhhhhhhhh...", "...hhhhhhhhhhhh...", "...hh.hh...hh.hh..", "...pp.pp...pp.pp..",
];
const BUG = ["r.....r", ".rrrrr.", "rrwrwrr", ".rrrrr.", "r.r.r.r"];
const LOCK = ["..aaa..", ".a...a.", ".a...a.", "aaaaaaa", "aaakaaa", "aaakaaa", "aaaaaaa"];

function dogAndBug() {
  const BX = 34, BY = 84;
  const cushion = r(BX - 3, BY + 6, 26, 4, "#5b2c7c") + r(BX - 2, BY + 5, 24, 1, "#7a3d9e") + r(BX - 3, BY + 10, 26, 1, "#3b1d52");
  const sleep = `<g class="dog-sleep" transform="${at(BX, BY - 2)}">${sprite(DOG_SLEEP, DOG)}</g>`;
  const zs = `<g class="zz"><text class="mono" x="${OX + (BX + 2) * P}" y="${OY + (BY - 4) * P}" font-size="12" fill="${C.muted}">z</text>`
    + `<text class="mono z2" x="${OX + (BX - 1) * P}" y="${OY + (BY - 8) * P}" font-size="10" fill="${C.muted}">z</text></g>`;
  const up = `<g class="dog-up" transform="${at(BX, BY - 5)}">${sprite(DOG_UP, DOG)}</g>`;
  const woof = `<g class="woof"><text class="mono" x="${OX + (BX - 6) * P}" y="${OY + (BY - 8) * P}" font-size="13" font-weight="700" fill="${C.ink}">WOOF!</text></g>`;
  // the bug: in from the right along the floor, to the socket, stopped, and off again
  const bug = `<g class="bugpath"><g class="bug">${sprite(BUG, { r: "#ff4d4d", w: "#fff" })}</g></g>`;
  const SX = 104, SY = 87;                                        // where it is stopped: at the foot of the cable
  const lock = `<g transform="${at(SX + 0, SY - 12)}"><g class="lock">${sprite(LOCK, { a: C.amber, k: "#7a4b22" })}`
    + `<text class="mono" x="${9 * P}" y="${5 * P}" font-size="12" fill="${C.amber}">nope.</text></g></g>`;
  const ring = `<g transform="translate(${OX + (SX + 3.5) * P} ${OY + (SY + 2.5) * P})"><circle class="ring" r="26" fill="none" stroke="#ff4d4d" stroke-width="2"/></g>`;
  return { svg: cushion + sleep + zs + up + woof + `<g transform="${at(0, SY)}">${bug}</g>` + ring + lock, SX, SY };
}

// ---------------------------------------------------------------- today's sunset in Cairo (NOAA's formula)
function cairoSunset(date = new Date()) {
  const lat = 30.0444, lon = 31.2357, rad = Math.PI / 180;
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const n = Math.floor((date - start) / 864e5);
  const g = (2 * Math.PI / 365) * (n - 1 + 0.5);
  const eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g)
    - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(lat * rad) * Math.cos(decl)) - Math.tan(lat * rad) * Math.tan(decl)) / rad;
  const utcMin = 720 - 4 * (lon - ha) - eqt;                    // sunset, minutes after UTC midnight
  // Egypt: UTC+3 in summer time (last Friday of April to last Thursday of October), else UTC+2
  const y = date.getUTCFullYear();
  const lastDow = (m, dow) => { const d = new Date(Date.UTC(y, m + 1, 0)); while (d.getUTCDay() !== dow) d.setUTCDate(d.getUTCDate() - 1); return d; };
  const dst = date >= lastDow(3, 5) && date < lastDow(9, 4);
  const local = (utcMin + (dst ? 180 : 120) + 1440) % 1440;
  return `${String(Math.floor(local / 60)).padStart(2, "0")}:${String(Math.round(local % 60)).padStart(2, "0")}`;
}

// ---------------------------------------------------------------- put together
const win = windowScene();
const dog = dogAndBug();
const sunset = cairoSunset();
const neonX = 98, neonY = 9;
const neon = `<g class="neon" filter="url(#neonGlow)">${word("OPEN TO", neonX + 13, neonY, "#ff7ac8")}${word("INTERNSHIPS", neonX + 5, neonY + 7, "#ff7ac8")}</g>`
  + r(neonX + 2, neonY - 2, 1, 15, "#3a2a4a") + r(neonX + 50, neonY - 2, 1, 15, "#3a2a4a");

// the bug's walk, in pixels along the floor: in from the right edge, stopped under the socket, and back out
const BUG_IN = 8, BUG_AT = 12, BUG_TURN = 13.6, BUG_OUT = 15.4, xIn = (AW + 2) * P, xAt = dog.SX * P;
const css = [
  `.mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}`,
  `.sun{animation:sun ${LOOP}s linear infinite}`,
  kf("sun", [[0, "transform:translateY(" + 14 * P + "px);opacity:0"], [0.6, "transform:translateY(" + 14 * P + "px);opacity:1"],
    [24, "transform:translateY(" + 36 * P + "px);opacity:1"], [24.1, "opacity:0"], [30, "transform:translateY(" + 14 * P + "px);opacity:0"]]),
  `.road{animation:road ${LOOP}s linear infinite}`,
  kf("road", [[0, "opacity:0"], [1, "opacity:1"], [16, "opacity:1"], [21, "opacity:0"], [30, "opacity:0"]]),
  `.glint{animation:glint 1.4s steps(1,end) infinite}@keyframes glint{50%{opacity:.35}}`,
  `.ripple{animation:ripple 3.6s ease-in-out infinite alternate}@keyframes ripple{to{transform:translateX(${2 * P}px);opacity:.05}}`,
  `.boat{animation:boat ${LOOP}s linear infinite}`,
  kf("boat", [[0, "transform:translateX(0)"], [30, `transform:translateX(${84 * P}px)`]]),
  `.chalet{animation:chalet ${LOOP}s steps(1,end) infinite}`,
  kf("chalet", [[0, "opacity:1"], [2, "opacity:0"], [21, "opacity:1"], [30, "opacity:1"]]),
  `.dusk{opacity:0;animation:dusk ${LOOP}s linear infinite}`,
  kf("dusk", [[0, "opacity:.35"], [2, "opacity:0"], [18, "opacity:0"], [25, "opacity:.62"], [28.5, "opacity:.62"], [30, "opacity:.35"]]),
  `.warm{animation:warm ${LOOP}s linear infinite}`,
  kf("warm", [[0, "opacity:.4"], [3, "opacity:1"], [20, "opacity:.9"], [26, "opacity:.15"], [30, "opacity:.4"]]),
  `.star{opacity:0;animation:star ${LOOP}s linear infinite}`,
  kf("star", [[0, "opacity:.3"], [2, "opacity:0"], [22, "opacity:0"], [26, "opacity:1"], [27, "opacity:.6"], [28.5, "opacity:1"], [30, "opacity:.3"]]),
  `.birds{animation:birds ${LOOP}s linear infinite}`,
  kf("birds", [[0, "transform:translate(0,0)"], [4, "transform:translate(0,0)"], [12, `transform:translate(${84 * P}px,${-6 * P}px)`], [12.01, "transform:translate(0,0)"], [30, "transform:translate(0,0)"]]),
  `.flap{animation:flap .5s steps(1,end) infinite}@keyframes flap{50%{transform:translateY(${P}px)}}`,
  `.petal{opacity:0;animation:petal ${LOOP}s linear infinite}`,
  kf("petal", [[0, "opacity:0;transform:translate(0,0)"], [18, "opacity:0;transform:translate(0,0)"], [18.2, "opacity:1;transform:translate(0,0)"],
    [20, `opacity:1;transform:translate(${3 * P}px,${5 * P}px) rotate(40deg)`], [21.6, `opacity:1;transform:translate(${1 * P}px,${9 * P}px) rotate(-20deg)`],
    [24, `opacity:1;transform:translate(${1 * P}px,${9 * P}px)`], [25, `opacity:0;transform:translate(${1 * P}px,${9 * P}px)`], [30, "opacity:0"]]),
  `.code{animation:code 9s linear infinite}@keyframes code{to{transform:translateY(${-52 * P}px)}}`,
  `.pass{opacity:0;animation:pass ${LOOP}s steps(1,end) infinite}`,
  kf("pass", [[0, "opacity:0"], [16, "opacity:1"], [19.5, "opacity:0"], [30, "opacity:0"]]),
  `.led{animation:led 1.2s steps(1,end) infinite}@keyframes led{50%{fill:#5dff9a}}`,
  `.ice{animation:ice 3.2s ease-in-out infinite alternate}.ice2{animation-duration:2.6s;animation-delay:-1s}@keyframes ice{to{transform:translateY(${P}px)}}`,
  `.drop{animation:drop 7s ease-in infinite}@keyframes drop{0%,60%{transform:translateY(0);opacity:0}64%{opacity:1}100%{transform:translateY(${8 * P}px);opacity:0}}`,
  `.neon{animation:neon ${LOOP}s steps(1,end) infinite}`,
  kf("neon", [[0, "opacity:1"], [3, "opacity:.25"], [3.15, "opacity:1"], [3.3, "opacity:.3"], [3.4, "opacity:1"], [19, "opacity:.3"], [19.12, "opacity:1"], [30, "opacity:1"]]),
  `.lights{opacity:0;animation:lights ${LOOP}s steps(1,end) infinite}`,
  kf("lights", [[0, "opacity:0"], [BUG_AT + 0.5, "opacity:.9"], [BUG_AT + 0.75, "opacity:0"], [BUG_AT + 1, "opacity:.9"], [BUG_AT + 1.25, "opacity:0"], [30, "opacity:0"]]),
  // the dog: asleep, then up and barking while the bug is there, then back down
  `.dog-sleep{animation:sleep ${LOOP}s steps(1,end) infinite}`,
  kf("sleep", [[0, "opacity:1"], [BUG_AT - 0.6, "opacity:0"], [BUG_OUT + 1.2, "opacity:1"], [30, "opacity:1"]]),
  `.zz{animation:sleep ${LOOP}s steps(1,end) infinite}.zz text{animation:zz 2.4s ease-in-out infinite}.zz .z2{animation-delay:1.2s}`,
  `@keyframes zz{0%{opacity:0;transform:translateY(0)}40%{opacity:1}100%{opacity:0;transform:translateY(-10px)}}`,
  `.dog-up{opacity:0;animation:up ${LOOP}s steps(1,end) infinite}`,
  kf("up", [[0, "opacity:0"], [BUG_AT - 0.6, "opacity:1"], [BUG_OUT + 1.2, "opacity:0"], [30, "opacity:0"]]),
  `.woof{opacity:0;animation:woof ${LOOP}s steps(1,end) infinite}`,
  kf("woof", [[0, "opacity:0"], [BUG_AT - 0.4, "opacity:1"], [BUG_AT + 0.3, "opacity:0"], [BUG_AT + 0.6, "opacity:1"], [BUG_AT + 1.4, "opacity:0"], [30, "opacity:0"]]),
  `.bugpath{animation:bugpath ${LOOP}s linear infinite}`,
  kf("bugpath", [[0, `transform:translateX(${xIn}px)`], [BUG_IN, `transform:translateX(${xIn}px)`], [BUG_AT, `transform:translateX(${xAt}px)`],
    [BUG_TURN, `transform:translateX(${xAt}px)`], [BUG_OUT, `transform:translateX(${xIn}px)`], [30, `transform:translateX(${xIn}px)`]]),
  `.bug{animation:bugwalk .3s steps(1,end) infinite}@keyframes bugwalk{50%{transform:translateY(-1px)}}`,
  `.lock{opacity:0;transform-box:fill-box;transform-origin:50% 100%;animation:lock ${LOOP}s ease-out infinite}`,
  kf("lock", [[0, "opacity:0;transform:scale(.4)"], [BUG_AT, "opacity:0;transform:scale(.4)"], [BUG_AT + 0.2, "opacity:1;transform:scale(1.15)"],
    [BUG_AT + 0.4, "opacity:1;transform:scale(1)"], [BUG_TURN + 0.4, "opacity:1;transform:scale(1)"], [BUG_TURN + 0.8, "opacity:0;transform:scale(1)"], [30, "opacity:0"]]),
  `.ring{opacity:0;transform-box:fill-box;transform-origin:center;animation:ring ${LOOP}s ease-out infinite}`,
  kf("ring", [[0, "opacity:0;transform:scale(.3)"], [BUG_AT, "opacity:0;transform:scale(.3)"], [BUG_AT + 0.1, "opacity:1;transform:scale(.4)"],
    [BUG_AT + 1, "opacity:0;transform:scale(1.4)"], [30, "opacity:0"]]),
  `@media (prefers-reduced-motion:reduce){*{animation:none!important}.dusk,.star,.petal,.pass,.lights,.dog-up,.woof,.lock,.ring{opacity:0}}`,
].join("");

const status = `<text class="mono" x="24" y="${H - 16}" font-size="13" fill="${C.muted}">gana@github:~$ <tspan fill="${C.ink}">cat now.txt</tspan>`
  + `<tspan dx="14" fill="${C.ink}">iced coffee in hand · sunset in Cairo today at ${sunset} · the dog is on guard</tspan></text>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Gana's room in pixel art: a sunset over a Swiss lake and the Alps through the window, red roses, an iced coffee, a BMW i4 poster, a sleeping dog and an OPEN TO INTERNSHIPS neon sign. Now and then a red bug, a forged frame, crawls in: the dog barks, a padlock stops it and the car's lights flash as it locks. Sunset in Cairo today: ${sunset}.">
<title>Gana's room: sunset in Cairo today at ${sunset}</title>
<style>${css}</style>
<defs>
${win.defs}
<linearGradient id="latte" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8c79a"/><stop offset=".35" stop-color="#c8925a"/><stop offset="1" stop-color="#6b3f22"/></linearGradient>
<radialGradient id="warmth" cx="50%" cy="0%" r="70%"><stop offset="0" stop-color="#ff9a6a" stop-opacity=".22"/><stop offset="1" stop-color="#ff9a6a" stop-opacity="0"/></radialGradient>
<filter id="neonGlow" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<clipPath id="room"><rect x="${OX}" y="${OY}" width="${AW * P}" height="${AH * P}" rx="6"/></clipPath>
</defs>
<rect width="${W}" height="${H}" rx="12" fill="#071c47"/>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="12" fill="none" stroke="#1f4282"/>
<circle cx="20" cy="15" r="5" fill="#ff5f56"/><circle cx="36" cy="15" r="5" fill="#ffbd2e"/><circle cx="52" cy="15" r="5" fill="#27c93f"/>
<text class="mono" x="${W / 2}" y="19" fill="${C.muted}" font-size="12" text-anchor="middle">gana@github: ~/room</text>
<g clip-path="url(#room)">
${r(0, 0, AW, 80, C.wall)}${r(0, 0, AW, 2, C.wall2)}${r(0, 80, AW, AH - 80, C.floor)}${r(0, 80, AW, 1, C.floorLine)}
${win.svg}
${roses(win.X + 2, win.Y + win.WH - 10)}
${neon}
${poster()}
${desk()}
${dog.svg}
</g>
${status}
</svg>`;

writeFileSync(OUT, svg);
console.log(`wrote ${OUT} (${(svg.length / 1024).toFixed(0)} KB), sunset in Cairo today ${sunset}`);
