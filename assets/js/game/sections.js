// sections.js - maps each building to a section of profile.js
// All resume text comes from assets/data/profile.js and assets/data/projects.js.
// The same render functions fill the game's panels and the plain resume.

import "../../data/profile.js"; // sets window.PROFILE
import "../../data/projects.js"; // sets window.projects
import "../dom.js"; // sets window.dom

const { el } = window.dom;

const profile = () => window.PROFILE;

// ---------- Small DOM helpers (text is always set with textContent) ----------

function list(tag, className, items, renderItem) {
  const node = el(tag, className);
  node.setAttribute("role", "list");
  items.forEach((item) => node.appendChild(renderItem(item)));
  return node;
}

const tags = (items) => list("ul", "tags", items, (item) => el("li", "tag", item));

function link(label, url, className) {
  const anchor = el("a", className, label);
  anchor.href = url;
  if (/^https?:/.test(url)) {
    anchor.target = "_blank";
    anchor.rel = "noopener";
    anchor.appendChild(el("span", "visually-hidden", " (opens in a new tab)"));
  }
  return anchor;
}

function timeline(entries) {
  return list("ol", "entries", entries, (entry) => {
    const item = el("li", "entries__item");
    item.append(
      el("p", "entries__year", entry.year),
      el("h3", "entries__title", entry.title),
      el("p", "entries__detail", entry.detail)
    );
    return item;
  });
}

// ---------- One renderer per section ----------
function renderAbout() {
  const status = el("dl", "facts-row");
  profile().status.forEach(({ label, value }) => {
    const group = el("div");
    group.append(el("dt", "", label), el("dd", "", value));
    status.appendChild(group);
  });
  const { src, alt, size } = profile().photo;
  const photo = el("img", "portrait");
  Object.assign(photo, { alt, width: size, height: size, loading: "lazy", src });
  return [photo, el("p", "lead", profile().tagline), el("p", "", profile().intro), status];
}

function renderEducation() {
  return [timeline(profile().education)];
}

function renderExperience() {
  return [
    el("p", "", profile().practicalExperience),
    timeline(profile().activities.filter((entry) => entry.kind === "work"))
  ];
}

function renderProjects() {
  const items = list("ul", "projects-list", window.projects, (project) => {
    const item = el("li", "card");
    const cover = project.images?.[0];
    if (cover) {
      const image = el("img", "projects-list__cover");
      image.alt = cover.alt;
      image.loading = "lazy";
      image.addEventListener("error", () => image.remove());
      if (cover.small) {
        image.srcset = `${cover.small} 600w, ${cover.src} 1200w`;
        image.sizes = "(min-width: 40rem) 36rem, 100vw";
      }
      image.src = cover.src;
      item.appendChild(image);
    }
    item.append(
      el("p", "entries__year", `${project.course} · ${project.date}`),
      el("h3", "card__title", project.title),
      el("p", "", project.description),
      el("h4", "", "What I learned"),
      el("p", "", project.whatILearned)
    );
    const links = el("p", "link-row");
    project.links.forEach((entry) => links.appendChild(link(entry.label, entry.url)));
    item.appendChild(links);
    return item;
  });
  const more = el("p", "link-row");
  more.appendChild(link("Open the projects page", "projects.html"));
  return [items, more];
}

function renderSkills() {
  const groups = [...profile().skills.technical, { group: "Other", items: profile().skills.other }];
  return groups.map(({ group, items }) => {
    const wrap = el("div", "skill-group");
    wrap.append(el("h3", "", group), tags(items));
    return wrap;
  });
}

function renderLanguages() {
  return [tags(profile().languages)];
}

function renderFunFacts() {
  const cards = [
    ...profile().funFacts,
    ...profile()
      .activities.filter((entry) => entry.kind === "personal")
      .map((entry) => ({ title: entry.title, text: `${entry.year}. ${entry.detail}` }))
  ];
  return [
    list("ul", "card-list", cards, (fact) => {
      const card = el("li", "card");
      card.append(el("h3", "card__title", fact.title), el("p", "", fact.text));
      return card;
    })
  ];
}

function renderContact() {
  const { links } = profile();
  const entries = [
    ["Website source code on GitHub", links.repository],
    ["My GitHub profile", links.github],
    ["My LinkedIn", links.linkedin],
    ["Back to the projects page", "projects.html"]
  ];
  return [
    list("ul", "contact-list", entries, ([label, url]) => {
      const item = el("li");
      item.appendChild(link(label, url, "btn btn--secondary"));
      return item;
    })
  ];
}

// The order here is also the order of the plain resume
export const SECTIONS = [
  { id: "about", building: "Home", title: "About", render: renderAbout },
  { id: "education", building: "ADA University", title: "Education", render: renderEducation },
  { id: "experience", building: "Workshop", title: "Experience", render: renderExperience },
  { id: "projects", building: "Lab", title: "Projects", render: renderProjects },
  { id: "skills", building: "Library", title: "Skills", render: renderSkills },
  { id: "languages", building: "Language school", title: "Languages", render: renderLanguages },
  { id: "funfacts", building: "Park", title: "Fun facts", render: renderFunFacts },
  { id: "contact", building: "Post office", title: "Contact", render: renderContact }
];

export function getSection(id) {
  return SECTIONS.find((section) => section.id === id);
}
