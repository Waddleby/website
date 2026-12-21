---
title: Move to a separate gateway
---

[Check your installation](/docs/readiness/#identify-your-installation) before migrating. For a generated stack, run `export COMPOSE_FILE=compose.waddleby.yaml` in each shell.

## Upgrading from a combined API and gateway

Use this procedure only when moving to a version with a separate gateway. For a routine upgrade, follow [Backups & upgrades](/docs/operations/). The separate gateway requires a newer build than v0.1.0-beta.1. For Kubernetes follow the [chart upgrade guide](/docs/helm-maintenance/). For Compose, keep the same project, private directory, volumes and app selection.

1. Let in-flight actions finish. Stop application writers using the old Compose files during the [paired backup](/docs/content/#paired-backup). Skip its final restart. Preserve `web_access`, `web_mcp` and all account volumes.
2. Install the matching source or release files. Regenerate any downloaded Compose configuration. Run `python3 deploy/prepare.py` without `--apps` to retain selections, add `bus_gateway` and refresh the broker permissions. In custom overlays move connector variables, secrets and account mounts to `gateway`. Keep push, voice and device credentials on `chat`.
3. Run `docker compose config --quiet`, then `docker compose up -d --wait --force-recreate nats` and `docker compose up -d --wait` (add `--build` for source). Keep the old combined service stopped throughout.
4. Check `docker compose ps` and open Settings → Connectors. The API health check alone cannot tell you whether the gateway restored its journal. Verify any unconfirmed actions with the provider before retrying. Callback addresses and paired devices stay the same.
