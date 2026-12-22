---
title: Back up a workspace
---

Back up the PostgreSQL database and `content` volume at the same point in time. The database links each version to its files, so you need both halves for a full restore. Start with [paired backup](#paired-backup) and test the result in [an isolated installation](/docs/restore/).

The examples use `shasum` to verify the files. For generated installations run `export COMPOSE_FILE=compose.waddleby.yaml` in each shell. Keep the project name and file selection consistent within each installation. For Kubernetes, follow [maintenance and recovery](/docs/helm-maintenance/#maintenance-and-recovery).

## Paired backup

Run these commands from the installation directory with a current Compose template. Keep the same project name and Compose files throughout. Record which services to resume, then stop all writers, including optional services, until both snapshots are complete.

```sh
set -eu
umask 077
snapshot="$PWD"/private/backup-$(date -u +%Y%m%dT%H%M%SZ)
mkdir "$snapshot"
printf 'Backup directory: %s\n' "$snapshot"
docker compose ps --services --filter status=running > "$snapshot/services"
docker compose stop
docker compose up -d --no-deps --wait postgres
docker compose run --rm -T --no-deps dump > "$snapshot/workspace.dump"
docker compose run --rm -T --no-deps archive > "$snapshot/content.tar"
(cd "$snapshot" && shasum -a 256 workspace.dump content.tar > SHA256SUMS)
```

The backup starts PostgreSQL to read the database, even if nothing was running before. After a routine backup, run this step to put everything back as it was. It restarts the services that were running, or stops PostgreSQL again if there were none.

**Skip this step during an upgrade.** The writers stay stopped and only PostgreSQL keeps running.

```sh
if [ -s "$snapshot/services" ]; then
  docker compose up -d --no-build --wait $(cat "$snapshot/services")
else
  docker compose stop postgres
fi
```

Protect both private archives together, and back up pairing secrets, credentials and operator configuration separately. Each snapshot contains plaintext and may include retired files still awaiting cleanup, so use encrypted storage and apply your retention policy.
