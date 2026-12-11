// projects.js - behaviour specific to the projects page
// Renders filter buttons, cards and the detail pop-up from the `projects` array
// in assets/data/projects.js. All text is set with textContent, never innerHTML.

(() => {
  "use strict";

  const { el } = window.dom;

  const ALL = "All";

  const grid = document.getElementById("project-grid");
  const filterBar = document.getElementById("project-filters");
  const status = document.getElementById("project-status");
  const dialog = document.getElementById("project-dialog");
  const dialogBody = document.getElementById("project-dialog-body");

  if (!grid || !filterBar || !dialog) return;

  const data = typeof projects !== "undefined" && Array.isArray(projects) ? projects : [];
  let lastTrigger = null;

  // ---------- Small DOM helpers ----------

  function placeholder(label) {
    const box = el("div", "media__placeholder");
    box.setAttribute("role", "img");
    box.setAttribute("aria-label", label ? "Image unavailable: " + label : "No image");
    box.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-9 9"/></svg>';
    box.appendChild(el("span", "", label ? "Image unavailable" : "No image yet"));
    return box;
  }

  // A fixed-ratio frame holding a lazy image, with a placeholder if it fails
  // `sizes` is only used for cards: it lets the browser pick the 600px copy on small screens
  function media(image, sizes) {
    const frame = el("div", "media");
    if (!image || !image.src) {
      frame.appendChild(placeholder(""));
      return frame;
    }
    const img = document.createElement("img");
    img.alt = image.alt || "";
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", () => {
      // If the small copy is missing, try the full-size file before giving up
      if (img.srcset) {
        img.removeAttribute("srcset");
        img.src = image.src;
        return;
      }
      frame.replaceChildren(placeholder(image.alt || "project image"));
    });
    if (sizes && image.small) {
      img.srcset = `${image.small} 600w, ${image.src} 1200w`;
      img.sizes = sizes;
    }
    img.src = image.src; // set last, so loading="lazy" and the handler apply
    frame.appendChild(img);
    return frame;
  }

  function tagList(tags) {
    const list = el("ul", "tags");
    list.setAttribute("role", "list");
    (tags || []).forEach((tag) => {
      list.appendChild(el("li", "tag", tag));
    });
    return list;
  }

  function metaLine(project) {
    const line = el("p", "project-meta");
    if (project.course) line.appendChild(el("span", "", project.course));
    if (project.date) line.appendChild(el("span", "", project.date));
    return line;
  }

  // ---------- Cards ----------
  function createCard(project) {
    const item = el("li", "project-card");
    item.dataset.tags = JSON.stringify(project.tags || []);

    const body = el("div", "project-card__body");

    const heading = el("h2", "project-card__title");
    const button = el("button", "project-card__button", project.title);
    button.type = "button";
    button.setAttribute("aria-haspopup", "dialog");
    button.addEventListener("click", () => openProject(project, button));
    heading.appendChild(button);

    body.append(metaLine(project), heading, el("p", "project-card__summary", project.summary), tagList(project.tags));

    item.append(
      media(project.images && project.images[0], "(min-width: 64rem) 22rem, (min-width: 40rem) 45vw, 100vw"),
      body
    );
    return item;
  }

  // ---------- Filters ----------
  function uniqueTags() {
    const seen = [];
    data.forEach((project) => {
      (project.tags || []).forEach((tag) => {
        if (seen.indexOf(tag) === -1) seen.push(tag);
      });
    });
    return seen;
  }

  function applyFilter(tag) {
    let shown = 0;
    [...grid.children].forEach((card) => {
      const match = tag === ALL || JSON.parse(card.dataset.tags).includes(tag);
      card.hidden = !match;
      if (match) shown += 1;
    });
    [...filterBar.children].forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.tag === tag));
    });
    // Announced to screen readers
    status.textContent = "Showing " + shown + (shown === 1 ? " project" : " projects");
  }

  function renderFilters() {
    [ALL].concat(uniqueTags()).forEach((tag) => {
      const button = el("button", "filter", tag);
      button.type = "button";
      button.dataset.tag = tag;
      button.setAttribute("aria-pressed", String(tag === ALL));
      button.addEventListener("click", () => applyFilter(tag));
      filterBar.appendChild(button);
    });
  }

  // ---------- Detail pop-up ----------
  function section(title, content) {
    const wrap = el("section", "detail__section");
    wrap.append(el("h3", "", title), content);
    return wrap;
  }

  function openProject(project, trigger) {
    lastTrigger = trigger;

    const title = el("h2", "detail__title", project.title);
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
      const gallery = el("ul", "gallery");
      gallery.setAttribute("role", "list");
      project.images.forEach((image) => {
        const item = el("li");
        item.appendChild(media(image));
        gallery.appendChild(item);
      });
      dialogBody.appendChild(section("Gallery", gallery));
    }

    if (project.links && project.links.length) {
      const links = el("div", "detail__links");
      project.links.forEach((link) => {
        const anchor = el("a", "btn btn--primary", link.label);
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

  dialog.querySelector("[data-close]").addEventListener("click", () => {
    dialog.close();
  });

  // Return focus to the card that opened the pop-up
  dialog.addEventListener("close", () => {
    if (lastTrigger) lastTrigger.focus();
  });

  // ---------- Start ----------
  if (!data.length) {
    status.classList.remove("visually-hidden");
    status.textContent = "No projects to show yet.";
    document.getElementById("main-content").classList.remove("is-loading");
    return;
  }

  data.forEach((project) => grid.appendChild(createCard(project)));
  renderFilters();

  // Everything is in place: show the page (see .is-loading in layout.css)
  document.getElementById("main-content").classList.remove("is-loading");
})();
