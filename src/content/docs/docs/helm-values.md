---
title: "Helm values"
---

Start with the [latest release chart](/docs/helm/). To see all defaults for the chart you downloaded, run this in the extracted release directory after [verification](/docs/releases/#verify-the-downloads).

```sh
helm show values "../waddleby-${tag#v}.tgz"
```

## Image defaults

[Download the latest image overrides](/assets/values.yaml) for a registry that publishes both aliases. Save your own changes separately in `my-values.yaml`. Helm merges your overrides with the chart, so you can omit settings you want to inherit.

```yaml
images:
  chat: ghcr.io/waddleby/backend:latest
  agent: ghcr.io/waddleby/agent:latest
  pullPolicy: Always
```

Use the [image selection commands](/docs/helm/#choose-the-images) to check both tags against the verified chart. The public beta only has versioned tags, so it uses the chart’s matching images. A moving tag can change on pod restart. Use the verified archive and its image digests to reproduce an installation.

## Common overrides

| Goal | Setting |
| --- | --- |
| Use your existing Kubernetes Secret | `existingSecret` |
| Set the clock for briefs and daily limits | `timezone` (default `Europe/Zurich`) |
| Select shared storage | `storage.content.className` and `storage.content.accessMode` |
| Use a private proxy | `web.origin`, `web.proxyNamespace` and `web.proxyLabels` together |
| Limit background work | [Usage settings](/docs/helm-integrations/#usage-settings) |
| Enable a connected app | [Network and Secret requirements](/docs/helm-integrations/#optional-integrations) |

Keep credentials in the Secret. Review the rendered manifests before installing or upgrading.
