# archify.artof.link (Pages branch)

Public tool page for the [artofdream/archify](https://github.com/artofdream/archify) fork.

This **`pages` branch is the GitHub Pages source**. It is an orphan branch. **Do not merge it into `main`.** `main` stays a clean sync of upstream [tt-a1i/archify](https://github.com/tt-a1i/archify). Upstream already uses `docs/` and `website/` for its own site, so this page is kept here instead.

The staged `CNAME` file names `archify.artof.link`. DNS and GitHub Pages are **not** enabled by this branch existing. Those go-live steps stay with the owner.

## Local preview

Serve the branch root over HTTP (opening `index.html` as a file also works):

```bash
python3 -m http.server 4173
```

Then open `http://127.0.0.1:4173/` and check a 375px-wide viewport.
