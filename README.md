# Plant Visit Primers

Two engineering primers written as background reading for an industrial site visit:

- **Sulfuric acid production** — the contact process, feed to stack
- **Steam & condensate systems** — generation, distribution, use and return

Both share a single layout. The only difference between them is the accent
theme, set by `data-theme` on `<body>`.

## Hosting on GitHub Pages

No build step. Push these files to a repository and enable Pages.

1. Copy everything here into the repo root (or into a `docs/` folder).
2. **Settings → Pages → Build and deployment**
   - Source: *Deploy from a branch*
   - Branch: `main`, folder `/ (root)` — or `/docs` if you used that folder
3. The site appears at `https://<user>.github.io/<repo>/`

All links are relative, so the site works from a project subpath, a user
site, or a custom domain without changes. `.nojekyll` stops GitHub from
running the files through Jekyll.

## Files

```
index.html               overview page, links to both primers
sulfuric-acid.html       primer one   (data-theme="acid")
steam-condensate.html    primer two   (data-theme="steam")
assets/
  site.css               the shared layout — every page uses this
  site.js                nav, contents scroll-spy, both interactive figures
  favicon.svg
.nojekyll
```

`site.js` initialises each interactive figure only if its markup is on the
page, so both documents can load the same file.

## Editing

- **Copy** — edit the HTML directly; the prose is plain markup.
- **Colours, type, spacing** — `assets/site.css`. The tokens at the top of the
  file (`--ink`, `--paper`, `--a1`, `--a2`, …) drive everything.
- **A new document** — copy either primer, change `data-theme`, and add it to
  the nav in all pages plus a card on `index.html`.
- **A new theme** — add a `[data-theme="…"]` block next to the existing two
  and set `--a1` and `--a2`.

## Notes

- Fonts load from Google Fonts (Archivo, Source Serif 4, IBM Plex Mono) with a
  system fallback, so the pages still render correctly offline.
- Every page prints cleanly: navigation, contents and interactive controls are
  hidden, and the dark mastheads invert to white.
- No trackers, no cookies, no external JavaScript.
