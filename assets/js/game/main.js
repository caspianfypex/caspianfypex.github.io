// main.js - game loop and state

import { createAudio } from "./audio.js";
import { createInput } from "./input.js";
import { createPlayer } from "./player.js";
import { createProgress, TOTAL, XP_PER_SECTION } from "./progress.js";
import { createRobot, nextJoke } from "./robot.js";
import { SECTIONS, getSection } from "./sections.js";
import { createUI } from "./ui.js";
import {
  SPAWN,
  VIEW_W,
  VIEW_H,
  WORLD_W,
  WORLD_H,
  createGround,
  createProps,
  drawSigns,
  nearbyBuilding,
  readColors
} from "./world.js";

const root = document.getElementById("game");
const canvas = document.getElementById("town");
const ctx = canvas.getContext("2d");
const startScreen = document.getElementById("start-screen");
const startButton = document.getElementById("start-button");
const skipButton = document.getElementById("skip-button");
const actionButton = document.getElementById("action-button");
const smallScreen = window.matchMedia("(pointer: coarse), (max-width: 48rem)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// The world is drawn at its logical size, then scaled up with hard pixel edges
const buffer = document.createElement("canvas");
buffer.width = VIEW_W;
buffer.height = VIEW_H;
const bufferCtx = buffer.getContext("2d");

const colors = readColors();
const ground = createGround(colors);
const props = createProps(colors);
const progress = createProgress();
const audio = createAudio();

export const game = {
  mode: "start", // "start" | "playing" | "panel" (any dialog)
  plain: false, // true while the plain resume is shown instead of the game
  player: createPlayer(SPAWN, colors.accent),
  camera: { x: 0, y: 0 },
  near: null // id of the building the player is standing at
};

const input = createInput({
  root,
  isActive: () => game.mode === "playing" && !game.plain,
  onInteract: openNearby
});
input.bindDpad(document.getElementById("dpad"));
actionButton.addEventListener("click", openNearby);

let waitingToasts = []; // achievements earned while a dialog covers the page
let modeBeforeSummary = "playing";

const ui = createUI({
  onPrompt: openNearby,
  onPanelClose: () => {
    resume("playing");
    if (progress.complete && !progress.state.endShown) showSummary();
    else flushToasts();
  },
  onEndClose: () => {
    resume(modeBeforeSummary);
    flushToasts();
  },
  onSummary: showSummary,
  onSound: () => audio.toggle(),
  onReset: resetProgress,
  onPointerUsed: () => {
    if (game.mode === "playing") canvas.focus({ preventScroll: true });
  }
});

const robot = createRobot({
  reducedMotion,
  onFound: () => {
    const fresh = progress.findRobot();
    ui.showJoke(nextJoke(progress.state));
    progress.save();
    audio.play("robot");
    waitingToasts.push(...fresh);
    flushToasts();
  },
  onLeave: () => ui.hideJoke()
});

// ---------- Actions ----------
function resume(mode) {
  game.mode = mode;
  if (mode === "playing") canvas.focus({ preventScroll: true });
}

function pause() {
  game.mode = "panel";
  input.clear();
  game.player.moving = false;
}

function openNearby() {
  if (game.mode !== "playing" || !game.near) return;
  pause();
  waitingToasts.push(...progress.discover(game.near));
  updateHUD();
  audio.play("open");
  ui.openPanel(getSection(game.near));
}

function flushToasts() {
  if (!waitingToasts.length) return;
  waitingToasts.forEach((achievement) => ui.toast(achievement.title, achievement.text));
  waitingToasts = [];
  audio.play("achievement");
}

function showSummary() {
  modeBeforeSummary = game.mode === "start" ? "start" : "playing";
  pause();
  progress.markEndShown();
  audio.play("win");
  const { name, tagline, links } = window.PROFILE;
  ui.openEnd({ name, tagline, links, points: progress.xp, achievements: progress.unlocked() });
}

function resetProgress() {
  progress.reset();
  waitingToasts = [];
  game.player.reset();
  robot.reset();
  ui.hideJoke();
  ui.clearToasts();
  Object.assign(game.camera, cameraTarget());
  updateHUD();
  ui.toast("Progress reset", "the town is waiting to be explored again");
}

function updateHUD() {
  ui.updateHUD({ count: progress.count, total: TOTAL, points: progress.xp, maxPoints: TOTAL * XP_PER_SECTION });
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
  window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener(
    "change",
    () => {
      resize();
      watchPixelRatio();
    },
    { once: true }
  );
}

function render() {
  const camX = Math.round(game.camera.x);
  const camY = Math.round(game.camera.y);

  bufferCtx.drawImage(ground, camX, camY, VIEW_W, VIEW_H, 0, 0, VIEW_W, VIEW_H);
  // Things further down the screen are drawn last, so they appear in front
  [...props, robot, game.player]
    .sort((a, b) => a.baseY - b.baseY)
    .forEach((item) => item.draw(bufferCtx, camX, camY, game.player));
  robot.drawHint(bufferCtx, camX, camY);

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(buffer, 0, 0, canvas.width, canvas.height);

  // A tick marks the buildings already visited
  const titles = Object.fromEntries(SECTIONS.map((s) => [s.id, progress.has(s.id) ? `${s.title} ✓` : s.title]));
  drawSigns(ctx, {
    camX,
    camY,
    colors,
    titles,
    scale: canvas.width / VIEW_W,
    dpr: window.devicePixelRatio || 1,
    player: game.player
  });
}

// ---------- Loop ----------
function update(dt) {
  if (game.mode === "playing") {
    game.player.update(dt, input.movement());
    robot.update(dt, game.player);
  }
  game.near = nearbyBuilding(game.player.x, game.player.y)?.id ?? null;
  ui.setPrompt(game.mode === "playing" && game.near ? getSection(game.near) : null);
  moveCamera(dt);
}

let frameId = 0;
let lastTime = null;
let mapOnScreen = true;

new IntersectionObserver(([entry]) => {
  mapOnScreen = entry.isIntersecting;
  if (mapOnScreen) render();
}).observe(canvas);

function frame(now) {
  const dt = lastTime === null ? 0 : Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  update(dt);
  // Redraw only while the map is in use: not behind a panel or the start screen, nor scrolled out of view
  if (game.mode === "playing" && mapOnScreen) render();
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
  } else if (!game.plain) {
    startLoop();
  }
});

// ---------- Plain resume ----------
skipButton.addEventListener("click", () => {
  game.plain = !game.plain;
  ui.setPlainResume(game.plain);
  if (game.plain) {
    stopLoop();
    input.clear();
    ui.hideJoke();
    robot.reset();
  } else {
    resize();
    startLoop();
    // Hand the keyboard back to the game, otherwise the arrow keys would stay on the button
    (game.mode === "start" ? startButton : canvas).focus({ preventScroll: true });
  }
});

// ---------- Start ----------
startButton.addEventListener("click", () => {
  startScreen.hidden = true;
  canvas.tabIndex = 0; // the map becomes a tab stop only once the game has started
  resume("playing");
  // Bring the map and the touch controls into view together
  if (smallScreen.matches) root.scrollIntoView({ block: "nearest" });
});

document.getElementById("boot-note").remove();
root.hidden = false;
skipButton.hidden = false;
updateHUD();
Object.assign(game.camera, cameraTarget());
new ResizeObserver(resize).observe(canvas);
watchPixelRatio();
resize();
startLoop();
document.fonts.ready.then(render); // signs use the site font: redraw once it has loaded
