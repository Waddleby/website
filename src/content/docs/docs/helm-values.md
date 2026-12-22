---
title: "Helm values"
---

Start with the [latest release chart](/docs/helm/). After [verification](/docs/releases/#verify-the-downloads), run this command in the extracted release directory to see all the defaults for your chart.

```sh
helm show values "../waddleby-${tag#v}.tgz"
```

## Image defaults

If your registry publishes both aliases, [download the latest image overrides](/assets/values.yaml). Save your own changes separately in `my-values.yaml`. Helm merges your overrides with the chart, so you can omit settings you want to inherit.

```yaml
images:
  chat: ghcr.io/waddleby/backend:latest
  agent: ghcr.io/waddleby/agent:latest
  pullPolicy: Always
```

Use the [image selection commands](/docs/helm/#choose-the-images) to check both tags against the verified chart. The public beta only has versioned tags, so it uses the chart’s matching images. A moving tag can point to a different image when a pod restarts. To reproduce an installation, use the verified archive and its image digests.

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
