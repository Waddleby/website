# Waddleby site

Open index.html or docs/index.html directly. To publish, serve index.html, assets/ and docs/ under the same base path. No build, cookies, network calls or server dependencies. Copy buttons use the Clipboard API when available and select the text if copying is blocked.

## Run locally

The following loopback URLs preview the static documentation only. For the assistant follow [Caddy setup](docs/index.html#server/remote). To preview the site from this directory run `docker compose up -d --wait`. Open [the landing page](http://127.0.0.1:8090/), [local testing](http://127.0.0.1:8090/docs/#testing) or [the generator](http://127.0.0.1:8090/docs/#configure). Use `WADDLEBY_SITE_PORT` to choose another port. The site has its own Compose project and mounts only static files. Stop it with `docker compose down`.

## Configuration generator

Open docs/index.html#configure, or choose Configure in the guides. The five-step wizard asks for a DNS hostname for Caddy and starts with the browser’s time zone. After entering the hostname, Use defaults opens Review. Edit any section from Review or choose Preview files to inspect the generated output along the way. The static website builds the ZIP in the browser. No hosting API, local server or backend checkout is required to use the form. The files target the current source-based Docker Compose installation and the existing assistant project name. Every setup includes the API, NATS, worker and Codex agent.

- The Recommended preset follows the server’s existing role defaults. Models → Advanced lets you tune each role, escalation for conflicting records and concurrency. Routine → Advanced contains the independent scheduled allowance, automatic checks, the grouping window and optional screening. Local rules are the default.
- Extract the ZIP alongside the Dockerfile in a matching backend checkout on a Linux host. Review compose.waddleby.yaml, deploy/Caddyfile and setup.sh before running sh setup.sh. This builds services and invokes the official device login and a live reply check.
- The generator includes Caddy and derives the web origin, OAuth callbacks and readiness check from the same HTTPS address. For [Slack](docs/index.html#connectors/slack), import the generated manifest and set the client credentials in the private host environment. For [Google](docs/index.html#connectors/google-setup), register the Web client and save the downloaded export on the server. Both use built-in API tools. [Discord](docs/index.html#connectors/discord-setup) is an unofficial opt-in with account risk. It adds a chat-only settings volume and needs no app credentials in the generator. Discover tools for remote MCP servers only.
- Keep owner credentials and optional MCP tokens on the deployment host. Only configure trusted read-only tools. The optional connectors.preview.json records selections for future integrations and has no runtime effect.
- Download the files before refreshing. The form keeps edits in the page while navigating between guides and the generator.

## Refresh the deployment template

The website owns a generated snapshot of the merged Compose configuration. To refresh it against a new backend checkout, run these commands in the website directory with Node, Docker Compose, Python 3 and sh available.

```sh
node tools/sync-compose.mjs /path/to/backend
node tools/check.mjs
```

The sync command reads the base assistant, both optional screening services, Home Assistant, Caddy and Apple Push Compose definitions with interpolation disabled. It also copies the connector compiler and Caddyfile and public Slack app manifest from the backend. Review changed paths and environment keys in assets/compose-profile.js before publication. The checks parse all profile combinations with Docker Compose, syntax-check setup.sh, unpack the ZIP and exercise invalid settings. They never start the containers.

## Design notes

Software, illustrated travel poster. One day in Bern connects the artwork, the conversation and the first task in the guide. A second dashboard or a grid of feature cards would distract from the conversation.

- Opening screen — a responsive Pip mascot and tram and bike links, an introduction and two routes over a full-width panorama.
- Product tour — choose the tram or bike and explore three moments from the shoot. The checklist, editable draft and reminder time are independent for each route. These changes only last until a reload.
- Questions — short answers about hosting, data and what Pip can do.
- Documentation — chapter list, reading column, section anchors. Search all chapters with Command-K or Control-K. Mobile navigation uses the same links.

Bricolage Grotesque for titles, DM Sans for reading. Midnight, penguin blue, paper, lake blue and an orange accent from Pip’s beak. Shared buttons, spacing, type and reduced-motion support. The illustrated Bern panorama is original generated artwork. The marks come from branding/. Both fonts ship with their OFL licenses in assets/.

Copy is provisional. The current source files still use the working name Waddleby. Before a public release, add the real repository and download links, and retest the instructions against the release. The demo has no live connection to email, AI or a calendar.
