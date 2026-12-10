// main.js - game loop and state

import { createInput } from "./input.js";
import { createPlayer } from "./player.js";
import { SECTIONS, getSection } from "./sections.js";
import { createUI } from "./ui.js";
import {
  SPAWN, VIEW_W, VIEW_H, WORLD_W, WORLD_H,
  createGround, createProps, drawSigns, nearbyBuilding, readColors
} from "./world.js";

const root = document.getElementById("game");
const canvas = document.getElementById("town");
const ctx = canvas.getContext("2d");
const startScreen = document.getElementById("start-screen");
const startButton = document.getElementById("start-button");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// The world is drawn at its logical size, then scaled up with hard pixel edges
const buffer = document.createElement("canvas");
buffer.width = VIEW_W;
buffer.height = VIEW_H;
const bufferCtx = buffer.getContext("2d");

const colors = readColors();
const ground = createGround(colors);
const props = createProps(colors);
const titles = Object.fromEntries(SECTIONS.map((section) => [section.id, section.title]));

export const game = {
  mode: "start", // "start" | "playing" | "panel"
  frames: 0,
  player: createPlayer(SPAWN, colors.accent),
  camera: { x: 0, y: 0 },
  near: null // id of the building the player is standing at
};

const input = createInput({
  root,
  isActive: () => game.mode === "playing",
  onInteract: openNearby
});

const ui = createUI({
  onPrompt: openNearby,
  onPanelClose: () => {
    game.mode = "playing";
    canvas.focus({ preventScroll: true });
  }
});

function openNearby() {
  if (game.mode !== "playing" || !game.near) return;
  game.mode = "panel";
  input.clear();
  game.player.moving = false;
  ui.openPanel(getSection(game.near));
}

// ---------- Camera ----------
function cameraTarget() {
  const clamp = (value, max) => Math.min(max, Math.max(0, value));
  return {
    x: clamp(game.player.x - VIEW_W / 2, WORLD_W - VIEW_W),
    y: clamp(game.player.y - VIEW_H / 2, WORLD_H - VIEW_H)
  };
}

function moveCamera(dt) {
  const target = cameraTarget();
  // Ease towards the player, or follow exactly when motion should be reduced
  const amount = reducedMotion.matches ? 1 : 1 - Math.exp(-8 * dt);
  game.camera.x += (target.x - game.camera.x) * amount;
  game.camera.y += (target.y - game.camera.y) * amount;
}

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

function render() {
  const camX = Math.round(game.camera.x);
  const camY = Math.round(game.camera.y);

  bufferCtx.drawImage(ground, camX, camY, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);
  // Things further down the screen are drawn last, so they appear in front
  [...props, game.player]
    .sort((a, b) => a.baseY - b.baseY)
    .forEach((item) => item.draw(bufferCtx, camX, camY, game.player));

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(buffer, 0, 0, canvas.width, canvas.height);
  drawSigns(ctx, {
    camX, camY, colors, titles,
    scale: canvas.width / VIEW_W,
    dpr: window.devicePixelRatio || 1
  });
}

// ---------- Loop ----------
function update(dt) {
  if (game.mode === "playing") game.player.update(dt, input.movement());
  game.near = nearbyBuilding(game.player.x, game.player.y)?.id ?? null;
  ui.setPrompt(game.mode === "playing" && game.near ? getSection(game.near) : null);
  moveCamera(dt);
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
Object.assign(game.camera, cameraTarget());
new ResizeObserver(resize).observe(canvas);
watchPixelRatio();
resize();
startLoop();
