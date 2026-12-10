// about.js - behaviour specific to the about page
// Builds the page from window.PROFILE. To change the content, edit
// assets/data/profile.js (not this file or about.html).

(function () {
  "use strict";

  var profile = window.PROFILE;
  if (!profile) return;

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function timelineItem(entry) {
    var li = el("li", "timeline__item");
    if (/present/i.test(entry.year)) li.classList.add("is-current");
    li.append(
      el("p", "timeline__year", entry.year),
      el("h3", "timeline__title", entry.title),
      el("p", "timeline__detail", entry.detail)
    );
    return li;
  }

  function tagList(items) {
    var list = el("ul", "tags");
    list.setAttribute("role", "list");
    items.forEach(function (item) { list.appendChild(el("li", "tag", item)); });
    return list;
  }

  function skillsGroup(title, content) {
    var group = el("div", "skills__group");
    group.append(el("h3", "", title), content);
    return group;
  }

  function renderIntro() {
    var intro = document.querySelector("[data-profile='intro']");
    if (intro) intro.textContent = profile.intro;
  }

  function renderTimelines() {
    document.querySelectorAll("[data-timeline]").forEach(function (list) {
      var entries = profile[list.getAttribute("data-timeline")] || [];
      entries.forEach(function (entry) { list.appendChild(timelineItem(entry)); });
    });
  }

  function renderSkills() {
    var root = document.querySelector("[data-profile='skills']");
    if (!root) return;

    var technical = el("dl", "skills__list");
    profile.skills.technical.forEach(function (entry) {
      var row = el("div");
      var value = el("dd");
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
    var list = document.querySelector("[data-profile='fun-facts']");
    if (!list) return;
    profile.funFacts.forEach(function (fact) {
      var card = el("li", "card");
      card.append(el("h3", "card__title", fact.title), el("p", "", fact.text));
      list.appendChild(card);
    });
  }

  renderIntro();
  renderTimelines();
  renderSkills();
  renderFunFacts();
})();
