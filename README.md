# MMURRYTHM. | Personal Laboratory

The source repository for [mmurrythm.github.io](https://mmurrythm.github.io/), the personal website and digital laboratory of Muhammed Maruf-Ur-Rashid (Maruf Rythm), a Computer Science and Engineering undergraduate at BUET.

The site brings together personal information, software and creative projects, academic material, and writing. It is a lightweight static website built with HTML, CSS, and JavaScript, without a frontend framework. GitHub Actions prepares an optimized Pages artifact from the static source.

## Website

- **Home** — [index.html](index.html): introduction, profile, and selected work.
- **Projects** — [projects.html](projects.html): software projects, experiments, and the SEIBISHI browser game.
- **Academics** — [academics.html](academics.html): academic background and related information.
- **Blogs** — [blogs.html](blogs.html): articles, notes, and writing. Subscribe through the [RSS feed](feed.xml).

The website uses a shared visual language across its pages: electric vermillion, off-white and forest-night palettes, and system typography. A palette control switches the site appearance. Shared styles and components keep navigation, text motion, and the footer consistent. The master header is kept consistent across pages, with the current page or section highlighted and underlined. A common footer carries the copyright line and profile links.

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
├── feed.xml               # RSS 2.0 article feed
├── llms.txt               # site overview for language models
├── css/                   # shared and page-specific styles
├── js/                    # navigation, collections and interactions
├── scripts/               # Pages optimization and fragment generation
├── robots.txt
├── sitemap.xml
├── .github/
│   └── workflows/
│       ├── static.yml     # optimized Pages deployment
│       └── seibishi-web.yml
├── projects/
│   └── seibishi-web/       # generated browser build
└── assests/               # images and other visual assets
    └── logo.png
```

**Asset directory note:** assests/ is the existing directory name, including its spelling. Pages reference assets using this path, so do not rename it unless all references are updated.

## Run locally

No frontend dependencies are required for local browsing. Start a static HTTP server from the repository root to test navigation and root-relative paths:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Deployment

The site is hosted with [GitHub Pages](https://pages.github.com/) at [https://mmurrythm.github.io/](https://mmurrythm.github.io/). The [Pages workflow](.github/workflows/static.yml) builds the deployment artifact, including WebP image optimization, a compact header logo, and pre-rendered navigation fragments. The source retains the original assets. Check [Actions](https://github.com/mmurrythm/mmurrythm.github.io/actions) for deployment status.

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
- When adding or removing articles, update the blog listing and [RSS feed](feed.xml) together; update the sitemap and navigation when public pages change.
- Retest mobile Lighthouse performance, image delivery, contrast, and keyboard navigation after deployment. Performance scores vary by run.

## Public profiles

- [GitHub](https://github.com/mmurrythm)
- [ResearchGate](https://www.researchgate.net/profile/Muhammed-Maruf-Ur-Rashid)
- [ORCID](https://orcid.org/0009-0000-2438-780X)
- [Facebook](https://facebook.com/mmurrythm)
- [Instagram](https://instagram.com/mmurrythm)
