// main.js - game loop and state

import { createInput } from "./input.js";

const VIEW_W = 320;
const VIEW_H = 200;
const SPEED = 70; // logical pixels per second

const root = document.getElementById("game");
const canvas = document.getElementById("town");
const ctx = canvas.getContext("2d");
const startScreen = document.getElementById("start-screen");
const startButton = document.getElementById("start-button");

// The world is drawn at its logical size, then scaled up with hard pixel edges
const buffer = document.createElement("canvas");
buffer.width = VIEW_W;
buffer.height = VIEW_H;
const bufferCtx = buffer.getContext("2d");

export const game = {
  mode: "start", // "start" | "playing"
  frames: 0,
  player: { x: VIEW_W / 2, y: VIEW_H / 2 }
};

const input = createInput({
  root,
  isActive: () => game.mode === "playing",
  onInteract: () => {}
});

// ---------- Display ----------
function resize() {
  const width = canvas.clientWidth;
  if (!width) return;
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round((canvas.width * VIEW_H) / VIEW_W);
  render(); // resizing clears the canvas
}

function watchPixelRatio() {
  // Fires when the window moves to a screen with a different pixel density
  window
    .matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
    .addEventListener("change", () => { resize(); watchPixelRatio(); }, { once: true });
}

// ---------- Loop ----------
function update(dt) {
  if (game.mode !== "playing") return;
  const move = input.movement();
  game.player.x = Math.min(VIEW_W - 5, Math.max(5, game.player.x + move.x * SPEED * dt));
  game.player.y = Math.min(VIEW_H - 5, Math.max(5, game.player.y + move.y * SPEED * dt));
}

function render() {
  bufferCtx.fillStyle = "#8fb573";
  bufferCtx.fillRect(0, 0, VIEW_W, VIEW_H);
  bufferCtx.fillStyle = "#1f4d3a";
  bufferCtx.fillRect(Math.round(game.player.x) - 5, Math.round(game.player.y) - 5, 10, 10);

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(buffer, 0, 0, canvas.width, canvas.height);
}

let frameId = 0;
let lastTime = null;

function frame(now) {
  const dt = lastTime === null ? 0 : Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  game.frames += 1;
  update(dt);
  render();
  frameId = requestAnimationFrame(frame);
}

function startLoop() {
  if (frameId) return;
  lastTime = null; // no time jump after a pause
  frameId = requestAnimationFrame(frame);
}

function stopLoop() {
  cancelAnimationFrame(frameId);
  frameId = 0;
}

// Pause while the tab is hidden
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopLoop();
    input.clear();
  } else {
    startLoop();
  }
});

// ---------- Start ----------
startButton.addEventListener("click", () => {
  game.mode = "playing";
  startScreen.hidden = true;
  canvas.focus({ preventScroll: true });
});

document.getElementById("boot-note").remove();
root.hidden = false;
new ResizeObserver(resize).observe(canvas);
watchPixelRatio();
resize();
startLoop();
