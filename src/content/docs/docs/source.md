---
title: "Build from source"
---

Use a source checkout for development or a custom configuration. If you downloaded a generator ZIP, you’ll need the matching source checkout. For a server using prebuilt images, follow [Quickstart](/docs/).

## Get the matching source

Install Git, Python 3, curl and Docker with Compose v2.24.4 or newer. If another workspace runs on this host, start in a fresh directory with a separate Compose project. The generator targets the following revision, which includes a separate connector gateway.

```sh
git clone https://github.com/Waddleby/backend.git
cd backend
git checkout --detach WADDLEBY_SOURCE_REV
```

For an older ZIP, use the revision printed at the top of its `setup.sh`.

## Use the configuration generator

In the [setup generator](/configure/), enter your DNS hostname and [choose a certificate](/docs/server/#https-with-caddy). To keep the remaining defaults, select **Skip to review**. Otherwise, continue through Routine, Models and Tools.

Choose **Download setup bundle** before reloading the tab, then extract the ZIP beside the Dockerfile. Keep `deploy/Caddyfile` in its subdirectory and compare any custom proxy changes before replacing it.

### Docker Compose

`compose.waddleby.yaml` builds the app services from your backend source. It includes PostgreSQL, migrations, a database dump and a separate [file archive](/docs/content/#paired-backup), the chat API, connector gateway, NATS, the worker and the agent. It shares the default `assistant` Compose project name, so use a fresh host or review existing volumes before deploying.

### Setup commands

:::plan
The `setup.sh` script runs from the backend folder. It prepares local files, checks the Compose configuration, builds and starts the services, helps you connect ChatGPT and checks one reply. Keep using `-f compose.waddleby.yaml` for later Compose commands.
:::

:::codex
The `setup.sh` script runs from the backend folder. It prepares local files, checks the Compose configuration, builds the services, signs in to Codex and checks the connection. Keep using `-f compose.waddleby.yaml` for later Compose commands.
:::

## Start the server

For a generated bundle, review the setup script before running it. Prepare any [Slack credentials](/docs/slack/), [Google OAuth JSON](/docs/google/) or [Apple key](/docs/push/#set-up-apple-push) on your host first. If you enabled live voice or [screening with a provider](/docs/settings-guide/#screen-routine-changes), set the required API keys in your private `.env`.

```sh
sh setup.sh
```

:::plan
Setup pauses until you’ve connected ChatGPT. Open the local address it prints, [through SSH](/docs/codex/#sign-in) if the server is another computer. Use `docker compose -f compose.waddleby.yaml logs chat` to find the first sign-in password. Then press Enter. Setup checks one live reply using your account and closes the local address. A successful HTTPS health check returns **HTTP 204**.
:::

:::codex
Follow the ChatGPT device sign-in prompt on your host. Setup checks one live reply using your account. A successful HTTPS health check returns **HTTP 204**. Use `docker compose -f compose.waddleby.yaml logs chat` to find the first sign-in password.
:::

After setup, open the HTTPS address and [finish enrollment](/docs/#first-sign-in). For subsequent Compose commands, run `export COMPOSE_FILE=compose.waddleby.yaml` in each shell or specify `-f compose.waddleby.yaml`.

## Install manually

To build with the repository’s Compose files, skip the ZIP. Prepare any [connectors](/docs/connectors/#manual-installations), then follow [local setup](/docs/#on-the-docker-host) or [HTTPS setup](/docs/server/#https-with-caddy) from this checkout. The installer builds the images locally.
