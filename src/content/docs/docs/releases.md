---
title: "Install the latest release"
---

The latest [Waddleby release](https://github.com/Waddleby/backend/releases/tag/WADDLEBY_RELEASE_TAG) includes the web client. You can run it with Docker Compose on a Linux AMD64 or ARM64 server, or install the packaged Helm chart. Both options use the same backend and agent images.

The image names for the latest channel are `ghcr.io/waddleby/backend:latest` and `ghcr.io/waddleby/agent:latest`, though the public beta publishes versioned tags only. The Compose installer requires digests and pulls both images from the latest verified archive. Leave those references intact. For a custom build, follow [the source guide](/docs/source/).

## Verify the downloads

Before starting, make sure you have the GitHub CLI (signed in), Docker Compose v2.24.4 or newer, Python 3 and a SHA-256 checker. These commands select the latest stable release, or the latest preview if there's no stable release. Use a fresh directory for each download and keep this shell open for the remaining steps.

```sh
set -eu
tag=WADDLEBY_RELEASE_TAG
repo=Waddleby/backend
mkdir "downloads-$tag"
cd "downloads-$tag"
gh release download "$tag" --repo "$repo"
gh attestation verify SHA256SUMS --repo "$repo" \
  --signer-workflow "$repo/.github/workflows/release.yml" --source-ref "refs/tags/$tag"
sha256sum --check SHA256SUMS
tar -xzf "waddleby-$tag.tar.gz"
cd "waddleby-$tag"
```

Stop if verification fails. The signed checksum file covers both archives and all four platform-specific SPDX inventories. To verify a registry artifact, copy its complete digest reference from the release notes and run `gh attestation verify oci://ghcr.io/waddleby/backend@sha256:… --repo Waddleby/backend`, substituting the agent or chart path and its digest as needed.

## Docker Compose

:::plan
Stay in the extracted directory and choose either [local access](/docs/#on-the-docker-host) or [HTTPS](/docs/server/#https-with-caddy). Both use `python3 deploy/install.py`, which pulls the verified images. [Connect ChatGPT](/docs/codex/#sign-in) afterwards. Keep the original directory, project name and overlays, as you'll need them for upgrades.
:::

:::codex
Stay in the extracted directory and choose either [local access](/docs/#on-the-docker-host) or [HTTPS](/docs/server/#https-with-caddy). Both use `python3 deploy/install.py`, which pulls the verified images and prompts for Codex sign-in. Keep the original directory, project name and overlays, as you'll need them for upgrades.
:::

## Kubernetes

Continue with the [Helm guide](/docs/helm/) and keep the verified chart beside the extracted folder. Because the [Helm OCI format](https://helm.sh/docs/v3/topics/registries/) requires a semantic version, this command uses the latest verified release tag without its leading `v`. To fetch the same chart from GHCR, run this command in a separate directory. Compare the download with the verified archive.

```sh
helm pull oci://ghcr.io/waddleby/charts/waddleby --version "${tag#v}"
```

## Upgrade and rollback

:::plan
**Coming from v0.1.0-beta.11 or earlier?** Several settings are gone. If your `.env` or values still ask for something that no longer exists, the start stops before the database changes and names the setting. See [removed settings](/docs/limits/#upgrading-from-v010-beta11-or-earlier) first. Afterwards, [connect ChatGPT](/docs/codex/#sign-in) once.
:::

1. Read the release notes and [migration requirements](https://github.com/Waddleby/backend/blob/WADDLEBY_RELEASE_TAG/deploy/README.md). Download and verify the next version in a separate directory. Keep the previous archives, configuration and image digests, then schedule downtime.
2. Stop writers. For Compose, follow the [paired backup procedure](/docs/content/#paired-backup) and omit its final restart so writers stay stopped. Preserve PostgreSQL, content, broker state, credentials, custom skills, provider registration and settings volumes together, and rehearse restoring them in isolation.
3. For Compose, keep the same project name and storage. Transfer your protected `private/`, `.env`, local skills and any required overrides into the new directory with their original permissions. Review relative paths and confirm overrides don't replace the pinned images. Then run `python3 deploy/prepare.py`, `docker compose config --images`, `docker compose pull` and `docker compose up -d --no-build --wait`. Don't run two versions against the same workspace.
4. For Kubernetes, turn on [maintenance mode](/docs/helm-maintenance/#maintenance-and-recovery) on the installed chart before backing up. Upgrade with the verified new archive, the same release name and namespace, reviewed values and `--wait --wait-for-jobs`.
5. Confirm that migrations finished, the readiness check passes, sign-in works and an existing attachment loads before resuming traffic. If a migration ran or its status is unclear, stop writers and restore the matching pre-upgrade data and configuration before starting the previous version. Reverting images or running `helm rollback` alone can't reverse data migrations, and a restore discards any writes made since the snapshot.
