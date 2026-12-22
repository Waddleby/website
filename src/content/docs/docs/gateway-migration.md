---
title: Move to a separate gateway
---

[Check your installation](/docs/readiness/#identify-your-installation) before migrating. For a generated stack, run `export COMPOSE_FILE=compose.waddleby.yaml` in each shell.

## Upgrading from a combined API and gateway

Use this procedure when upgrading from v0.1.0-beta.1, which ran connectors inside the API. Later versions use a separate gateway. For a routine upgrade, follow [Backups & upgrades](/docs/operations/). If you use Kubernetes, follow the [chart upgrade guide](/docs/helm-maintenance/).

For Compose, keep the same project, private directory, volumes and app selection.

1. Wait for actions in progress to finish. Use the old Compose files to stop application writers during the [paired backup](/docs/content/#paired-backup) and skip the final restart. Preserve `web_access`, `web_mcp` and all account volumes.
2. Install the matching source or release files and regenerate any downloaded Compose configuration. Run `python3 deploy/prepare.py` without `--apps` to retain selections, add `bus_gateway` and refresh the broker permissions. In custom overlays move connector variables, secrets and account mounts to `gateway`. Keep push, voice and device credentials on `chat`.
3. Run `docker compose config --quiet`, then `docker compose up -d --wait --force-recreate nats` and `docker compose up -d --wait` (add `--build` for source). Keep the old combined service stopped throughout.
4. Check `docker compose ps` and open Settings → Connectors. The API health check alone cannot tell you whether the gateway restored its journal. Verify any unconfirmed actions with the provider before retrying. Callback addresses and paired devices stay the same.
