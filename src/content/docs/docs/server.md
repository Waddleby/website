---
title: HTTPS with Caddy and Docker
---

Use HTTPS to reach your server from another device. For a browser on the Docker host, follow the [local quickstart](/docs/#on-the-docker-host). For a Kubernetes cluster, [install with Helm](/docs/helm/).

## HTTPS with Caddy

Generated bundles already include Caddy.

:::split
Every other installation includes it too. Without a domain it listens on `127.0.0.1:8080`, so you can start on the server and add HTTPS later.
:::

Use Docker 28 or newer. In older versions, other devices in the same network can reach ports on `127.0.0.1`, and port 8080 has no HTTPS.

For HTTPS in a manual installation, create a private `.env` beside `compose.yaml` and replace `pip.example.com` with your hostname in this example. Keep Caddy last if you [add connectors](/docs/connectors/#manual-installations).

```dotenv
COMPOSE_FILE=compose.yaml:deploy/compose/caddy.yaml
WADDLEBY_HOST=pip.example.com
```

In the generator, enter only the hostname. Waddleby uses the same HTTPS address for web settings, passkeys, Apple pairing and OAuth callbacks.

:::joined
The generator includes Caddy and mounts `deploy/Caddyfile` from the backend. Only Caddy publishes a port. It proxies HTTP and WebSocket traffic to `chat:8080` inside Docker.
:::

:::split
Only Caddy publishes ports. It sends the web app’s pages to the `web` container and everything else, such as the chat and sign-ins, to `chat`. It also keeps `127.0.0.1:8080` open on the server itself, where you [connect ChatGPT](/docs/codex/#sign-in).
:::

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

:::split
## Use your own proxy

If you already run Traefik, nginx or another Caddy, choose one of two ways.

**Keep the included Caddy.** This is the simple way. Point your proxy at `127.0.0.1:8080` on the server, or at `caddy:8080` if it runs in Docker on the `ingress` network. Set `WADDLEBY_WEB_ORIGIN` to your HTTPS address. Nothing else changes when an update adds new addresses.

**Let your proxy do the split.** Your proxy sends the backend’s paths to `chat` and all others to `web`. Leave the included Caddy running, because you [connect ChatGPT](/docs/codex/#sign-in) through it at `127.0.0.1:8080`. Use the [Traefik and nginx examples](https://github.com/Waddleby/backend/blob/WADDLEBY_SOURCE_REV/deploy/web.md#your-own-proxy). Compare the paths again with each update.

Either way, keep the original host name, allow WebSockets and don’t add security headers. Waddleby sends its own.

| What you see | What to do |
| --- | --- |
| **Your proxy needs one change** | The proxy still sends every page to the backend. Use one of the two ways above |
| **Your proxy sends the server’s addresses to the web app** | The backend’s paths are missing or come after the catch-all rule |
| **Another proxy is in front of Caddy** | You put a proxy before Caddy’s HTTPS address. Set `WADDLEBY_TRUSTED_PROXIES` to the proxy’s address, such as `172.20.0.5/32`, or point it at port 8080 instead |
| **Your proxy does not say who the client is** | Let the proxy send `X-Forwarded-For`. `X-Real-IP` alone is not enough |
| **The web app is not running** | Run `docker compose ps web`. Your assistant and the Apple apps keep working |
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

:::split
In a manual installation, set `WADDLEBY_HTTPS_PORT=8443` in `.env`. If another program uses port 8080 on the server, set `WADDLEBY_PORT` to a free one. The installer tells you which port is taken. Then use the new port when you [connect ChatGPT](/docs/codex/#sign-in).
:::

## How work moves

The Go service stores chat history in PostgreSQL. The worker and agent exchange work and streaming updates over NATS. Separate conversations can run in parallel. A follow-up to an active conversation can steer the current reply.
