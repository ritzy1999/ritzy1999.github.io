# Working on the portfolio

The live site is the repository root (GitHub Pages publishes `main`). This folder holds what builds and checks it.

- `source/index.html`: the game itself (one file). Edit this, not the root `index.html`.
- `assets/`: the 404 page, stats page, shared starfield (`stars.js`), icons, link preview image and CV PDF.
- `build.py`: rebuilds the site into the repository root:
  `python3 dev/build.py https://ritzy1999.github.io`
  (With a custom domain, pass that URL instead; see `DEPLOY.md`.)
- `tests/`: about 40 Playwright browser test suites. Run all of them with `dev/tests/regress.sh`
  (needs Node and Playwright with Chromium: `npm i -D playwright && npx playwright install chromium`).
  Every suite prints PASS/FAIL lines; the runner lists only failures.

Typical change: edit `dev/source/index.html` → `python3 dev/build.py https://ritzy1999.github.io` → `dev/tests/regress.sh` → commit and push.
