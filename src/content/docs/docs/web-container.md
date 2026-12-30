---
title: Move to a separate web app
---

Newer releases run the web app in its own small container. You can then update it alone, without restarting your assistant and without signing in again.

:::joined
The newest release still has the web app built in. This page is for the first release after it.
:::

## What you need to do

| Your installation | What changes |
| --- | --- |
| Compose on the server itself | Nothing. The address stays `http://127.0.0.1:8080` |
| Compose with the HTTPS overlay or a generated bundle | Nothing at your HTTPS address. Caddy also uses port 8080 on the server. If that port is taken, set `WADDLEBY_PORT` |
| Your own proxy that uses `127.0.0.1:8080` | Nothing |
| Your own proxy that uses `chat:8080` | Point it at `caddy:8080`, or [let it do the split](/docs/server/) |
| Kubernetes with your own proxy or route | Point it at `wb-pip-entry:8080`, or name your gateway in `web.parentRefs` |
| Kubernetes with port forwarding | Use `service/wb-pip-entry` |
| Mac and iPhone apps | Nothing. Your data, passkeys, paired devices and OAuth addresses stay the same |

## Upgrade

1. [Take a backup](/docs/operations/#before-upgrading) and upgrade as usual. For Compose, use the complete new files, because `compose.yaml` has two more services. If you update in the same folder instead of a new one, also run `docker compose up -d --force-recreate caddy`.
2. Change your own proxy if the table says so. Until then it shows a page titled **Your proxy needs one change**. Nothing is lost.
3. Open Waddleby, sign in and send a message. Then check `docker compose ps` for `web` and `caddy`, or `kubectl -n waddleby get pods` for `web` and `entry`.

## Go back

Undo the change to your proxy, then [restore the previous release](/docs/operations/#upgrade-as-a-unit) with the backup you took before. The previous release has the web app built in and ignores the new containers. For Compose, add `--remove-orphans` to `docker compose up`, or the new Caddy keeps the port. For Kubernetes, first remove `images.web`, `web.parentRefs`, `web.entry` and other new values from your values file, because the older chart refuses them.

## Update only the web app

New versions and their images are on the [web app’s release page](https://github.com/Waddleby/app-web/releases). An open tab offers the new version and keeps you signed in.

- **Compose**. Run `python3 deploy/web.py`, then `docker compose up -d web`. The script finds the newest version, checks its signature with the GitHub CLI and writes it to `.env`.
- **Kubernetes**. Copy the image from the release page, [check its signature](https://github.com/Waddleby/backend/blob/WADDLEBY_SOURCE_REV/deploy/releases.md#update-only-the-web-app), set `images.web` in your values file and run `helm upgrade` as usual.

To go back, choose the previous version, for example `python3 deploy/web.py 0.20.1`. Remove `WADDLEBY_WEB_IMAGE` or `images.web` when you update the server, which brings a web app that was tested with it. The web app works with the last two server releases. If versions are too far apart, it tells you which one to update.
