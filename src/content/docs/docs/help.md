---
title: "Troubleshooting"
---

Start with `python3 deploy/install.py --check` for a prepared installation and `python3 deploy/install.py --status` for the running stack. For the generator ZIP, run `export COMPOSE_FILE=compose.waddleby.yaml` first. For a manual installation, omit `-f compose.waddleby.yaml` in the examples below.

See [installation diagnostics](/docs/readiness/#diagnostics) for certificate, migration and connector checks. Keep logs private, especially the temporary password.

## The server won’t connect

```sh
docker compose -f compose.waddleby.yaml ps
curl -i https://pip.example.com/readyz
```

Look for HTTP 204 on the host. If you changed the port, update the command. On a phone, check the [HTTPS address](/docs/server/#https-with-caddy) and certificate. For a private CA, verify that the phone trusts the server’s public root.

## A reply fails or stays queued

Complete [Codex setup](/docs/codex/) and send a new question. If a reply fails, inspect the service logs locally.

```sh
docker compose -f compose.waddleby.yaml logs --tail 30 worker agent chat
```

## Replies appear only after reopening

Check that your proxy forwards WebSocket upgrades to `/v1/chat/socket`. HTTP fallback may still deliver messages when the live connection is interrupted.
