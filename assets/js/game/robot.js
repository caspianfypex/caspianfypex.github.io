// robot.js - the Easter egg: a tiny golden robot hiding behind the big oak

export const HIDE_SPOT = { x: 192, y: 76 };  // behind the oak
export const OUT_SPOT = { x: 226, y: 104 };  // where it pops out to
const FIND_RADIUS = 26;
const LEAVE_RADIUS = 72;
const POP_SECONDS = 0.45;

export const JOKES = [
  "Why do programmers prefer dark mode? Because light attracts bugs.",
  "I would tell you a UDP joke, but you might not get it.",
  "There are 10 kinds of people: those who understand binary and those who don't.",
  "A SQL query walks up to two tables and asks: may I join you?",
  "Why did the robot go on holiday? It needed to recharge.",
  "Why was the pure function so calm? It had no side effects.",
  "Why did the developer go broke? They used up all their cache.",
  "What is a robot's favourite music? Heavy metal.",
  "Debugging is a detective story where you are also the culprit.",
  "Why do Python programmers wear glasses? Because they can't C.",
  "How many programmers does it take to change a light bulb? None, that's a hardware problem.",
  "A neural network walks into a café. It orders whatever everyone else is having.",
  "I have a great joke, but it only works on my machine.",
  "What did the router say to the doctor? It hurts when IP.",
  "Why did the OR gate love parties? One friend showing up was enough.",
  "My code didn't work and I didn't know why. Now it works, and I still don't."
];

// A shuffled bag: every joke is told once before any joke comes back
export function nextJoke(state) {
  if (!state.jokes.length) {
    const bag = JOKES.map((_, index) => index);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    // Don't start the new round with the joke that was just told
    if (bag[bag.length - 1] === state.lastJoke) bag.unshift(bag.pop());
    state.jokes = bag;
  }
  state.lastJoke = state.jokes.pop();
  return JOKES[state.lastJoke] ?? JOKES[0];
}

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function createRobot({ reducedMotion, onFound, onLeave }) {
  let mode = "hidden"; // "hidden" | "popping" | "waving"
  let time = 0;
  const position = { ...HIDE_SPOT };

  function drawBody(ctx, x, y, armUp) {
    const rect = (color, rx, ry, w, h) => {
      ctx.fillStyle = color;
      ctx.fillRect(x + rx, y + ry, w, h);
    };
    rect("#2a2d2b", -1, -18, 2, 3);                       // antenna
    rect("#e0574a", -1, -19, 2, 2);
    rect("#2a2d2b", -6, -15, 12, 9);                      // head
    rect("#f2c14e", -5, -14, 10, 7);
    rect("#ffe29a", -5, -14, 10, 2);
    rect("#2a2d2b", -3, -11, 2, 2);                       // eyes
    rect("#2a2d2b", 1, -11, 2, 2);
    rect("#2a2d2b", -5, -6, 10, 6);                       // body
    rect("#d9a441", -4, -6, 8, 5);
    rect("#ffe29a", -1, -4, 2, 2);
    rect("#2a2d2b", -4, 0, 3, 2);                         // feet
    rect("#2a2d2b", 1, 0, 3, 2);
    rect("#d9a441", -7, -5, 2, 4);                        // left arm
    if (armUp === 0) rect("#d9a441", 5, -5, 2, 4);        // right arm down
    else {
      rect("#d9a441", 5, -8, 2, 4);
      rect("#d9a441", armUp === 1 ? 6 : 8, -12, 2, 5);    // waving hand
    }
  }

  return {
    get mode() { return mode; },
    get baseY() { return position.y; },

    reset() {
      mode = "hidden";
      Object.assign(position, HIDE_SPOT);
    },

    update(dt, player) {
      time += dt;
      if (mode === "hidden") {
        if (distance(player, HIDE_SPOT) < FIND_RADIUS) {
          mode = "popping";
          time = 0;
          onFound();
        }
        return;
      }
      if (mode === "popping") {
        const t = reducedMotion.matches ? 1 : Math.min(1, time / POP_SECONDS);
        position.x = HIDE_SPOT.x + (OUT_SPOT.x - HIDE_SPOT.x) * t;
        position.y = HIDE_SPOT.y + (OUT_SPOT.y - HIDE_SPOT.y) * t;
        if (t >= 1) {
          mode = "waving";
          time = 0;
        }
      }
      if (distance(player, HIDE_SPOT) > LEAVE_RADIUS && distance(player, OUT_SPOT) > LEAVE_RADIUS) {
        this.reset();
        onLeave();
      }
    },

    draw(ctx, camX, camY) {
      const calm = reducedMotion.matches;
      let x = Math.round(position.x) - camX;
      let y = Math.round(position.y) - camY;
      let arm = 0;
      if (mode === "popping" && !calm) y -= Math.round(Math.sin(Math.PI * Math.min(1, time / POP_SECONDS)) * 12);
      if (mode === "waving") {
        arm = calm ? 1 : 1 + (Math.floor(time * 5) % 2);
        if (!calm) y -= Math.floor(time * 5) % 2;
      }
      drawBody(ctx, x, y, arm);
    },

    /** A golden glint beside the oak, drawn over it, as a hint that something is there */
    drawHint(ctx, camX, camY) {
      if (mode !== "hidden") return;
      if (!reducedMotion.matches && time % 3 > 1.2) return;
      ctx.fillStyle = "#f2c14e";
      ctx.fillRect(153 - camX, 62 - camY, 3, 3);
      ctx.fillStyle = "#ffe29a";
      ctx.fillRect(154 - camX, 59 - camY, 1, 9);
      ctx.fillRect(150 - camX, 63 - camY, 9, 1);
    }
  };
}
