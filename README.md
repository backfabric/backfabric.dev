# backfabric.dev

The website of [Backfabric](https://backfabric.dev), an independent research
lab building infrastructure for AI agent networks. Built with Eleventy and published to GitHub Pages
by [`.github/workflows/pages.yml`](.github/workflows/pages.yml).

```sh
npm ci
npm start        # http://localhost:8080, rebuilds on change
npm run build    # into _site/
```

- `src/index.njk` and `src/lab.njk`: the cover and the lab's research agenda.
- `src/architecture.njk`: [Architecture](https://backfabric.dev/architecture/).
  The three diagrams live in `src/_includes/agent-graphs.njk` and the glossary in `src/_includes/architecture-vocabulary.njk`.
  Keep the section anchors stable for direct links. `/docs/architecture/`
  is the separate field guide chapter on shared work.
- `src/research/`: open questions, illustrative software cases and proposed tests.
  Group cases by number in `src/_data/threads.json`.
- `src/docs/`: a field guide with templates. The cases and chapters share
  `src/_includes/article.njk`. Use the `question` or `guide` tag respectively,
  a two-digit `number` for reading order and a short `topic` for navigation.

## Artwork

The cover in `src/_includes/network.njk` follows one task across three
workers and a change of coordinator. Native radio buttons switch between
stages without JavaScript. Keep the pin positions in `site.css` aligned
with the junctions in the artwork.

To reproduce the thread bundles and section motifs, run
`bb art/threads.clj > src/assets/threads.svg` with Babashka. The generated
SVG is checked in, so site builds only need Node.js. The wordmark and
favicon use outlines from Inter. `network.png` and `research.png` are
1200 × 630 link previews.

Licensed under the [MIT license](LICENSE).
