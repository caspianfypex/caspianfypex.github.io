// ui.js - everything drawn with HTML on top of the canvas: prompt and info panels

/**
 * @param {object} handlers
 * @param {() => void} handlers.onPrompt      the "Enter to open" prompt was clicked or tapped
 * @param {() => void} handlers.onPanelClose
 */
export function createUI({ onPrompt, onPanelClose }) {
  const prompt = document.getElementById("prompt");
  const promptButton = document.getElementById("prompt-button");
  const promptPlace = document.getElementById("prompt-place");
  const panel = document.getElementById("panel");
  const panelBuilding = document.getElementById("panel-building");
  const panelTitle = document.getElementById("panel-title");
  const panelBody = document.getElementById("panel-body");

  let promptFor = null;

  promptButton.addEventListener("click", onPrompt);
  panel.querySelector("[data-close]").addEventListener("click", () => panel.close());
  // Fires for the close button and for Esc
  panel.addEventListener("close", onPanelClose);

  return {
    /** Show the prompt for a section, or hide it with null */
    setPrompt(section) {
      const id = section ? section.id : null;
      if (id === promptFor) return;
      promptFor = id;
      promptPlace.textContent = section ? section.building : "";
      prompt.classList.toggle("is-visible", Boolean(section));
    },

    openPanel(section) {
      panelBuilding.textContent = section.building;
      panelTitle.textContent = section.title;
      panelBody.replaceChildren(...section.render());
      panel.showModal(); // traps focus and closes on Esc
      panel.scrollTop = 0;
    }
  };
}
