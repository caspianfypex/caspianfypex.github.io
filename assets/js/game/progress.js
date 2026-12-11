// progress.js - discovered sections and achievements, saved in localStorage

import { SECTIONS } from "./sections.js";

const KEY = "sinans-town:v1";
export const XP_PER_SECTION = 100;
export const TOTAL = SECTIONS.length;

const ACHIEVEMENTS = [
  {
    id: "first-steps",
    title: "First steps",
    text: "opened your first building",
    earned: (s) => s.discovered.length >= 1
  },
  { id: "scholar", title: "Scholar", text: "visited Education", earned: (s) => s.discovered.includes("education") },
  { id: "bookworm", title: "Bookworm", text: "visited Skills", earned: (s) => s.discovered.includes("skills") },
  {
    id: "apprentice",
    title: "Apprentice",
    text: "visited Experience",
    earned: (s) => s.discovered.includes("experience")
  },
  {
    id: "lab-partner",
    title: "Lab partner",
    text: "visited Projects",
    earned: (s) => s.discovered.includes("projects")
  },
  { id: "halfway", title: "Halfway there", text: "4 sections found", earned: (s) => s.discovered.length >= 4 },
  { id: "explorer", title: "Explorer", text: "all sections found", earned: (s) => s.discovered.length >= TOTAL },
  { id: "golden-friend", title: "Golden friend", text: "found the hidden robot", earned: (s) => s.robotFound }
];

const empty = () => ({ discovered: [], achievements: [], robotFound: false, endShown: false, jokes: [], lastJoke: -1 });

function load() {
  try {
    const saved = { ...empty(), ...JSON.parse(localStorage.getItem(KEY)) };
    const ids = SECTIONS.map((section) => section.id);
    saved.discovered = [...new Set(saved.discovered)].filter((id) => ids.includes(id));
    saved.achievements = [...new Set(saved.achievements)];
    saved.jokes = Array.isArray(saved.jokes) ? saved.jokes : [];
    return saved;
  } catch {
    return empty(); // storage blocked or the saved value is damaged
  }
}

export function createProgress() {
  let state = load();

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Private mode or full storage: the game still works, it just forgets
    }
  }

  // Unlocks anything newly earned and returns it
  function unlock() {
    const fresh = ACHIEVEMENTS.filter((a) => !state.achievements.includes(a.id) && a.earned(state));
    fresh.forEach((a) => state.achievements.push(a.id));
    save();
    return fresh;
  }

  return {
    get state() {
      return state;
    },
    get count() {
      return state.discovered.length;
    },
    get xp() {
      return state.discovered.length * XP_PER_SECTION;
    },
    get complete() {
      return state.discovered.length >= TOTAL;
    },
    has: (id) => state.discovered.includes(id),
    unlocked: () => ACHIEVEMENTS.filter((a) => state.achievements.includes(a.id)),
    discover(id) {
      if (!state.discovered.includes(id)) state.discovered.push(id);
      return unlock();
    },
    findRobot() {
      state.robotFound = true;
      return unlock();
    },
    markEndShown() {
      state.endShown = true;
      save();
    },
    save,
    reset() {
      state = empty();
      save();
    }
  };
}
