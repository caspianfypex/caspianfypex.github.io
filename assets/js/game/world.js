// world.js - tile map, building positions, collision and the town's pixel art
// Nothing here touches the DOM until a draw function is called.

const TILE = 16;
const MAP_W = 40;
const MAP_H = 30;
export const WORLD_W = MAP_W * TILE;
export const WORLD_H = MAP_H * TILE;
export const VIEW_W = 320;
export const VIEW_H = 200;

export const SPAWN = { x: 20 * TILE, y: 12.5 * TILE };

// Positions and sizes are in tiles. `id` matches a section in sections.js
const BUILDINGS = [
  { id: "about", x: 3, y: 4, w: 6, h: 5, wall: "#f3e6cc", roof: "#a8533c" },
  { id: "education", x: 15, y: 3, w: 10, h: 6, wall: "#f2eee6", roof: "#1f4d3a" },
  { id: "skills", x: 30, y: 4, w: 7, h: 5, wall: "#e9dcc3", roof: "#6d4a6a" },
  { id: "experience", x: 4, y: 13, w: 7, h: 5, wall: "#d9c3a0", roof: "#4a5a66" },
  { id: "projects", x: 29, y: 13, w: 7, h: 5, wall: "#e4edf0", roof: "#2f6f7a" },
  { id: "languages", x: 4, y: 22, w: 8, h: 5, wall: "#f3e1d3", roof: "#b9822f" },
  { id: "contact", x: 29, y: 22, w: 7, h: 5, wall: "#f2eee6", roof: "#a33b32" },
  // The park is a fenced garden, not a solid building
  { id: "funfacts", x: 16, y: 21, w: 9, h: 6, park: true }
];

// [x, y, width, height] in tiles
// prettier-ignore
const PATHS = [
  [5, 9, 30, 2],   // top street
  [6, 18, 29, 2],  // middle street
  [6, 27, 9, 2], [26, 27, 9, 2], // bottom street, either side of the park
  [19, 11, 2, 10], // central avenue
  [13, 11, 2, 18], // west lane
  [26, 11, 2, 18], // east lane
  [17, 13, 6, 4],  // plaza
  [19, 21, 2, 3]   // park walk
];

// prettier-ignore
const TREES = [
  [2, 2], [3, 11], [26, 3], [28, 6], [38, 3], [37, 11], [2, 11], [2, 20],
  [11, 13], [11, 15], [28, 13], [28, 15], [37, 15], [2, 15], [37, 19], [37, 24],
  [2, 25], [2, 28], [37, 28], [16, 12], [23, 12], [16, 17], [23, 17],
  [12, 22], [12, 24], [15, 28], [24, 28], [28, 3], [10, 20], [29, 20], [27, 1], [8, 1]
];

const FOUNTAIN = { x: 19, y: 14, w: 2, h: 2 };
const POND = { x: 17, y: 23, w: 2, h: 2 };
const BENCH = { x: 22, y: 23, w: 2, h: 1 };

// The big oak hides the golden robot. Its trunk is solid, its crown is not.
const OAK = {
  trunk: { x: 11, y: 5, w: 2, h: 1 },
  canopy: { left: 156, top: 24, width: 72, height: 60 },
  baseY: 6 * TILE
};

// ---------- Collision ----------
const solid = new Uint8Array(MAP_W * MAP_H);

function block(x, y, w = 1, h = 1) {
  for (let ty = y; ty < y + h; ty++) {
    for (let tx = x; tx < x + w; tx++) solid[ty * MAP_W + tx] = 1;
  }
}

function parkFence(park) {
  const tiles = [];
  const right = park.x + park.w - 1;
  const bottom = park.y + park.h - 1;
  for (let x = park.x; x <= right; x++) {
    if (x !== 19 && x !== 20) tiles.push([x, park.y]); // gate in the middle of the top side
    tiles.push([x, bottom]);
  }
  for (let y = park.y + 1; y < bottom; y++) tiles.push([park.x, y], [right, y]);
  return tiles;
}

