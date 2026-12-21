---
title: "Backups & upgrades"
---

Keep your original backend version, generated files and a tested backup together. Record the project name you used at setup.

## Check the running stack

Run `python3 deploy/install.py --status` from the backend directory. If you used the generator, first run `export COMPOSE_FILE=compose.waddleby.yaml`. Review [usage settings and retention](/docs/readiness/#usage-and-privacy) before enabling automatic checks. Helm users can set [the same limits](/docs/helm/#usage-settings) in their values file.

## Before upgrading

:::caution[Back up two things together]
The database records which files belong to each revision. The separate `content` volume holds the actual bytes, including uploaded files, memory, personal skills and documents. A database dump alone cannot restore a workspace.
:::

Follow the [paired backup procedure](/docs/content/#paired-backup). Stop writers while taking both snapshots. If you installed with the generator, run `export COMPOSE_FILE=compose.waddleby.yaml` from the backend directory before using the guide's Compose commands. Keep the project name unchanged. For Kubernetes, see [maintenance and recovery](/docs/helm/#maintenance-and-recovery).

Protect the configuration, credentials, device pairings and account volumes separately. Encrypt the backups and [rehearse restoring them](/docs/content/#restore-rehearsal) in an isolated installation before proceeding.

## Upgrade as a unit

Use the [upgrade notes for your installed revision](https://github.com/Waddleby/backend/blob/main/deploy/README.md). Preserve your original Compose project, overlays, and data volumes. Update the services together. Review pending approvals before stopping an integration and check its receipts before retrying an action.

Use a matching backend source and generator. Review the new files alongside the old ones, keeping the same project name, host directory, port and integrations. Run `sh setup.sh` to update services together. Verify readiness, send a message and check Activity before resuming automation.

If migration fails, keep the volumes intact and inspect the migration logs. An older binary may reject a newer database. To roll back, use your tested pre-upgrade backup and matching backend version.
