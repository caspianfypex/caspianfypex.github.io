# Sinan Tahirov: Personal Portfolio

A static personal portfolio website with an interactive pixel-art resume game, "Sinan's Town". Built as a course project for SITE 1101 (Project 4) at ADA University.

## Live site

https://caspianfypex.github.io

Source code: https://github.com/caspianfypex/caspianfypex.github.io

## Pages

| Page | File | What it is |
| --- | --- | --- |
| Home | `index.html` | Introduction, short summary and current status |
| About | `about.html` | Background, education and activities timelines, skills, languages and fun facts |
| Projects | `projects.html` | Filterable project cards with a detail pop-up, gallery and video links |
| Play | `play.html` | "Sinan's Town": walk around a pixel town where every building is a resume section. A plain-HTML version of the same resume is one button away. |
| Not found | `404.html` | Custom page for addresses that do not exist |

## Techstack

- HTML5, CSS3 (custom properties for colours, type, spacing) and vanilla JavaScript. No frameworks, no build step.
- The game uses the HTML5 Canvas 2D API and ES modules. The art is drawn in code, so it needs no image files.
- Fonts: Fraunces (headings) and Inter (body) from Google Fonts.
- Hosting: GitHub Pages.

## Folder structure

```
index.html  about.html  projects.html  play.html  404.html
assets/
  css/    base.css (tokens, reset, typography)   layout.css (navbar, footer, grid)
          components.css (buttons, cards, tags, modal)   one stylesheet per page
  js/     components.js (shared navbar and footer)   dom.js (small shared helper)
          about.js   projects.js
          game/   main.js (loop and state)   input.js   player.js   world.js (map and collision)
                  sections.js   ui.js   progress.js   robot.js   audio.js
  data/   profile.js (resume facts, used by the About page and the game)
          projects.js (project content)
  img/    profile/  projects/  icons/  og-preview.jpg
```

To change the resume text, edit `assets/data/profile.js`. To add a project, copy an entry in `assets/data/projects.js`. No HTML changes are needed for either. The only text written directly in HTML is the Home page introduction.

## How to run locally

The Home, About and Projects pages also work when the file is opened directly. The game page uses ES modules, and the 404 page needs the site root, so both need the folder to be served over `http`:

1. **VS Code:** install the "Live Server" extension, right-click `index.html` and choose "Open with Live Server".
2. **Or with Python:** run `python -m http.server 5500` in this folder, then open http://127.0.0.1:5500/.

## Credits/AI use

- **AI assistance:** this site was built with the help of Claude, an AI assistant from Anthropic, used through the Cursor code editor. Claude wrote most of the HTML, CSS and JavaScript, the pixel art drawn in code, the favicon and link-preview image, and the jokes told by the golden robot. It also ran layout, accessibility and keyboard checks and fixed the problems they found.
- **Human work:** all resume content, including the text of the About and Projects pages, the photos and the project videos, comes from Sinan Tahirov and his project teams. The wording was kept, with only grammar fixes. Sinan also reviewed and directed every step.
- **Fonts:** Fraunces and Inter, licensed under the SIL Open Font License, loaded from Google Fonts.
- **Development tools** (not part of the site): Prettier for code formatting, axe-core and html-validate for accessibility and markup checks.