block(0, 0, MAP_W, 1);
block(0, MAP_H - 1, MAP_W, 1);
block(0, 0, 1, MAP_H);
block(MAP_W - 1, 0, 1, MAP_H);
BUILDINGS.forEach((b) => {
  if (b.park) parkFence(b).forEach(([x, y]) => block(x, y));
  else block(b.x, b.y, b.w, b.h);
});
block(36, 26); // the post office mailbox, drawn beside its door
TREES.forEach(([x, y]) => block(x, y));
[OAK.trunk, FOUNTAIN, POND, BENCH].forEach((r) => block(r.x, r.y, r.w, r.h));

function isSolidTile(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= MAP_W || ty >= MAP_H) return true;
  return solid[ty * MAP_W + tx] === 1;
}

/** True if the rectangle (in pixels) overlaps any solid tile */
export function collides(left, top, width, height) {
  const lastX = Math.floor((left + width - 0.001) / TILE);
  const lastY = Math.floor((top + height - 0.001) / TILE);
  for (let ty = Math.floor(top / TILE); ty <= lastY; ty++) {
    for (let tx = Math.floor(left / TILE); tx <= lastX; tx++) {
      if (isSolidTile(tx, ty)) return true;
    }
  }
  return false;
}

// ---------- Doors ----------
function doorOf(building) {
  const x = (building.x + building.w / 2) * TILE;
  // The park is entered from the top, buildings from the bottom
  const y = (building.park ? building.y : building.y + building.h) * TILE;
  return { x, y };
}

/** The building whose door the player is standing near, or null */
export function nearbyBuilding(px, py) {
  return (
    BUILDINGS.find((b) => {
      const door = doorOf(b);
      const above = b.park ? 24 : 2;
      return Math.abs(px - door.x) <= 24 && py >= door.y - above && py <= door.y + 28;
    }) || null
  );
}

// ---------- Drawing ----------
function rect(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

// Repeatable "random" number for scattering grass tufts and flowers
function noise(x, y) {
  return ((x * 73856093) ^ (y * 19349663)) >>> 0;
}

function drawGrassAndPaths(ctx, colors) {
  rect(ctx, "#8fb573", 0, 0, WORLD_W, WORLD_H);
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const n = noise(x, y);
      rect(ctx, "#82a968", x * TILE + (n % 12), y * TILE + ((n >> 4) % 12), 2, 2);
      rect(ctx, "#9cc07f", x * TILE + ((n >> 8) % 13), y * TILE + ((n >> 12) % 13), 1, 2);
      if (n % 23 === 0) rect(ctx, colors.surface, x * TILE + 6, y * TILE + 7, 2, 2);
      if (n % 31 === 0) rect(ctx, "#e5b84b", x * TILE + 9, y * TILE + 4, 2, 2);
    }
  }
  // Borders first, then fills, so touching paths merge
  PATHS.forEach(([x, y, w, h]) => rect(ctx, "#bda678", x * TILE - 1, y * TILE - 1, w * TILE + 2, h * TILE + 2));
  PATHS.forEach(([x, y, w, h]) => rect(ctx, "#e2d2ac", x * TILE, y * TILE, w * TILE, h * TILE));
  PATHS.forEach(([x, y, w, h]) => {
    for (let ty = y; ty < y + h; ty++) {
      for (let tx = x; tx < x + w; tx++) {
        const n = noise(tx, ty);
        rect(ctx, "#cdb98d", tx * TILE + (n % 11) + 1, ty * TILE + ((n >> 5) % 11) + 1, 3, 2);
      }
    }
  });
}

function drawFencePost(ctx, x, y) {
  rect(ctx, "#6b4a32", x + 6, y + 4, 4, 11);
  rect(ctx, "#a87c55", x + 6, y + 3, 4, 2);
  rect(ctx, "#8a603f", x, y + 7, TILE, 2);
  rect(ctx, "#8a603f", x, y + 11, TILE, 2);
}

function drawWindow(ctx, colors, x, y) {
  rect(ctx, colors.ink, x - 1, y - 1, 14, 14);
  rect(ctx, colors.surface, x, y, 12, 12);
  rect(ctx, "#8fbccb", x + 1, y + 1, 10, 10);
  rect(ctx, "#c4e0e8", x + 2, y + 2, 3, 3);
  rect(ctx, colors.surface, x + 5, y + 1, 2, 10);
  rect(ctx, colors.surface, x + 1, y + 5, 10, 2);
}

