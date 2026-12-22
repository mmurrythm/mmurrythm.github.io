# MMURRYTHM. | Personal Laboratory

The source repository for [mmurrythm.github.io](https://mmurrythm.github.io/), the personal website and digital laboratory of Muhammed Maruf-Ur-Rashid (Maruf Rythm), a Computer Science and Engineering undergraduate at BUET.

The site brings together personal information, software and creative projects, academic material, and writing. It is a lightweight static website built with HTML, CSS, and JavaScript, without a framework or package-based build step.

## Website

- **Home** — [index.html](index.html): introduction, profile, and selected work.
- **Projects** — [projects.html](projects.html): software projects, experiments, and the SEIBISHI browser game.
- **Academics** — [academics.html](academics.html): academic background and related information.
- **Blogs** — [blogs.html](blogs.html): articles, notes, and writing. Subscribe through the [RSS feed](feed.xml).

The website uses a shared visual language across its pages: a dark foundation, vermillion accents, and a clean Arial/system sans-serif typography. The master header is kept consistent across pages, with the current page or section highlighted and underlined. A common footer carries the copyright line and profile links.

## Featured project: SEIBISHI

[SEIBISHI](https://github.com/mmurrythm/seibishi) is also published as a browser-playable build at [projects/seibishi-web/](https://mmurrythm.github.io/projects/seibishi-web/).

The GitHub Actions workflow at [.github/workflows/seibishi-web.yml](.github/workflows/seibishi-web.yml) builds the game for the web using Emscripten and raylib, then publishes the generated browser files to the website repository. It can be run manually with the workflow_dispatch event. The workflow also runs when its own workflow file changes.

## Repository structure

```text
.
├── index.html
├── projects.html
├── academics.html
├── blogs.html
├── README.md
├── robots.txt
├── sitemap.xml
├── .github/
│   └── workflows/
│       └── seibishi-web.yml
├── projects/
│   └── seibishi-web/       # generated browser build
└── assests/
    └── logo.png
```

**Asset directory note:** assests/ is the existing directory name, including its spelling. Pages reference assets using this path, so do not rename it unless all references are updated.

## Run locally

No dependencies or build commands are required. Open index.html in a browser, or start a static HTTP server from the repository root to test navigation and relative paths:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Deployment

The site is hosted with [GitHub Pages](https://pages.github.com/) at [https://mmurrythm.github.io/](https://mmurrythm.github.io/). Check the repository's **Settings → Pages** configuration for the active publishing branch and folder.

The SEIBISHI browser build is handled separately by the GitHub Actions workflow described above. After a successful workflow run and publication, the game is available at [https://mmurrythm.github.io/projects/seibishi-web/](https://mmurrythm.github.io/projects/seibishi-web/).

The sitemap is available at [sitemap.xml](sitemap.xml), and [robots.txt](robots.txt) references it for crawlers. The RSS 2.0 feed is published at [feed.xml](feed.xml) and linked from the Blogs page for feed-reader subscriptions. Update the sitemap whenever public pages are added or removed.

## Maintenance notes

- Keep the shared header and footer consistent across all public pages.
- Preserve the active-page navigation treatment, including its vermillion highlight and underline.
- Keep the responsive navigation usable on mobile, including its dropdown interaction.
- Maintain keyboard-visible focus states and a usable skip-to-content link.
- Respect prefers-reduced-motion when adding or changing animation.
- Keep the existing logo and asset paths intact unless every reference is updated.
- Keep project, academic, and publication claims factual. Distinguish planned work from completed and publicly available work.
- When adding or removing pages, update the navigation and sitemap together.

## Public profiles

- [GitHub](https://github.com/mmurrythm)
- [ResearchGate](https://www.researchgate.net/profile/Muhammed-Maruf-Ur-Rashid)
- [ORCID](https://orcid.org/0009-0000-2438-780X)
- [Facebook](https://facebook.com/mmurrythm)
- [Instagram](https://instagram.com/mmurrythm)
