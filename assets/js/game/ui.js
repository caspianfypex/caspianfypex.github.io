// ui.js - everything drawn with HTML on top of the canvas:
// prompt, info panels, HUD, achievement toasts, the robot's speech bubble, the end screen
// and the plain resume
// (the start screen is plain HTML in play.html)

import { SECTIONS } from "./sections.js";

const TOAST_MS = 4500;
const byId = (id) => document.getElementById(id);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * @param {object} handlers  onPrompt, onPanelClose, onEndClose, onSummary, onSound, onReset, onPointerUsed
 */
export function createUI(handlers) {
  const prompt = byId("prompt");
  const panel = byId("panel");
  const panelBody = byId("panel-body");
  const end = byId("end-screen");
  const bubble = byId("bubble");
  const toasts = byId("toasts");
  const resetButton = byId("reset-button");
  const soundButton = byId("sound-button");
  const summaryButton = byId("summary-button");
  const xp = byId("xp");

  let promptFor = null;
  let resetTimer = 0;

  byId("prompt-button").addEventListener("click", handlers.onPrompt);

  panel.querySelector("[data-close]").addEventListener("click", () => panel.close());
  // "close" fires for the close buttons and for Esc
  panel.addEventListener("close", handlers.onPanelClose);

  end.querySelectorAll("[data-close]").forEach((button) => button.addEventListener("click", () => end.close()));
  end.addEventListener("close", handlers.onEndClose);

  // After a mouse or touch click, give focus back to the game so Enter opens buildings
  // again. Keyboard users (event.detail is 0) stay on the button they pressed.
  const backToGame = (event) => {
    if (event.detail > 0) handlers.onPointerUsed();
  };

  summaryButton.addEventListener("click", handlers.onSummary);
  soundButton.addEventListener("click", (event) => {
    soundButton.textContent = handlers.onSound() ? "Sound: on" : "Sound: off";
    backToGame(event);
  });

  // Reset needs a second click, so progress is not lost by accident
  function disarmReset() {
    clearTimeout(resetTimer);
    resetTimer = 0;
    resetButton.textContent = "Reset progress";
  }
  resetButton.addEventListener("click", (event) => {
    backToGame(event);
    if (!resetTimer) {
      resetButton.textContent = "Click again to reset";
      resetTimer = setTimeout(disarmReset, 4000);
      return;
    }
    disarmReset();
    handlers.onReset();
  });

  function toast(title, text) {
    const node = el("p", "toast");
    node.append(el("strong", "", title), `: ${text}`);
    toasts.appendChild(node);
    setTimeout(() => node.remove(), TOAST_MS);
  }

  return {
    /** Show the prompt for a section, or hide it with null */
    setPrompt(section) {
      const id = section ? section.id : null;
      if (id === promptFor) return;
      promptFor = id;
      byId("prompt-place").textContent = section ? section.building : "";
      prompt.classList.toggle("is-visible", Boolean(section));
      byId("action-button").classList.toggle("is-ready", Boolean(section));
    },

    openPanel(section) {
      byId("panel-building").textContent = section.building;
      byId("panel-title").textContent = section.title;
      panelBody.replaceChildren(...section.render());
      panel.showModal(); // traps focus and closes on Esc
      panel.scrollTop = 0;
    },

    updateHUD({ count, total, points, maxPoints }) {
      byId("hud-count").textContent = `Sections discovered: ${count}/${total}`;
      byId("xp-text").textContent = `${points} XP`;
      byId("xp-fill").style.width = `${(points / maxPoints) * 100}%`;
      xp.setAttribute("aria-valuemax", maxPoints);
      xp.setAttribute("aria-valuenow", points);
      summaryButton.hidden = count < total;
    },

    /** Swap between the game and the same sections as ordinary HTML */
    setPlainResume(show) {
      const resume = byId("plain-resume");
      if (show && !resume.childElementCount) {
        resume.append(
          ...SECTIONS.map((section) => {
            const block = el("section", "plain__section");
            const title = el("h2", "", section.title);
            title.id = `plain-${section.id}`;
            block.setAttribute("aria-labelledby", title.id);
            block.append(el("p", "panel__kicker", section.building), title, ...section.render());
            return block;
          })
        );
      }
      resume.hidden = !show;
      byId("game").hidden = show;
      byId("skip-button").textContent = show ? "Back to the game" : "Skip game: view plain resume";
      if (show) {
        toasts.replaceChildren();
        resume.focus({ preventScroll: true });
      }
    },

    toast,
    clearToasts() {
      toasts.replaceChildren();
    },

    showJoke(text) {
      byId("bubble-text").textContent = text;
      bubble.classList.add("is-visible");
    },
    hideJoke() {
      bubble.classList.remove("is-visible");
    },

    openEnd({ name, tagline, links, points, achievements }) {
      byId("end-name").textContent = name;
      byId("end-tagline").textContent = tagline;
      byId("end-stats").textContent = `${SECTIONS.length}/${SECTIONS.length} sections discovered · ${points} XP`;
      byId("end-sections").replaceChildren(...SECTIONS.map((s) => el("li", "tag", `${s.title} ✓`)));
      byId("end-achievements").replaceChildren(
        ...achievements.map((a) => {
          const item = el("li");
          item.append(el("strong", "", a.title), `: ${a.text}`);
          return item;
        })
      );
      byId("end-github").href = links.github;
      end.showModal();
      end.scrollTop = 0;
    }
  };
}
