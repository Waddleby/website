---
title: Test a restore
---

Test a [paired backup](/docs/content/) away from the live stack. Use `shasum` to check the files. For a generated installation, run `export COMPOSE_FILE=compose.waddleby.yaml` in each shell.

## Restore rehearsal

Use a separate, empty installation with the matching version, fresh volumes and the required local secrets. Keep external connectors and inference stopped. Use only your trusted archive.

From the isolated installation directory, run the commands below with an unused project name and the absolute path to your backup. They verify the checksums and use the migrator to initialize PostgreSQL and its logins. They then restore the dump into a new database, switch databases and restore the matching files. Keep writers stopped until the files are back in place.

```sh
set -eu
export COMPOSE_PROJECT_NAME=waddleby-restore-test
snapshot=/absolute/path/to/backup-directory
for file in workspace.dump content.tar SHA256SUMS; do
  test -s "$snapshot/$file" || { echo "Missing $snapshot/$file" >&2; exit 1; }
done
(cd "$snapshot" && shasum -a 256 -c SHA256SUMS)
docker compose up -d --wait postgres
docker compose run --rm -T --no-deps migrate
docker compose exec -T postgres createdb -U postgres -T template0 restored
docker compose exec -T postgres pg_restore -U postgres -d restored --no-owner --exit-on-error --single-transaction < "$snapshot/workspace.dump"
docker compose exec -T postgres psql -X -v ON_ERROR_STOP=1 -U postgres -d postgres <<'SQL'
ALTER DATABASE assistant RENAME TO bootstrap;
ALTER DATABASE restored RENAME TO assistant;
SQL
docker compose run --rm -T --no-deps archive -xf - < "$snapshot/content.tar"
docker compose run --rm -T --no-deps migrate
```

The final migration rechecks every referenced file, even at the current schema version. Stop if you see an error. Confirm owner identity, a scoped note, historical editions and a downloaded file before returning the installation to service.
