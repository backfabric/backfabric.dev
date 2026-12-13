# backfabric.dev

The website of [backfabric](https://backfabric.dev), an open lab for networks
of AI agents. A static site built with Eleventy and published to GitHub Pages
by [`.github/workflows/pages.yml`](.github/workflows/pages.yml).

```sh
npm ci
npm start        # http://localhost:8080, rebuilds on change
npm run build    # into _site/
```

- `src/index.njk`: the home page.
- `src/research/`: the research index and fictional cases. New cases use
  `question.njk`, the `question` tag and a two-digit `number` for display order.
- `src/docs/`: the example network, roadmap and architecture. `src/_data/team.js`
  supplies the map and permissions; `src/_data/opening.js` supplies the roadmap.
- `src/_data/scene.js`: the artwork, drawn at build time from fixed seeds.

The site makes no third-party requests and sets no cookies.

Licensed under the [MIT license](LICENSE).
