---
title: HTTPS with Caddy and Docker
---

Use HTTPS to reach your server from another device. For a browser on the Docker host, follow the [local quickstart](/docs/#on-the-docker-host). For a Kubernetes cluster, [install with Helm](/docs/helm/).

## HTTPS with Caddy

Generated bundles already include Caddy. For a manual installation, create a private `.env` beside `compose.yaml` and replace `pip.example.com` with your hostname in this example. Keep Caddy last if you [add connectors](/docs/connectors/#manual-installations).

```dotenv
COMPOSE_FILE=compose.yaml:deploy/compose/caddy.yaml
WADDLEBY_HOST=pip.example.com
```

In the generator, enter only the hostname. Waddleby uses the same HTTPS address for web settings, passkeys, Apple pairing and OAuth callbacks. The generator includes Caddy and mounts `deploy/Caddyfile` from the backend. Only Caddy publishes a port. It proxies HTTP and WebSocket traffic to `chat:8080` inside Docker.

**Automatic public certificate.** Point your domain’s DNS records to the correct address. Allow Caddy to reach its issuer and allow inbound TCP 443 for [certificate validation and renewal](https://caddyserver.com/docs/automatic-https). Use private DNS so your devices reach the host over the LAN or VPN. If public validation is unavailable, use the private CA option.

**Private CA.** Choose this in the generator or add `WADDLEBY_CADDY_TLS="tls internal"` to the manual installation’s private `.env`. Make sure every device can resolve the hostname. The generated setup script exports `Waddleby-root.crt`.

### Start a fresh manual installation

```sh
chmod 600 .env
python3 deploy/install.py
docker compose logs chat
```

Keep the temporary password private. For a private CA, copy the public root after startup and check its fingerprint.

```sh
docker compose cp caddy:/data/caddy/pki/authorities/local/root.crt ./Waddleby-root.crt
openssl x509 -in Waddleby-root.crt -noout -fingerprint -sha256
```

Verify the fingerprint on the server. Transfer only the public root through a trusted channel and trust it on each client. On iPhone or iPad, install the profile and enable full trust under [Settings → General → About → Certificate Trust Settings](https://support.apple.com/en-us/102390). Keep the private key on your server and preserve `caddy_data` and `caddy_config` across restarts.

:::note
The default proxy allows private client addresses. Keep a firewall in front of the host, particularly if Docker or another proxy rewrites client addresses. Keep the owner interface off the public internet. Do not run a second Caddy listener on the same port.
:::

## Check your installation

For a generated installation, first run `export COMPOSE_FILE=compose.waddleby.yaml`. Use `--cacert ./Waddleby-root.crt` with curl when using a private CA. A 403 can mean Caddy received the request from outside a private address range.

```sh
docker compose ps
curl -i https://pip.example.com/readyz
```

:::plan
Check that the migration job exited successfully. Once you get HTTP 204, [connect ChatGPT at a local address](/docs/codex/#sign-in) and [finish enrollment](/docs/#first-sign-in). If the certificate is pending, check Caddy’s logs, DNS and TCP 443.
:::

:::codex
Check that the migration job exited successfully. Once you get HTTP 204, [finish enrollment](/docs/#first-sign-in). If the certificate is pending, check Caddy’s logs, DNS and TCP 443.
:::

## Choose a port

Keep 443 for automatic public certificates. If you use a private CA, you can choose another HTTPS port in **Server → Advanced**. For example, use `https://pip.example.com:8443` for both clients and include `:8443` in every OAuth redirect URI. The proxy’s internal port stays at 443.

## How work moves

The Go service stores chat history in PostgreSQL. The worker and agent exchange work and streaming updates over NATS. Separate conversations can run in parallel. A follow-up to an active conversation can steer the current reply.
