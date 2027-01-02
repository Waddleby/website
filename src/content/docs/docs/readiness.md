---
title: Compose installation checks
---

Use a dedicated directory and a unique Compose project for each workspace. The default HTTP port binds to loopback, so you’ll need a private network and the [HTTPS setup](/docs/server/#https-with-caddy) to connect from another device. Run these commands on the Docker host.

## Identify your installation

If you used the generator, run `export COMPOSE_FILE=compose.waddleby.yaml` in each shell. For a manual installation, keep the Compose files from your original `.env`.

Run `docker compose config --services`. If the list includes `gateway`, follow the separate gateway instructions. Otherwise `chat` handles connectors, including on `v0.1.0-beta.1`.

## First start

To build from source you need Git, Python 3 and Docker with Compose v2.24.4 or newer. The generator’s `setup.sh` also needs curl, which it uses to check your HTTPS address. Once you’ve downloaded and verified a release bundle, you only need Python and Docker. Before starting, run `docker context show` to check which Docker context the installer will use.

```sh
python3 deploy/install.py
```

:::plan
The installer validates the selected services and mounts, prepares credentials, builds or pulls images and starts the stack. It doesn’t send a test prompt, but finishing onboarding and enabling integrations can use your provider quota.

For a local test without a ChatGPT plan, set the owner password in the browser and stop at the ChatGPT step. You can [connect it later](/docs/codex/#sign-in).
:::

:::codex
The installer validates the selected services and mounts, prepares credentials, builds or pulls images, prompts for Codex device sign-in and starts the stack. Never share the device code. The installer doesn’t send a test prompt, but finishing onboarding and enabling integrations can use your provider quota.

For a local test without provider sign-in use `python3 deploy/install.py --skip-login`. Set the owner password in the browser, then stop at the ChatGPT step. To continue later, run `docker compose exec agent codex login --device-auth` and retry the step. The separate plan provider has its own sign-in flow.
:::

:::web
Apps, keys and models are set up afterwards in the web app under [**Settings → Server**](/docs/settings-guide/#settings--server). If you downloaded the website generator ZIP, follow its `setup.sh` instructions instead. That script checks one live model reply.
:::

:::env
For manual connectors, prepare your [complete app list](/docs/connectors/#manual-installations) first, including any credential files, and add `private/apps.json` to your Compose selection. If you downloaded the website generator ZIP, follow its `setup.sh` instructions instead. That script checks one live model reply.
:::

## Diagnostics

If you used the generator, export `COMPOSE_FILE=compose.waddleby.yaml` first. After preparation, run `python3 deploy/install.py --check` to validate the Compose model without starting containers. Use `python3 deploy/install.py --status` to check running services and the completed migration.

Diagnostics don’t read external accounts. Even if the stack is healthy, you still need to check provider login, connector permissions and external TLS separately.

| Symptom | What to do |
| --- | --- |
| Docker or Compose unavailable | Check `docker info`, `docker compose version` and the selected Linux context. |
| Existing database | Keep the project name and original secrets. Use [Backups & upgrades](/docs/operations/). Never use `down -v` to retry. |
| Setup interrupted before sign-in | [Sign in to ChatGPT](/docs/codex/#sign-in). Resume a prepared fresh install with `docker compose up -d --no-build --wait`. |
| Port occupied | Set a free `WADDLEBY_PORT` in the private `.env` for loopback access. For HTTPS use `WADDLEBY_HTTPS_PORT`. Update callback URLs as needed. |
| Connector settings return 503 | Check chat, worker and NATS. For a separate gateway, check its health and verify its credentials match the broker permissions. |
| Migration, worker or API unhealthy | Check `docker compose ps -a` and inspect logs for the failed service privately. Verify the database and content volume belong to the same backup. |
| Browser cannot connect | Request `/readyz` at your configured origin. Expect HTTP 204. Check the proxy and certificate if the container is healthy. |
| One-time password expired | Restart chat only on an unclaimed installation, then read `docker compose logs --since 2m chat` privately. A restart invalidates existing web sessions. |
| Connector missing | Check the app selection, file permissions and OAuth callback. Confirm the intended account and scheduled read permissions in Settings. |
