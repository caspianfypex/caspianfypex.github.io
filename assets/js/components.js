// components.js - navbar + footer
// Injects shared markup with template strings (no fetch), so it also works
// when a page is opened straight from the file system.
// Each page only needs: <header id="site-header"></header> and <footer id="site-footer"></footer>

(function () {
  "use strict";

  var SITE_NAME = "Sinan Tahirov";
  var MONOGRAM = "ST";

  var NAV_LINKS = [
    { label: "Home", href: "index.html", key: "index" },
    { label: "About", href: "about.html", key: "about" },
    { label: "Projects", href: "projects.html", key: "projects" },
    { label: "Play", href: "play.html", key: "play" }
  ];

  var SOCIAL_LINKS = [
    {
      label: "Website source code on GitHub",
      href: "https://github.com/caspianfypex/caspianfypex.github.io",
      icon:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
        '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>'
    },
    {
      label: "Sinan Tahirov on GitHub",
      href: "https://github.com/caspianfypex",
      icon:
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' +
        '<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>'
    },
    {
      label: "Sinan Tahirov on LinkedIn",
      href: "https://az.linkedin.com/in/sinan-tahirov-7230b83a5",
      icon:
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">' +
        '<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>'
    }
  ];

  // Works for "/about.html", "/about", "/" and "/index.html"
  function getCurrentKey() {
    var file = window.location.pathname.split("/").pop() || "index";
    return file.replace(/\.html?$/i, "") || "index";
  }

  function renderSkipLink() {
    if (document.querySelector(".skip-link")) return;
    var link = document.createElement("a");
    link.className = "skip-link";
    link.href = "#main-content";
    link.textContent = "Skip to content";
    document.body.insertBefore(link, document.body.firstChild);
  }

  function renderHeader() {
    var header = document.getElementById("site-header");
    if (!header) return;

    var currentKey = getCurrentKey();
    var items = NAV_LINKS.map(function (item) {
      var current = item.key === currentKey ? ' aria-current="page"' : "";
      return '<li><a class="nav__link" href="' + item.href + '"' + current + ">" + item.label + "</a></li>";
    }).join("");

    header.classList.add("site-header");
    header.innerHTML =
      '<nav class="nav container" aria-label="Main">' +
      '<a class="nav__brand" href="index.html" aria-label="' + SITE_NAME + ' - home">' +
      '<span class="nav__mark" aria-hidden="true">' + MONOGRAM + "</span>" +
      "<span>" + SITE_NAME + "</span></a>" +
      '<button class="nav__toggle" type="button" aria-expanded="false" aria-controls="primary-menu" aria-label="Menu">' +
      '<span class="nav__bars" aria-hidden="true"></span></button>' +
      '<ul class="nav__list" id="primary-menu">' + items + "</ul>" +
      "</nav>";

    initNavToggle(header);
  }

  function initNavToggle(header) {
    var toggle = header.querySelector(".nav__toggle");
    var menu = header.querySelector(".nav__list");
    var desktop = window.matchMedia("(min-width: 48rem)");

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      menu.classList.toggle("is-open", open);
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Escape closes the menu and returns focus to the button
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });

    // Close after choosing a link or clicking elsewhere
    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("click", function (event) {
      if (!header.contains(event.target)) setOpen(false);
    });

    // Reset when the layout switches to the desktop navigation
    function onBreakpoint() {
      if (desktop.matches) setOpen(false);
    }
    if (desktop.addEventListener) desktop.addEventListener("change", onBreakpoint);
    else desktop.addListener(onBreakpoint);
  }

  function renderFooter() {
    var footer = document.getElementById("site-footer");
    if (!footer) return;

    var year = new Date().getFullYear();
    var social = SOCIAL_LINKS.map(function (item) {
      return (
        "<li>" +
        '<a href="' + item.href + '" target="_blank" rel="noopener" aria-label="' + item.label + ' (opens in a new tab)" title="' + item.label + '">' +
        item.icon + "</a></li>"
      );
    }).join("");

    footer.classList.add("site-footer");
    footer.innerHTML =
      '<div class="footer container">' +
      '<p class="footer__copy">&copy; ' + year + " <strong>" + SITE_NAME + "</strong>. All rights reserved.</p>" +
      '<ul class="footer__social" aria-label="Social links">' + social + "</ul>" +
      "</div>";
  }

  function init() {
    renderSkipLink();
    renderHeader();
    renderFooter();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
