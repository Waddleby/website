---
title: "Troubleshooting"
---

If you used the generator ZIP, run `export COMPOSE_FILE=compose.waddleby.yaml` first. Keep your existing Compose project name. Then run `python3 deploy/install.py --check` for a prepared installation or `python3 deploy/install.py --status` for the running stack.

See [installation diagnostics](/docs/readiness/#diagnostics) for certificate, migration and connector checks. Keep logs private, especially the temporary password.

## The server won’t connect

```sh
docker compose ps
curl -i http://127.0.0.1:8080/readyz
```

Look for HTTP 204 on the host. For HTTPS, replace the URL with your server address followed by `/readyz`. Include your chosen port and add `--cacert ./Waddleby-root.crt` for a private CA.

On a phone, check the [HTTPS address](/docs/server/#https-with-caddy) and certificate. If you use a private CA, make sure the phone trusts the server’s public root.

## A reply fails or stays queued

Complete [Codex setup](/docs/codex/) and send a new question. If a reply fails, inspect the service logs locally.

```sh
docker compose logs --tail 30 worker agent chat
```

## Replies appear only after reopening

Check that your proxy forwards WebSocket upgrades to `/v1/chat/socket`. HTTP fallback may still deliver messages when the live connection is interrupted.
