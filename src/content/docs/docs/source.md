---
title: "Build from source"
---

Use a source checkout for development or a custom configuration. For a server using prebuilt images, follow [Quickstart](/docs/). A generator ZIP belongs with the matching source checkout.

## Get the matching source

Install Git, Python 3, curl and Docker with Compose v2.24.4 or newer. Start in a fresh directory with a separate Compose project if another workspace runs here. The generator targets the following revision, which includes a separate connector gateway.

```sh
git clone https://github.com/Waddleby/backend.git
cd backend
git checkout --detach WADDLEBY_SOURCE_REV
```

For an older ZIP, use the revision printed at the top of its `setup.sh`.

## Use the configuration generator

Open the [setup generator](/configure/). Enter your DNS hostname and [choose a certificate](/docs/server/#https-with-caddy). Select **Skip to review** to use the remaining defaults or continue through Routine, Models and Tools. Choose **Download setup bundle**. Extract the ZIP beside the Dockerfile. Keep `deploy/Caddyfile` in its subdirectory and compare any custom proxy changes before replacing it.

## Start the server

This step is for the generated bundle only. Review the setup script, then run it from the backend folder. Prepare any [Slack credentials](/docs/slack/), [Google OAuth JSON](/docs/google/), [Apple key](/docs/notifications/#set-up-apple-push) or [MCP tokens](/docs/settings-guide/#read-only-tools) on your host first. If you enabled live voice or hosted screening, set the required API keys in your private `.env`.

```sh
sh setup.sh
```

Follow the ChatGPT device sign-in prompt on your host. Setup checks one live reply using your account. A successful HTTPS health check returns **HTTP 204**. Use `docker compose -f compose.waddleby.yaml logs chat` to find the first sign-in password.

After setup, open the HTTPS address and [finish enrollment](/docs/#first-sign-in). For subsequent Compose commands, run `export COMPOSE_FILE=compose.waddleby.yaml` in each shell or specify `-f compose.waddleby.yaml`.

## Install manually

To build with the repository’s Compose files, skip the ZIP. Prepare any [connectors](/docs/connectors/#manual-installations), then follow [local setup](/docs/#on-the-docker-host) or [HTTPS setup](/docs/server/#https-with-caddy) from this checkout. The installer builds the images locally.