function drawBuilding(ctx, colors, b) {
  const x = b.x * TILE;
  const y = b.y * TILE;
  const w = b.w * TILE;
  const h = b.h * TILE;
  const roof = b.h > 5 ? 38 : 32;
  const door = doorOf(b);

  rect(ctx, "rgba(30,45,30,0.25)", x + 4, y + 8, w, h - 5);

  // Wall
  rect(ctx, colors.ink, x, y + roof, w, h - roof);
  rect(ctx, b.wall, x + 1, y + roof, w - 2, h - roof - 1);
  rect(ctx, "rgba(0,0,0,0.12)", x + 1, y + roof, w - 2, 4);

  // Roof with rows of shingles
  rect(ctx, colors.ink, x - 3, y, w + 6, roof + 1);
  rect(ctx, b.roof, x - 2, y + 1, w + 4, roof - 1);
  for (let row = 7; row < roof - 2; row += 7) {
    rect(ctx, "rgba(0,0,0,0.18)", x - 2, y + row, w + 4, 1);
    for (let col = (row % 14) / 2; col < w; col += 12) rect(ctx, "rgba(0,0,0,0.18)", x + col, y + row - 6, 1, 6);
  }
  rect(ctx, "rgba(255,255,255,0.22)", x - 2, y + 1, w + 4, 2);

  // Door
  rect(ctx, colors.ink, door.x - 10, y + h - 21, 20, 21);
  rect(ctx, "#7a4f33", door.x - 9, y + h - 20, 18, 20);
  rect(ctx, "#8d5f40", door.x - 7, y + h - 18, 6, 16);
  rect(ctx, "#8d5f40", door.x + 1, y + h - 18, 6, 16);
  rect(ctx, "#e5b84b", door.x + 4, y + h - 10, 2, 2);
  rect(ctx, "#bda678", door.x - 12, y + h - 1, 24, 2);

  // Windows either side of the door
  for (let wx = x + 8; wx + 12 <= door.x - 14; wx += 22) drawWindow(ctx, colors, wx, y + h - 22);
  for (let wx = x + w - 20; wx >= door.x + 14; wx -= 22) drawWindow(ctx, colors, wx, y + h - 22);

  drawDetails(ctx, colors, b, { x, y, w, h, roof, door });
}

