// projects.js - behaviour specific to the projects page
// Renders filter buttons, cards and the detail pop-up from the `projects` array
// in assets/data/projects.js. All text is set with textContent, never innerHTML.

(function () {
  "use strict";

  var ALL = "All";

  var grid = document.getElementById("project-grid");
  var filterBar = document.getElementById("project-filters");
  var status = document.getElementById("project-status");
  var dialog = document.getElementById("project-dialog");
  var dialogBody = document.getElementById("project-dialog-body");

  if (!grid || !filterBar || !dialog) return;

  var data = typeof projects !== "undefined" && Array.isArray(projects) ? projects : [];
  var lastTrigger = null;

  // ---------- Small DOM helpers ----------
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    // Highlight missing content so it is easy to find
    if (typeof text === "string" && text.indexOf("TODO") === 0) node.classList.add("is-todo");
    return node;
  }

  function placeholder(label) {
    var box = el("div", "media__placeholder");
    box.setAttribute("role", "img");
    box.setAttribute("aria-label", label ? "Image unavailable: " + label : "No image");
    box.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-9 9"/></svg>';
    box.appendChild(el("span", "", label ? "Image unavailable" : "No image yet"));
    return box;
  }

  // A fixed-ratio frame holding a lazy image, with a placeholder if it fails
  function media(image) {
    var frame = el("div", "media");
    if (!image || !image.src) {
      frame.appendChild(placeholder(""));
      return frame;
    }
    var img = document.createElement("img");
    img.alt = image.alt || "";
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", function () {
      frame.replaceChildren(placeholder(image.alt || "project image"));
    });
    img.src = image.src; // set last, so loading="lazy" and the handler apply
    frame.appendChild(img);
    return frame;
  }

  function tagList(tags) {
    var list = el("ul", "tags");
    list.setAttribute("role", "list");
    (tags || []).forEach(function (tag) {
      list.appendChild(el("li", "tag", tag));
    });
    return list;
  }

  function metaLine(project) {
    var line = el("p", "project-meta");
    if (project.course) line.appendChild(el("span", "", project.course));
    if (project.date) line.appendChild(el("span", "", project.date));
    return line;
  }

  // ---------- Cards ----------
  function createCard(project) {
    var item = el("li", "project-card");
    item.dataset.tags = JSON.stringify(project.tags || []);

    var body = el("div", "project-card__body");

    var heading = el("h2", "project-card__title");
    var button = el("button", "project-card__button", project.title);
    button.type = "button";
    button.setAttribute("aria-haspopup", "dialog");
    button.addEventListener("click", function () { openProject(project, button); });
    heading.appendChild(button);

    body.append(
      metaLine(project),
      heading,
      el("p", "project-card__summary", project.summary),
      tagList(project.tags)
    );

    item.append(media(project.images && project.images[0]), body);
    return item;
  }

  // ---------- Filters ----------
  function uniqueTags() {
    var seen = [];
    data.forEach(function (project) {
      (project.tags || []).forEach(function (tag) {
        if (seen.indexOf(tag) === -1) seen.push(tag);
      });
    });
    return seen;
  }

  function applyFilter(tag) {
    var shown = 0;
    Array.prototype.forEach.call(grid.children, function (card) {
      var match = tag === ALL || JSON.parse(card.dataset.tags).indexOf(tag) !== -1;
      card.hidden = !match;
      if (match) shown += 1;
    });
    Array.prototype.forEach.call(filterBar.children, function (button) {
      button.setAttribute("aria-pressed", String(button.dataset.tag === tag));
    });
    // Announced to screen readers
    status.textContent = "Showing " + shown + (shown === 1 ? " project" : " projects");
  }

  function renderFilters() {
    [ALL].concat(uniqueTags()).forEach(function (tag) {
      var button = el("button", "filter", tag);
      button.type = "button";
      button.dataset.tag = tag;
      button.setAttribute("aria-pressed", String(tag === ALL));
      button.addEventListener("click", function () { applyFilter(tag); });
      filterBar.appendChild(button);
    });
  }

  // ---------- Detail pop-up ----------
  function section(title, content) {
    var wrap = el("section", "detail__section");
    wrap.append(el("h3", "", title), content);
    return wrap;
  }

  function openProject(project, trigger) {
    lastTrigger = trigger;

    var title = el("h2", "detail__title", project.title);
    title.id = "project-dialog-title";

    dialogBody.replaceChildren(
      metaLine(project),
      title,
      tagList(project.tags),
      el("p", "detail__description", project.description)
    );

    if (project.whatILearned) {
      dialogBody.appendChild(section("What I learned", el("p", "", project.whatILearned)));
    }

    if (project.images && project.images.length) {
      var gallery = el("ul", "gallery");
      gallery.setAttribute("role", "list");
      project.images.forEach(function (image) {
        var item = el("li");
        item.appendChild(media(image));
        gallery.appendChild(item);
      });
      dialogBody.appendChild(section("Gallery", gallery));
    }

    if (project.links && project.links.length) {
      var links = el("div", "detail__links");
      project.links.forEach(function (link) {
        var anchor = el("a", "btn btn--primary", link.label);
        anchor.href = link.url;
        anchor.target = "_blank";
        anchor.rel = "noopener";
        anchor.appendChild(el("span", "visually-hidden", "(opens in a new tab)"));
        links.appendChild(anchor);
      });
      dialogBody.appendChild(section("Links", links));
    }

    // showModal() traps focus, makes the page behind inert and closes on Esc
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  dialog.querySelector("[data-close]").addEventListener("click", function () {
    dialog.close();
  });

  // Return focus to the card that opened the pop-up
  dialog.addEventListener("close", function () {
    if (lastTrigger) lastTrigger.focus();
  });

  // ---------- Start ----------
  if (!data.length) {
    status.classList.remove("visually-hidden");
    status.textContent = "No projects to show yet.";
    return;
  }

  data.forEach(function (project) { grid.appendChild(createCard(project)); });
  renderFilters();
})();
