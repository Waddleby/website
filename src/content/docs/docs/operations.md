---
title: "Backups & upgrades"
---

Keep your original backend version, generated files and a tested backup together. Record the project name you used at setup.

## Check the running stack

Run `python3 deploy/install.py --status` from the backend directory. If you used the generator, first run `export COMPOSE_FILE=compose.waddleby.yaml`. Review [usage settings and retention](/docs/limits/#usage-and-privacy) before enabling automatic checks. Helm users can set [the same limits](/docs/helm-integrations/#usage-settings) in their values file.

## Before upgrading

:::caution[Back up two things together]
The database records which files belong to each revision. The separate `content` volume holds the actual bytes, including uploaded files, memory, personal skills and documents. A database dump alone cannot restore a workspace.
:::

For Compose, follow the [paired backup procedure](/docs/content/#paired-backup). Skip its final restart when upgrading. If you installed with the generator, run `export COMPOSE_FILE=compose.waddleby.yaml` from the backend directory before using the guide's Compose commands. Keep the project name unchanged. For Kubernetes, see [maintenance and recovery](/docs/helm-maintenance/#maintenance-and-recovery).

Protect the configuration, credentials, device pairings and account volumes separately. Encrypt the backups and [rehearse restoring them](/docs/restore/#restore-rehearsal) in an isolated installation before proceeding.

## Upgrade as a unit

If moving from a combined API to a separate gateway, use the [Compose migration steps](/docs/gateway-migration/#upgrading-from-a-combined-api-and-gateway) or [Helm migration steps](/docs/helm-maintenance/#moving-an-existing-release-to-a-separate-gateway) before starting the new services.

Read `deploy/README.md` in both the installed and target directories. Resolve pending approvals and check delivery receipts before stopping writers. Keep them stopped from the backup through migration.

- **Prebuilt Compose** — follow [release upgrade and rollback](/docs/releases/#upgrade-and-rollback). Keep the project name, private files, overlays and volumes. Use the new archive’s images.
- **Manual source** — use a clean checkout of the target revision with your original configuration and project name. Run `python3 deploy/prepare.py`, `docker compose config --quiet` and `docker compose up -d --build --wait`.
- **Generated source** — download the new bundle, [check out its matching revision](/docs/source/) and compare the files before replacing them. Preserve your port, app selection, project name and private files. Run `sh setup.sh` from that checkout. It checks one live reply.
- **Kubernetes** — follow [maintenance and recovery](/docs/helm-maintenance/#maintenance-and-recovery).

Confirm readiness, sign in, open an existing attachment and send a message before resuming automation.

If migration fails, keep the volumes intact and inspect the migration logs. An older binary may reject a newer database. To roll back, use your tested pre-upgrade backup and matching backend version.