// Something recognisable on each roof
function drawDetails(ctx, colors, b, { x, y, w, h, door }) {
  const cx = door.x;
  if (b.id === "about") {
    // chimney
    rect(ctx, colors.ink, x + w - 24, y - 8, 12, 18);
    rect(ctx, "#8c4533", x + w - 23, y - 7, 10, 16);
    rect(ctx, colors.surfaceAlt, x + w - 25, y - 9, 14, 3);
  } else if (b.id === "education") {
    // clock gable, flag and columns
    rect(ctx, colors.ink, cx - 15, y + 5, 30, 28);
    rect(ctx, colors.surface, cx - 14, y + 6, 28, 26);
    rect(ctx, colors.accent, cx - 8, y + 11, 16, 16);
    rect(ctx, colors.surface, cx - 1, y + 13, 2, 7);
    rect(ctx, colors.surface, cx - 1, y + 19, 6, 2);
    rect(ctx, colors.ink, cx, y - 18, 1, 24);
    rect(ctx, "#2f8fb5", cx + 1, y - 18, 12, 3);
    rect(ctx, "#b8403a", cx + 1, y - 15, 12, 3);
    rect(ctx, "#3d8f5a", cx + 1, y - 12, 12, 3);
    for (const px of [x + 4, cx - 18, cx + 13, x + w - 9]) {
      rect(ctx, colors.border, px, y + 40, 5, h - 41);
      rect(ctx, colors.surface, px + 1, y + 40, 2, h - 41);
    }
  } else if (b.id === "skills") {
    // open book
    rect(ctx, colors.ink, cx - 16, y + 9, 32, 17);
    rect(ctx, colors.surface, cx - 15, y + 10, 14, 15);
    rect(ctx, colors.surface, cx + 1, y + 10, 14, 15);
    for (let line = 13; line <= 21; line += 4) {
      rect(ctx, "#8a7f6d", cx - 12, y + line, 8, 1);
      rect(ctx, "#8a7f6d", cx + 4, y + line, 8, 1);
    }
  } else if (b.id === "experience") {
    // gear and smoke pipe
    rect(ctx, "#2f3b44", x + 12, y - 8, 8, 14);
    rect(ctx, "#c9c9c4", x + 13, y - 14, 5, 4);
    rect(ctx, "#e5b84b", cx - 8, y + 9, 16, 16);
    rect(ctx, "#e5b84b", cx - 11, y + 14, 22, 6);
    rect(ctx, "#e5b84b", cx - 3, y + 6, 6, 22);
    rect(ctx, b.roof, cx - 3, y + 14, 6, 6);
  } else if (b.id === "projects") {
    // flask and antenna
    rect(ctx, colors.surface, cx - 3, y + 7, 6, 8);
    rect(ctx, colors.surface, cx - 6, y + 15, 12, 4);
    rect(ctx, colors.surface, cx - 10, y + 19, 20, 8);
    rect(ctx, "#8fd06f", cx - 8, y + 21, 16, 5);
    rect(ctx, colors.ink, x + w - 14, y - 12, 1, 14);
    rect(ctx, "#b8403a", x + w - 15, y - 14, 3, 3);
  } else if (b.id === "languages") {
    // two speech bubbles
    rect(ctx, colors.surface, cx - 20, y + 7, 22, 13);
    rect(ctx, colors.surface, cx - 15, y + 20, 5, 3);
    rect(ctx, colors.accent, cx, y + 14, 22, 13);
    rect(ctx, colors.accent, cx + 12, y + 27, 5, 3);
    for (const dx of [-15, -10, -5]) rect(ctx, colors.ink, cx + dx, y + 13, 2, 2);
    for (const dx of [5, 10, 15]) rect(ctx, colors.surface, cx + dx, y + 20, 2, 2);
  } else if (b.id === "contact") {
    // envelope, and a mailbox by the door
    rect(ctx, colors.ink, cx - 15, y + 8, 30, 19);
    rect(ctx, colors.surface, cx - 14, y + 9, 28, 17);
    for (let i = 0; i < 13; i += 2) {
      rect(ctx, "#a33b32", cx - 14 + i, y + 9 + i * 0.6, 3, 2);
      rect(ctx, "#a33b32", cx + 11 - i, y + 9 + i * 0.6, 3, 2);
    }
    rect(ctx, colors.ink, x + w + 5, y + h - 8, 3, 8);
    rect(ctx, colors.accent, x + w + 1, y + h - 18, 11, 11);
    rect(ctx, colors.surface, x + w + 3, y + h - 14, 7, 1);
  }
}

function drawPark(ctx, colors, park) {
  rect(ctx, "#a3c985", park.x * TILE + 8, park.y * TILE + 8, park.w * TILE - 16, park.h * TILE - 16);
  rect(ctx, "#e2d2ac", 19 * TILE, 21 * TILE, 2 * TILE, 3 * TILE);

  const px = POND.x * TILE;
  const py = POND.y * TILE;
  rect(ctx, "#bda678", px + 2, py, 28, 32);
  rect(ctx, "#bda678", px, py + 2, 32, 28);
  rect(ctx, "#6fa8b8", px + 3, py + 2, 26, 28);
  rect(ctx, "#a9d3dd", px + 8, py + 8, 8, 2);
  rect(ctx, "#a9d3dd", px + 16, py + 20, 8, 2);

  const bx = BENCH.x * TILE;
  const by = BENCH.y * TILE;
  rect(ctx, colors.ink, bx + 3, by + 9, 3, 6);
  rect(ctx, colors.ink, bx + 26, by + 9, 3, 6);
  rect(ctx, "#a87c55", bx + 1, by + 2, 30, 4);
  rect(ctx, "#8a603f", bx + 1, by + 8, 30, 4);

  const petals = ["#d9577a", "#e5b84b", colors.surface, "#8d6bc2"];
  [
    [17, 22],
    [18, 25],
    [21, 22],
    [23, 25],
    [22, 25],
    [17, 25],
    [23, 22],
    [21, 24]
  ].forEach(([fx, fy], i) => {
    for (const [dx, dy] of [
      [3, 4],
      [10, 9]
    ]) {
      rect(ctx, "#4f8a47", fx * TILE + dx + 1, fy * TILE + dy + 2, 1, 4);
      rect(ctx, petals[i % petals.length], fx * TILE + dx, fy * TILE + dy, 3, 3);
    }
  });
}

