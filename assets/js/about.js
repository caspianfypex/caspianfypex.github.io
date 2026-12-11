// about.js - behaviour specific to the about page
// Builds the page from window.PROFILE. To change the content, edit
// assets/data/profile.js (not this file or about.html).

(() => {
  "use strict";

  const profile = window.PROFILE;
  if (!profile) return;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function timelineItem(entry) {
    const li = el("li", "timeline__item");
    if (/present/i.test(entry.year)) li.classList.add("is-current");
    li.append(
      el("p", "timeline__year", entry.year),
      el("h3", "timeline__title", entry.title),
      el("p", "timeline__detail", entry.detail)
    );
    return li;
  }

  function tagList(items) {
    const list = el("ul", "tags");
    list.setAttribute("role", "list");
    items.forEach((item) => list.appendChild(el("li", "tag", item)));
    return list;
  }

  function skillsGroup(title, content) {
    const group = el("div", "skills__group");
    group.append(el("h3", "", title), content);
    return group;
  }

  function renderIntro() {
    const intro = document.querySelector("[data-profile='intro']");
    if (intro) intro.textContent = profile.intro;
  }

  function renderTimelines() {
    document.querySelectorAll("[data-timeline]").forEach((list) => {
      const entries = profile[list.getAttribute("data-timeline")] || [];
      entries.forEach((entry) => list.appendChild(timelineItem(entry)));
    });
  }

  function renderSkills() {
    const root = document.querySelector("[data-profile='skills']");
    if (!root) return;

    const technical = el("dl", "skills__list");
    profile.skills.technical.forEach((entry) => {
      const row = el("div");
      const value = el("dd");
      value.appendChild(tagList(entry.items));
      row.append(el("dt", "", entry.group), value);
      technical.appendChild(row);
    });

    root.append(
      skillsGroup("Technical", technical),
      skillsGroup("Other", tagList(profile.skills.other)),
      skillsGroup("Languages", tagList(profile.languages))
    );
  }

  function renderFunFacts() {
    const list = document.querySelector("[data-profile='fun-facts']");
    if (!list) return;
    profile.funFacts.forEach((fact) => {
      const card = el("li", "card");
      card.append(el("h3", "card__title", fact.title), el("p", "", fact.text));
      list.appendChild(card);
    });
  }

  renderIntro();
  renderTimelines();
  renderSkills();
  renderFunFacts();
})();
