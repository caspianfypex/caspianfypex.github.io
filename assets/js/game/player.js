// player.js - the player's pixel character: movement, collision and walk animation

import { collides } from "./world.js";

const SPEED = 80; // logical pixels per second
const BODY_W = 10; // collision box around the feet
const BODY_H = 6;
const STEPS_PER_SECOND = 7;

// 12 x 16 pixel art. Letters are looked up in the palette below, "." is empty.
const HEAD_DOWN = [
  "....hhhh....",
  "..hhhhhhhh..",
  ".hhhhhhhhhh.",
  ".hhsssssshh.",
  ".hsesssseSh.",
  "..ssssssss..",
  "...ssmmss...",
  "..gggggggg..",
  ".gggyggyggg.",
  ".gggyggyggg.",
  ".sggggggggs.",
  "..gggggggg.."
];
const HEAD_UP = [
  "....hhhh....",
  "..hhhhhhhh..",
  ".hhhhhhhhhh.",
  ".hhhhhhhhhh.",
  ".hhhhhhhhhh.",
  "..hhhhhhhh..",
  "....ssss....",
  "..ggbbbbgg..",
  ".ggbbbbbbgg.",
  ".ggbyyyybgg.",
  ".sgbbbbbbgs.",
  "..gggggggg.."
];
const HEAD_SIDE = [
  "....hhhh....",
  "...hhhhhhh..",
  "..hhhhhhhh..",
  "..hhhhsssh..",
  "..hhhsssse..",
  "..hhssssss..",
  "....sssm....",
  "..bbgggg....",
  ".bbbggggg...",
  ".bbbggsgg...",
  ".bbbggsgg...",
  "...gggggg..."
];

const LEGS_STAND = ["..pppppppp..", "..ppp..ppp..", "..ppp..ppp..", "..ooo..ooo.."];
const LEGS_STEP = ["..pppppppp..", "..ppp..ppp..", "..ooo..ppp..", ".......ooo.."];
const SIDE_STAND = ["....pppp....", "....pppp....", "....pppp....", "....ooooo..."];
const SIDE_STEP = ["...pppppp...", "..ppp..ppp..", "..pp....pp..", "..oo....ooo."];

function drawSprite(rows, colors, mirrored) {
  const canvas = document.createElement("canvas");
  canvas.width = 12;
  canvas.height = 16;
  const ctx = canvas.getContext("2d");
  rows.forEach((row, y) => {
    [...row].forEach((letter, x) => {
      if (letter === ".") return;
      ctx.fillStyle = colors[letter];
      ctx.fillRect(mirrored ? 11 - x : x, y, 1, 1);
    });
  });
  return canvas;
}

// For each direction: the standing frame and the two walking frames
function createSprites(accent) {
  const colors = {
    h: "#3a2a20",
    s: "#e8b48a",
    S: "#e8b48a",
    e: "#2a2d2b",
    m: "#b5705a",
    g: accent,
    y: "#e5b84b",
    p: "#2f3a4a",
    o: "#faf7f2",
    b: "#a8683c"
  };
  const make = (head, legs, mirrored = false) => drawSprite([...head, ...legs], colors, mirrored);
  const flip = (legs) => legs.map((row) => [...row].reverse().join(""));
  return {
    down: [make(HEAD_DOWN, LEGS_STAND), make(HEAD_DOWN, LEGS_STEP), make(HEAD_DOWN, flip(LEGS_STEP))],
    up: [make(HEAD_UP, LEGS_STAND), make(HEAD_UP, LEGS_STEP), make(HEAD_UP, flip(LEGS_STEP))],
    right: [make(HEAD_SIDE, SIDE_STAND), make(HEAD_SIDE, SIDE_STEP), make(HEAD_SIDE, SIDE_STAND)],
    left: [make(HEAD_SIDE, SIDE_STAND, true), make(HEAD_SIDE, SIDE_STEP, true), make(HEAD_SIDE, SIDE_STAND, true)]
  };
}

export function createPlayer(spawn, accent) {
  const sprites = createSprites(accent);

  return {
    x: spawn.x, // centre of the feet
    y: spawn.y,
    facing: "down",
    moving: false,
    walkTime: 0,

    get baseY() {
      return this.y;
    },

    reset() {
      this.x = spawn.x;
      this.y = spawn.y;
      this.facing = "down";
      this.moving = false;
    },

    update(dt, move) {
      this.moving = Boolean(move.x || move.y);
      if (!this.moving) {
        this.walkTime = 0;
        return;
      }
      if (move.facing) this.facing = move.facing;
      this.walkTime += dt;
      // One axis at a time, so the player slides along walls
      this.moveAxis(move.x * SPEED * dt, 0);
      this.moveAxis(0, move.y * SPEED * dt);
    },

    moveAxis(dx, dy) {
      let remaining = Math.abs(dx || dy);
      const sx = Math.sign(dx);
      const sy = Math.sign(dy);
      // Small steps, so the player stops flush against walls and never skips through one
      while (remaining > 0) {
        const step = Math.min(1, remaining);
        const nx = this.x + sx * step;
        const ny = this.y + sy * step;
        if (collides(nx - BODY_W / 2, ny - BODY_H, BODY_W, BODY_H)) return;
        this.x = nx;
        this.y = ny;
        remaining -= step;
      }
    },

    draw(ctx, camX, camY) {
      const frame = this.moving ? 1 + (Math.floor(this.walkTime * STEPS_PER_SECOND) % 2) : 0;
      const x = Math.round(this.x) - camX;
      const y = Math.round(this.y) - camY;
      ctx.fillStyle = "rgba(20, 35, 20, 0.28)";
      ctx.fillRect(x - 5, y - 2, 10, 3);
      ctx.drawImage(sprites[this.facing][frame], x - 6, y - 15);
    }
  };
}