function drawFountain(ctx, colors) {
  const x = FOUNTAIN.x * TILE;
  const y = FOUNTAIN.y * TILE;
  rect(ctx, colors.ink, x + 1, y + 5, 30, 26);
  rect(ctx, colors.border, x + 2, y + 6, 28, 24);
  rect(ctx, "#6fa8b8", x + 5, y + 9, 22, 18);
  rect(ctx, colors.surface, x + 13, y + 4, 6, 16);
  rect(ctx, "#a9d3dd", x + 9, y + 2, 4, 3);
  rect(ctx, "#a9d3dd", x + 19, y + 2, 4, 3);
  rect(ctx, "#a9d3dd", x + 14, y - 1, 4, 5);
}

/** Draws everything that never changes. Called once; returns a canvas the size of the map */
export function createGround(colors) {
  const canvas = document.createElement("canvas");
  canvas.width = WORLD_W;
  canvas.height = WORLD_H;
  const ctx = canvas.getContext("2d");

  drawGrassAndPaths(ctx, colors);
  drawPark(
    ctx,
    colors,
    BUILDINGS.find((b) => b.park)
  );
  drawFountain(ctx, colors);

  for (let x = 0; x < MAP_W; x++) {
    drawFencePost(ctx, x * TILE, 0);
    drawFencePost(ctx, x * TILE, (MAP_H - 1) * TILE);
  }
  for (let y = 1; y < MAP_H - 1; y++) {
    drawFencePost(ctx, 0, y * TILE);
    drawFencePost(ctx, (MAP_W - 1) * TILE, y * TILE);
  }
  parkFence(BUILDINGS.find((b) => b.park)).forEach(([x, y]) => drawFencePost(ctx, x * TILE, y * TILE));
  return canvas;
}

// A rounded blob built from rectangles, used for tree crowns
function blob(ctx, color, x, y, w, h) {
  const step = Math.max(2, Math.round(w / 10));
  rect(ctx, color, x + step * 2, y, w - step * 4, h);
  rect(ctx, color, x + step, y + step, w - step * 2, h - step * 2);
  rect(ctx, color, x, y + step * 2, w, h - step * 4);
}

