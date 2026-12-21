---
title: "Install the latest release"
---

The latest [Waddleby release](https://github.com/Waddleby/backend/releases/tag/WADDLEBY_RELEASE_TAG) includes the web client and Codex. Use Docker Compose on a Linux AMD64 or ARM64 server, or install the packaged Helm chart. Both use the same backend and agent images.

The image names for the latest channel are `ghcr.io/waddleby/backend:latest` and `ghcr.io/waddleby/agent:latest`. The public beta publishes versioned tags only. The Compose installer requires digests and pulls the pair from the latest verified archive. Leave those references intact. For a custom build, use [the source guide](/docs/source/).

## Verify the downloads

Use the GitHub CLI, Docker Compose v2.24.4 or newer, Python 3 and a SHA-256 checker. Sign in to the GitHub CLI first. These commands select the latest stable release, or the latest preview while there is no stable release. Keep this shell open for the remaining steps. Use a fresh directory for each download.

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

Stop if verification fails. The signed checksum file covers both archives and all four platform-specific SPDX inventories. To verify a registry artifact, copy its complete digest reference from the release notes and use `gh attestation verify oci://ghcr.io/waddleby/backend@sha256:… --repo Waddleby/backend`. Substitute the agent or chart path and its digest as needed.

## Docker Compose

Continue in the extracted directory. Choose [local access](/docs/#on-the-docker-host) or [HTTPS](/docs/server/#https-with-caddy). Both use `python3 deploy/install.py`. The installer pulls the verified images and prompts for Codex sign-in. Keep the original directory, project name and overlays for upgrades.

## Kubernetes

Continue with the [Helm guide](/docs/helm/). Keep the verified chart beside the extracted folder. The [Helm OCI format](https://helm.sh/docs/v3/topics/registries/) requires a semantic version. The command uses the latest verified release tag without its leading `v`. To fetch the same chart from GHCR in a separate directory, use the following command and compare the download to the verified archive.

```sh
helm pull oci://ghcr.io/waddleby/charts/waddleby --version "${tag#v}"
```

## Upgrade and rollback

1. Read the release notes and [migration requirements](https://github.com/Waddleby/backend/blob/WADDLEBY_RELEASE_TAG/deploy/README.md). Download and verify the next version in a separate directory. Keep the previous archives, configuration and image digests. Schedule downtime.
2. Stop writers. For Compose, use the [paired backup procedure](/docs/content/#paired-backup) and leave writers stopped by omitting its final restart. Preserve PostgreSQL, content, broker state, credentials, custom skills, provider registration and settings volumes together. Rehearse restoration in isolation.
3. For Compose, keep the same project name and storage. Transfer your protected `private/`, `.env`, local skills and any required overrides into the new directory with their original permissions. Review relative paths and make sure overrides do not replace the pinned images. Run `python3 deploy/prepare.py`, `docker compose config --images`, `docker compose pull` and `docker compose up -d --no-build --wait`. Do not run two versions against the same workspace.
4. For Kubernetes, use [maintenance mode](/docs/helm-maintenance/#maintenance-and-recovery) on the installed chart before backup. Upgrade using the verified new archive, the same release name and namespace, reviewed values and `--wait --wait-for-jobs`.
5. Verify migration completion, readiness, sign-in and an existing attachment before resuming traffic. If a migration ran or its status is unclear, stop writers and restore the matching pre-upgrade data and configuration before starting the previous version. Reverting images or running `helm rollback` alone cannot reverse data migrations. A restore discards writes since the snapshot.
