# Waddleby website

[Waddleby](https://waddleby.app/) is a static Astro site. The landing page, [Starlight guides](https://waddleby.app/docs/) and [configuration generator](https://waddleby.app/configure/) build together. Search, artwork, fonts, templates and ZIP generation run locally in the browser. The setup form needs no account credentials.

## Develop and check

Use Node 26, npm, Python 3, Docker Compose and a POSIX shell. A backend checkout is only needed when refreshing source material.

```sh
npm ci --ignore-scripts
npm run check
npm run build
```

Use `npm run dev` for local authoring. To check the static output, run `docker compose up -d --wait`, visit [the local site](http://127.0.0.1:8090/) and finish with `docker compose down`. Use a production build to test the search index. Only `dist/` is served.

- Write guides in `src/content/docs/docs/` and add each page to one sidebar group in `src/navigation.mjs`. Each tab opens its first guide. Previous and next links stay in that tab and skip the setup generator. Record section moves in `src/moved.json` and update historic single-page bookmarks in `src/legacy.json`.
- Edit the landing page and wizard in `src/pages/`. Scripts and local assets live in `public/assets/`. The landing page uses `home.css` and `home.js`, the wizard uses `site.css`, `configure.css` and `site.js`. Both share `scene.css`. The guides are themed in `src/styles/docs.css`. The text of the landing page demos is in `home.js`.
- `src/art/bern.svg` is the scene on the landing page and the wizard. Its colours come from the CSS variables in `scene.css`, so one drawing covers every hour. `public/assets/social.jpg` is a 1200 × 630 screenshot of the opening. Replace it when the opening changes.
- `npm run check` exercises setup combinations, credentials isolation, Compose parsing, shell syntax and ZIP contents. It never starts the assistant. The downloaded setup script helps the owner connect ChatGPT and checks a live reply when they run it.
- `src/analytics.js` counts visits with [Plausible](https://plausible.io/docs/events-api) at `analytics.infinytum.co`. Only the Pages workflow on `main` sets `WADDLEBY_ANALYTICS=true`, which adds it to every page. It sends fixed values and never reads the setup form. When you change what it sends, update [the privacy note](src/content/docs/docs/privacy.md).
- The build checks local links, bookmarks, guide navigation, pinned backend versions, search output and the exported file hashes.

## Follow backend releases

The Pages workflow checks [backend releases](https://github.com/Waddleby/backend/releases) on main pushes, manual main builds and every six hours. It uses GitHub’s latest stable release. Until the first stable version it follows the newest published preview. The first beta shipped before the gateway split, so the generator uses the checked-in source revision while that beta is the only release.

A scheduled run compares the website revision and immutable tag with [the deployed versions](https://waddleby.app/versions.json). Unchanged runs skip installation and publishing. A new release refreshes source profiles, API and environment references, download links and architecture assets. The website owns the installation and operating guides. Markdown links and code blocks resolve `WADDLEBY_RELEASE_TAG` to the latest download and `WADDLEBY_SOURCE_REV` to the generator commit at build time. The generator stamps each bundle with its exact source commit. Lookup, export or validation failures stop publication and leave the previous deployment in place. Re-run the Website workflow on main to retry.

Pull requests and merge groups test the checked-in snapshot without a release lookup. It can be newer than the latest release, so a change for the next one can merge early.

The site supports the latest release and the next one. Up to v0.1.0-beta.11 the agent ran Codex, later versions use the ChatGPT plan. The sync script records this as `codex` in `backend.lock.json`. The generator reads it, and guides put text for one side in a `:::codex` or `:::plan` block. Once a release without Codex is published, delete the `:::codex` blocks and everything that checks `codex`.

To reproduce a release build, fetch the published tag in a trusted backend checkout, run `npm run sync -- ../backend "refs/tags/$tag"` and run the checks above.

## Update the checked-in backend snapshot

Use a trusted checkout of [Waddleby/backend](https://github.com/Waddleby/backend). Select a reviewed revision and keep that revision accessible to readers.

```sh
npm run sync -- ../backend "$(git -C ../backend rev-parse HEAD)"
npm run check
npm run build
```

Review and commit the changed exports with `backend.lock.json`. The sync command reads specified files from that commit, including the release example, OpenAPI paths and Compose profiles. Review upstream deployment changes against the site guides when refreshing. The Helm overrides in `public/assets/values.yaml` track the latest Waddleby images. The packaged chart supplies all other defaults. Compose runs in an isolated directory with interpolation disabled. It never imports local overrides, secrets or the whole backend tree. To reproduce the current snapshot pass `$(node -p "require('./backend.lock.json').commit")` instead of HEAD. Update the source files in the backend, then regenerate. Keep all generator code in this repository.

To refresh only the diagram, set `architectureCommit` in `backend.lock.json` to the full backend commit ID and sync the current snapshot. This leaves the installer on its existing revision. Syncing a different backend commit or a release tag clears the override.

## Publish to waddleby.app

Only the Pages deploy job can publish. Keep `WADDLEBY_PAGES_ENABLED` unset until launch.

1. Verify ownership of `waddleby.app` for the Waddleby organization. Enable GitHub Actions as the Pages source for this repository and restrict the `github-pages` environment to `main`.
2. Set the custom domain to `waddleby.app` in Pages settings before pointing DNS at GitHub. Follow the [apex domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). The site is built for the domain root. A project path such as `/website/` is unsupported.
3. Once the repository is public and ready to launch, set the repository variable `WADDLEBY_PAGES_ENABLED=true` and dispatch the workflow on `main`. Enable HTTPS enforcement when GitHub issues the certificate. Verify the homepage, search, guides, old bookmarks and the setup ZIP on the public origin.

## License

The code, the texts and the guides are licensed under the [Apache License 2.0](LICENSE). See [NOTICE](NOTICE).

Sofia Sans and Sofia Sans Condensed have their own license, the SIL Open Font License. It is in [`public/assets/sofiasans-LICENSE.txt`](public/assets/sofiasans-LICENSE.txt).

The license does not cover our artwork, and all rights to it are reserved: Pip, the app icons, the logo, and our own pictures and screenshots. Here that is

- `pip.svg`, `pip-face.svg`, `social.jpg`, `architecture.svg`, `lucerne-mac.webp` and `ferry-iphone.webp` in `public/assets`
- the Bern scene in `src/art/bern.svg`, which is original generated artwork
- the drawings of Pip in `src/pages/index.astro`

You may use it unchanged to build, run, contribute to and pass on Waddleby itself, including its container images. You may not use it for another product, or to make a changed version look like the official Waddleby.
