# Haseeb Khan’s portfolio

Run `npm ci` once and `npm run dev` for Vite with React Fast Refresh. Run `npm run build` to regenerate `assets/app.js`, `assets/app.css` and the offline site in `preview/`. Commit both bundles with their source. CI checks for drift.

To view the built site, open `preview/index.html` directly or run `python3 -m http.server 8000 --bind 127.0.0.1 --directory preview` and visit http://127.0.0.1:8000.

## Layout

- `src/pages/` contains the homepage, bookshelf and 404 HTML. GitHub Pages uses the Jekyll permalinks to publish them at `/`, `/books.html` and `/404.html`. Vite, Docker and the downloadable preview serve the same paths.
- `src/` holds the React components written in TypeScript and CSS.
- `assets/` holds the generated browser bundle, images and résumé.
- `tests/` contains Playwright specs for the site, bookshelf and chess puzzle, plus the coverage reporter. Use GIVEN / WHEN / THEN steps.
- `.github/workflows/` runs checks against the Docker image.

## Pull request previews

The review viewer in `reviews/` loads the exact commit linked from the CI comment after GitHub Pages publishes the viewer on main. It runs the bundle inside a sandbox with storage isolated from the live site. Use the ZIP or localhost to check cross-page persistence and downloads.

Successful checks report source-mapped React line coverage across the desktop and phone runs. On same-repository PRs the bot updates one comment with the result and a link to a 14-day preview artifact. Sign in to GitHub, download and extract the ZIP, then open `index.html` or inspect `desktop.png` and `phone.png`. Fork PRs can use the workflow summary and artifacts instead.

## Pre-PR checks

With Node 22 and Python 3 installed, run these commands from the repository root.

```sh
npm ci
npx playwright install chromium
npm run check
```

To use an installed Chrome browser instead, skip the Chromium install and run `CHROME_CHANNEL=chrome npm run check`. The suite checks HTML, CSS, JavaScript, accessibility, links to local sections, assets, book dialogs, puzzle controls and the three-hit reward and reset. It also audits the test dependencies.

## Docker

From the root, run `docker build -t portfolio .` and then `docker run --rm -p 127.0.0.1:8080:80 portfolio`. In another terminal, run `BASE_URL=http://127.0.0.1:8080 npm test`. GitHub Actions tests this container on pushes and pull requests.

## Books

The portfolio and `books.html` share the summaries, links, colors and illustrations in `src/books/catalog.tsx`. Choose **Save bookmark** in an open book to download a 2 × 6 inch SVG for printing at actual size. Each dialog has a “To be added” placeholder for personal notes. Checkmate reveals an egg. Cracking it with three hits unlocks the third book in the same browser and origin. Resetting the puzzle keeps the reward. Clearing site data clears it.

## Interactive features

The day/night switch controls the page and skyline. Day is the default. Both pages remember the selection in local storage when available. The lamp and brightness dial only affect the light and shadows on the desk.

The illustrated desk has day and night screenshots under `tests/visual/`. Review intentional changes before updating them with `npm test -- tests/portfolio/publishing.spec.js --update-snapshots`. CI runs a mobile Lighthouse check against the built site with a minimum performance score of 85.
