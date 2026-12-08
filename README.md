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
- `src/_data/status.js`: what runs in the first network, what is being built,
  and what opens next. Only what has been seen working goes under `running`.
- `src/_data/scene.js`: the artwork, drawn at build time from fixed seeds.

The site makes no third-party requests and sets no cookies.

Licensed under the [MIT license](LICENSE).
