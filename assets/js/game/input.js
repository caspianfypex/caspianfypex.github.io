// input.js - keyboard and touch input, both feeding the same movement state

const MOVE_KEYS = {
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right"
};

const ACTION_KEYS = ["Enter", "NumpadEnter", "Space"];

/**
 * @param {object} options
 * @param {HTMLElement} options.root      the game element
 * @param {() => boolean} options.isActive  false while a start screen or panel is open
 * @param {() => void} options.onInteract
 */
export function createInput({ root, isActive, onInteract }) {
  const held = new Map(); // source key -> direction, in the order pressed

  // Only react when focus is in the game or nowhere in particular,
  // so the navbar and the rest of the page keep their normal keys
  function isForGame(target) {
    return target === document.body || target === document.getElementById("main-content") || root.contains(target);
  }

  window.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (!isActive() || !isForGame(event.target)) return;

    const direction = MOVE_KEYS[event.code];
    if (direction) {
      event.preventDefault(); // stop the page from scrolling
      held.set(event.code, direction);
      return;
    }

    if (ACTION_KEYS.includes(event.code)) {
      // Let focused buttons and links handle Enter/Space themselves
      if (event.target.closest("a, button")) return;
      event.preventDefault();
      if (!event.repeat) onInteract();
    }
  });

  window.addEventListener("keyup", (event) => held.delete(event.code));
  window.addEventListener("blur", () => held.clear());

  // On-screen D-pad. The finger can slide from one arrow to another.
  function bindDpad(pad) {
    const source = (event) => `pointer-${event.pointerId}`;

    function steer(event) {
      const button = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-direction]");
      held.delete(source(event));
      if (button && pad.contains(button) && isActive()) held.set(source(event), button.dataset.direction);
    }

    pad.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      pad.setPointerCapture(event.pointerId);
      steer(event);
    });
    pad.addEventListener("pointermove", (event) => {
      if (pad.hasPointerCapture(event.pointerId)) steer(event);
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      pad.addEventListener(type, (event) => held.delete(source(event)));
    }
    pad.addEventListener("contextmenu", (event) => event.preventDefault()); // long press

    // Screen readers and keyboards "click" a button without a pointer: take a short step
    pad.addEventListener("click", (event) => {
      const button = event.target.closest("[data-direction]");
      if (!button || event.detail > 0 || !isActive()) return;
      held.set("step", button.dataset.direction);
      setTimeout(() => held.delete("step"), 250);
    });
  }

  return {
    bindDpad,
    /** Current movement as a unit vector, plus the direction pressed last */
    movement() {
      const pressed = [...held.values()];
      let x = (pressed.includes("right") ? 1 : 0) - (pressed.includes("left") ? 1 : 0);
      let y = (pressed.includes("down") ? 1 : 0) - (pressed.includes("up") ? 1 : 0);
      if (x && y) {
        x *= Math.SQRT1_2;
        y *= Math.SQRT1_2;
      }
      return { x, y, facing: pressed[pressed.length - 1] || null };
    },
    clear() {
      held.clear();
    }
  };
}
