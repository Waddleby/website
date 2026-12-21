---
title: Back up a workspace
---

Back up the PostgreSQL database and `content` volume at the same point in time. The database links each version to its files. Losing either half prevents a full restore. Start with [paired backup](#paired-backup) and test the result in [an isolated installation](/docs/restore/).

The examples use `shasum` to verify the files. For generated installations run `export COMPOSE_FILE=compose.waddleby.yaml` in each shell. Keep the project name and file selection consistent within each installation. For Kubernetes, follow [maintenance and recovery](/docs/helm-maintenance/#maintenance-and-recovery).

## Paired backup

Keep the same project name and Compose files throughout. Stop all writers, including optional services, for the duration of the two snapshots. Run these commands from the installation directory with a current Compose template. Record which services to resume before stopping.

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

For a routine backup, restart only the services previously running. **Skip this step during an upgrade.** If no services were running, leave the stack stopped.

```sh
if [ -s "$snapshot/services" ]; then
  docker compose up -d --no-build --wait $(cat "$snapshot/services")
fi
```

Protect both private archives together. Back up pairing secrets, credentials and operator configuration separately. A snapshot contains plaintext and may include retired files still awaiting cleanup. Use encrypted storage and apply your retention policy.
