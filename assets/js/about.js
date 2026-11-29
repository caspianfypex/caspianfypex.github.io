// about.js - behaviour specific to the about page
// The timelines are built from the array below. To edit them, change an entry
// or add a new one: { type, year, title, detail }.
//   type:   "education" or "activities" (decides which timeline the entry goes into)
//   year:   free text shown above the title. Entries with "Present" get a filled dot.
//   title:  short heading
//   detail: one line of detail
// Entries are shown in the order they appear here.

(function () {
  "use strict";

  var timeline = [
    // ---- Education (newest at the top, oldest at the bottom) ----
    {
      type: "education",
      year: "Fall 2026–Present",
      title: "Computer Science at ADA University",
      detail: "BSCS. Interested in AI, Machine Learning, and Backend Engineering."
    },
    {
      type: "education",
      year: "Jan 2026",
      title: "Advanced Learning Algorithms",
      detail: "DeepLearning.AI course."
    },
    {
      type: "education",
      year: "Dec 2025",
      title: "Supervised Machine Learning",
      detail: "DeepLearning.AI course."
    },

    // ---- Activities (newest at the top, oldest at the bottom) ----
    {
      type: "activities",
      year: "2026–Present",
      title: "Part-time Backend Developer at CROCUSOFT",
      detail: "Working with Python, FastAPI, PostgreSQL, Redis, and Docker."
    },
    {
      type: "activities",
      year: "2026",
      title: "University engineering projects",
      detail: "LEGO EV3 robotics, logic gates, and programming."
    },
    {
      type: "activities",
      year: "2026",
      title: "AI-powered legal document analysis",
      detail: "Worked on it using RAG, vector databases, and LLMs."
    },
    {
      type: "activities",
      year: "2026",
      title: "Car Price Prediction",
      detail: "A machine-learning-based car price prediction project using real-world automotive data."
    },
    {
      type: "activities",
      year: "2025–Present",
      title: "Gym training",
      detail: "Regular gym training and personal fitness development."
    }
  ];

  function createItem(entry) {
    var li = document.createElement("li");
    li.className = "timeline__item";
    if (/present/i.test(entry.year)) li.classList.add("is-current");

    var year = document.createElement("p");
    year.className = "timeline__year";
    year.textContent = entry.year;

    var title = document.createElement("h3");
    title.className = "timeline__title";
    title.textContent = entry.title;

    var detail = document.createElement("p");
    detail.className = "timeline__detail";
    detail.textContent = entry.detail;

    li.append(year, title, detail);
    return li;
  }

  function renderTimelines() {
    var lists = document.querySelectorAll("[data-timeline]");
    lists.forEach(function (list) {
      var type = list.getAttribute("data-timeline");
      timeline
        .filter(function (entry) { return entry.type === type; })
        .forEach(function (entry) { list.appendChild(createItem(entry)); });
    });
  }

  renderTimelines();
})();
