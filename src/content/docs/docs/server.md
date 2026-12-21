---
title: "Self-hosting"
---

One private host runs the services that keep your conversation available across devices.

## HTTPS with Caddy

Use a DNS hostname such as `pip.example.com`. Enter only the hostname in the generator. The same HTTPS address drives web settings, passkeys, Apple pairing and OAuth callbacks. The generator includes Caddy and mounts `deploy/Caddyfile` from the backend. Only Caddy publishes a port. It proxies HTTP and WebSocket traffic to `chat:8080` inside Docker.

**Automatic public certificate.** Point your domain’s DNS records to the correct address. Allow Caddy to reach its issuer and allow inbound TCP 443 for [certificate validation and renewal](https://caddyserver.com/docs/automatic-https). Use private DNS so your devices reach the host over the LAN or VPN. If public validation is unavailable, use the private CA option.

**Private CA.** Choose this in the generator or add `WADDLEBY_CADDY_TLS="tls internal"` to the source installation’s private environment. Resolve the hostname on every device. The generated setup script exports `Waddleby-root.crt`. For source installs run the command below after starting the stack.

```sh
docker compose cp caddy:/data/caddy/pki/authorities/local/root.crt ./Waddleby-root.crt
openssl x509 -in Waddleby-root.crt -noout -fingerprint -sha256
```

Verify the fingerprint on the server. Transfer only the public root through a trusted channel and trust it on each client. On iPhone or iPad, install the profile and enable full trust under [Settings → General → About → Certificate Trust Settings](https://support.apple.com/en-us/102390). Keep the private key on your server. Preserve `caddy_data` and `caddy_config` across restarts.

:::note
The default proxy allows private client addresses. Keep a firewall in front of the host, particularly if Docker or another proxy rewrites client addresses. Keep the owner interface off the public internet. Do not run a second Caddy listener on the same port.
:::

## Check your installation

For a generated installation run the following. For source overlays omit `-f compose.waddleby.yaml`. Use `--cacert ./Waddleby-root.crt` with curl when using a private CA. A 403 can mean Caddy received the request from outside a private address range.

```sh
docker compose -f compose.waddleby.yaml ps
curl -i https://pip.example.com/readyz
```

Expect HTTP 204. If the certificate is pending, check Caddy’s logs, DNS and TCP 443. The migration job should exit successfully.

## Choose a port

Keep 443 for automatic public certificates. A private CA deployment can use another HTTPS port in **Server → Advanced**. For example, use `https://pip.example.com:8443` for both clients and include `:8443` in every OAuth redirect URI. The proxy’s internal port stays at 443.

## How work moves

The Go service stores chat history in PostgreSQL. The worker and Codex agent exchange work and streaming updates over NATS. Separate conversations can run in parallel. A follow-up to an active conversation can steer the current reply.
