---
title: Helm upgrades and recovery
---

Use the release name, namespace and values from your installation. The examples assume release `pip` in namespace `waddleby`. Set `chart` to the archive for the currently installed version.

## Maintenance and recovery

1. Use the **currently installed** chart and values with `helm upgrade pip "$chart" -n waddleby -f my-values.yaml --set maintenance=true --wait`. Check that the application pods and any migration jobs have exited. Both data services stay online.
2. Back up the database and content at the same point. Include settings, agent registration, broker state and the original credentials in encrypted backups. Before changing the installation, test the restore in an isolated namespace.
3. If the new chart separates the gateway for the first time, [prepare the gateway credentials](#moving-an-existing-release-to-a-separate-gateway).
4. Upgrade to the new chart with the new image digests and `--set maintenance=false --wait --wait-for-jobs --timeout 20m`. Check that migration finished and the services are ready, then sign in and open an existing file. If migration fails, stop application writers and investigate before retrying. Helm rollback does not reverse database migrations.
5. Helm-created claims carry a keep annotation. After uninstall, reuse the retained claims via each `storage.<name>.existingClaim` and the matching Secret. Deleting the namespace may delete storage. Never point two live releases at the same data.

## Moving an existing release to a separate gateway

During [maintenance](#maintenance-and-recovery), stop the previous API and worker and verify your backup. Create a protected staging directory outside the checkout. Copy the original credentials into its `private/` subdirectory and run the new `deploy/prepare.py` in that staging directory.

Skip the command that creates a fresh Secret. Update the existing Secret with the new `bus_gateway` and matching `nats.conf`. Keep every other key. Increase `secretRevision` and update the [HTTPS settings](/docs/helm-integrations/#optional-integrations).

Keep the settings PVC. The API mounts its access directory and the gateway mounts the connector directories, so both pods must fit on the same node if you use ReadWriteOnce storage. After the upgrade, check that NATS restarted and the worker and gateway are ready before resuming use.
