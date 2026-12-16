# backfabric.dev

The website of [Backfabric](https://backfabric.dev), an independent research
lab studying how people and AI agents work together. Built with Eleventy and published to GitHub Pages
by [`.github/workflows/pages.yml`](.github/workflows/pages.yml).

```sh
npm ci
npm start        # http://localhost:8080, rebuilds on change
npm run build    # into _site/
```

- `src/index.njk` and `src/lab.njk`: the cover and the lab's research agenda.
- `src/architecture.njk`: [Architecture](https://backfabric.dev/architecture/).
  The order diagram and vocabulary live in `src/_includes/architecture-*.njk`.
  Keep the section anchors stable for direct links. `/docs/architecture/`
  is the separate field guide chapter on shared work.
- `src/research/`: the research index and six fictional cases. Group cases by
  number in `src/_data/threads.json`.
- `src/docs/`: a field guide with templates. The cases and chapters share
  `src/_includes/article.njk`. Use the `question` or `guide` tag respectively,
  a two-digit `number` for reading order and a short `topic` for navigation.

## Artwork

The cover and the [handoff case](src/research/handoffs.njk) share a single
[print log](src/_includes/print-log.njk). Choosing a measure changes which
jobs count, not the four jobs themselves. The native controls work without
JavaScript.

The wood type and diagrams are drawn in Clojure. To reproduce the SVG,
run `bb art/prints.clj > src/assets/prints.svg` with Babashka. The result
is checked in, so site builds only need Node.js. The wordmark and favicon
use outlines from Inter. `print-study.png` and `lab.png` are 1200 × 630
link previews made from the cover and the research agenda.

The site makes no third-party requests and sets no cookies.

Licensed under the [MIT license](LICENSE).
