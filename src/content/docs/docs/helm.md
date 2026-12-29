---
title: Install with Helm
---

Install one workspace per namespace. The chart runs the API, worker, agent, PostgreSQL, NATS and a migration Job. It doesn’t create a public endpoint unless you [name a gateway](/docs/helm-network/#allow-a-private-proxy). Plan for downtime during upgrades.

[Download and verify the latest release](/docs/releases/#verify-the-downloads). Stay in the same shell and run the commands below in the extracted directory. You’ll find the chart archive one directory above it.

The `v0.1.0-beta.1` chart ran connector work in the API. To upgrade from it, follow [Kubernetes maintenance](/docs/helm-maintenance/) and update your Secret first.

## Before installation

- Use Helm 3, Kubernetes 1.30 or newer, and an IPv4 cluster with a CNI enforcing both directions of [NetworkPolicy](https://kubernetes.io/docs/concepts/services-networking/network-policies/). Use dedicated, trusted nodes or encrypted pod networking. The PostgreSQL and NATS connections inside this deployment use authentication without TLS. Policies alone do not encrypt traffic.
- Use encrypted persistent storage with POSIX permissions, atomic rename, file locking, fsync and fsGroup support. The API, worker and migration Job share the content volume, which defaults to ReadWriteMany. Select a compatible class in `storage.content.className`. ReadWriteOnce for content works only if all three workloads can mount on the same node. Use a single-node cluster for that setting. The other four claims default to ReadWriteOnce.
- Restrict namespace administration, pod creation and labeling, port forwarding, exec, log access and Secret reads to trusted operators. Enable [Secret encryption at rest](https://kubernetes.io/docs/concepts/security/secrets-good-practices/). The API logs a temporary enrollment password on a fresh installation. Keep bootstrap logs out of shared collectors.

Check your kubectl context before creating the namespace. If you opened a new shell, restore the `tag` variable from the release you downloaded.

```sh
chart="../waddleby-${tag#v}.tgz"
helm show chart "$chart"
kubectl create namespace waddleby
kubectl label namespace waddleby pod-security.kubernetes.io/enforce=restricted
```

## Fresh credentials and installation

Generate credentials once in a protected staging directory outside the checkout. The credential script produces independent service passwords and the NATS permissions that match them. Store an encrypted copy of the generated directory in your secret manager, then remove the staging copy. Never import an entire installation's private directory into a Secret.

```sh
set -eu
umask 077
work=$(mktemp -d)
mkdir "$work/deploy"
cp deploy/prepare.py "$work/deploy/"
python3 "$work/deploy/prepare.py"
kubectl -n waddleby create secret generic waddleby-credentials --from-file="$work/private"
```

### Choose the images

For a fresh install, create `my-values.yaml` with the following commands. They prefer the **latest** backend and agent when both tags point to the release you verified. If either tag is unavailable, differs from the chart or cannot be checked with Docker Buildx, Helm uses the chart’s matching image digests. The public beta uses this fallback. The commands leave an existing values file untouched.

```sh
waddleby_image_matches_chart() {
  digest=$(docker buildx imagetools inspect "${1}:latest" --format '{{.Manifest.Digest}}' 2>/dev/null) || return 1
  [ -n "$digest" ] || return 1
  helm show values "$chart" | grep -Fq "$1@$digest"
}
(
  set -C
  if waddleby_image_matches_chart ghcr.io/waddleby/backend && waddleby_image_matches_chart ghcr.io/waddleby/agent; then
    cat > my-values.yaml <<'YAML'
images:
  chat: ghcr.io/waddleby/backend:latest
  agent: ghcr.io/waddleby/agent:latest
  pullPolicy: Always
YAML
  else
    echo '{}' > my-values.yaml
  fi
)
```

Review [storage settings](/docs/helm-values/), [network policies](/docs/helm-network/) and [integration secrets and limits](/docs/helm-integrations/) before installing. A moving tag can change when a pod restarts. To stay on the verified digests, omit the `images` block. Keep credentials in the Secret and save the values file for maintenance.

### Install the chart

```sh
helm lint --strict "$chart" -f my-values.yaml
helm install pip "$chart" -n waddleby -f my-values.yaml --wait --wait-for-jobs --timeout 20m
kubectl -n waddleby get pods,jobs,pvc,networkpolicies
kubectl -n waddleby logs deployment/wb-pip-api
```

:::joined
```sh
kubectl -n waddleby port-forward --address 127.0.0.1 service/wb-pip-api 8080:8080
```
:::

:::split
```sh
kubectl -n waddleby port-forward --address 127.0.0.1 service/wb-pip-entry 8080:8080
```
:::

:::plan
Open http://127.0.0.1:8080 and replace the temporary password. Connect ChatGPT at the same loopback address. The plan covers chats and background work, such as scheduled work, connected events and research. [Usage settings](/docs/helm-integrations/#usage-settings) turn parts of it off. The agent keeps the connection on its own claim.
:::

:::codex
Open http://127.0.0.1:8080 and replace the temporary password. Use the same loopback address for ChatGPT plan login. By default, the plan connection covers interactive chats.

For background work, either authorize `planBackground: true` explicitly or sign Codex in with `kubectl -n waddleby exec -it deployment/wb-pip-agent -- /bin/codex login --device-auth`. The agent keeps credentials on its own claim. Set `provider: codex` for Codex only.
:::

The migration Job uses the backend's advisory lock, validates file references and provisions missing database roles. It retries while PostgreSQL starts. During initial provisioning, the API and worker can restart. They report ready only after checking the database and broker. Inspect the Job and pod events if installation times out. Do not regenerate credentials for an existing database.