/** Things the player can walk behind, drawn in front or behind depending on baseY */
export function createProps(colors) {
  // Buildings are props too, so a player standing behind one is hidden by its chimney, flag or antenna
  const houses = BUILDINGS.filter((b) => !b.park).map((b) => {
    // The canvas is larger than the footprint: roof overhang, chimneys, poles and the mailbox stick out
    const originX = b.x * TILE - 6;
    const originY = b.y * TILE - 22;
    const art = document.createElement("canvas");
    art.width = b.w * TILE + 24;
    art.height = b.h * TILE + 28;
    const artCtx = art.getContext("2d");
    artCtx.translate(-originX, -originY);
    drawBuilding(artCtx, colors, b);
    return {
      baseY: (b.y + b.h) * TILE,
      draw(ctx, camX, camY) {
        ctx.drawImage(art, originX - camX, originY - camY);
      }
    };
  });

  const trees = TREES.map(([tx, ty]) => {
    const x = tx * TILE;
    const y = ty * TILE;
    return {
      baseY: y + TILE,
      draw(ctx, camX, camY) {
        const sx = x - camX;
        const sy = y - camY;
        rect(ctx, "#6b4a32", sx + 6, sy + 7, 4, 9);
        blob(ctx, colors.ink, sx - 3, sy - 11, 22, 22);
        blob(ctx, "#3f7a4f", sx - 2, sy - 10, 20, 20);
        blob(ctx, "#5b9a62", sx, sy - 9, 11, 9);
      }
    };
  });

  // The whole oak is drawn once to its own canvas, so it can fade as a single layer
  const c = OAK.canopy;
  const originX = c.left - 1;
  const originY = c.top - 1;
  const tree = document.createElement("canvas");
  tree.width = c.width + 2;
  tree.height = OAK.baseY - originY;
  const treeCtx = tree.getContext("2d");
  const trunkX = OAK.trunk.x * TILE - originX;
  rect(treeCtx, colors.ink, trunkX + 5, 66 - originY, 22, 30);
  rect(treeCtx, "#6b4a32", trunkX + 6, 66 - originY, 20, 29);
  rect(treeCtx, "#8a603f", trunkX + 9, 70 - originY, 4, 22);
  blob(treeCtx, colors.ink, 0, 0, c.width + 2, c.height + 2);
  blob(treeCtx, "#2f6140", 1, 1, c.width, c.height);
  blob(treeCtx, "#3f7a4f", 7, 5, 46, 34);
  blob(treeCtx, "#5b9a62", 13, 8, 22, 16);
  blob(treeCtx, "#3f7a4f", 39, 29, 28, 24);

  const oak = {
    baseY: OAK.baseY,
    draw(ctx, camX, camY, player) {
      // See-through while the player is behind it
      const behind =
        player.y < OAK.baseY && player.x > c.left - 4 && player.x < c.left + c.width + 4 && player.y > c.top;
      ctx.globalAlpha = behind ? 0.5 : 1;
      ctx.drawImage(tree, originX - camX, originY - camY);
      ctx.globalAlpha = 1;
    }
  };

  return [...houses, ...trees, oak];
}

/** Building signs, drawn at screen resolution so the text stays sharp and readable */
export function drawSigns(ctx, { camX, camY, scale, dpr, colors, titles, player }) {
  // 7 map pixels tall, but never smaller than 12 CSS pixels on small screens
  const size = Math.round(Math.max(7 * scale, 12 * dpr));
  ctx.font = `600 ${size}px ${colors.font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  BUILDINGS.forEach((b) => {
    const door = doorOf(b);
    const signY = b.park ? door.y - 4 : (b.y + b.h) * TILE - 33;
    const x = Math.round((door.x - camX) * scale);
    const y = Math.round((signY - camY) * scale);
    const label = titles[b.id];
    const width = Math.ceil(ctx.measureText(label).width + size);
    const height = Math.ceil(size * 1.6);
    if (x < -width || x > ctx.canvas.width + width || y < -height || y > ctx.canvas.height + height) return;

    // Fade a sign while the player stands behind it (for example in the park gate)
    const halfW = width / scale / 2;
    const halfH = height / scale / 2;
    const covers =
      player.x + 6 > door.x - halfW &&
      player.x - 6 < door.x + halfW &&
      player.y > signY - halfH &&
      player.y - 15 < signY + halfH;
    ctx.globalAlpha = covers ? 0.3 : 1;

    const border = Math.max(1, Math.round(scale));
    ctx.fillStyle = colors.accent;
    ctx.fillRect(x - width / 2 - border, y - height / 2 - border, width + border * 2, height + border * 2);
    ctx.fillStyle = colors.surface;
    ctx.fillRect(x - width / 2, y - height / 2, width, height);
    ctx.fillStyle = colors.ink;
    ctx.fillText(label, x, y + size * 0.05);
    ctx.globalAlpha = 1;
  });
}

/** Reads the site's design tokens from base.css */
export function readColors() {
  const style = getComputedStyle(document.documentElement);
  const token = (name) => style.getPropertyValue(name).trim();
  return {
    ink: token("--color-ink"),
    accent: token("--color-accent"),
    surface: token("--color-surface"),
    surfaceAlt: token("--color-surface-alt"),
    border: token("--color-border-strong"),
    font: token("--font-body")
  };
}
