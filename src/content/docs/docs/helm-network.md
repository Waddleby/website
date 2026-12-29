---
title: Kubernetes networking
---

Review network access before [installing the chart](/docs/helm/). Set `chart` to the verified chart archive and put overrides in `my-values.yaml`.

## Network boundaries

Check `helm show values "$chart"` for `network.gatewayHTTPS`. When that key is absent, the API handles connector traffic and there is no gateway pod.

Each release blocks ingress and egress by default. Matching policies allow only the paths below.

| Source | Destinations |
| --- | --- |
| API | PostgreSQL, NATS and DNS. Optional public HTTPS |
| Separate gateway, when present | NATS and DNS. Optional public HTTPS for connectors |
| Worker | PostgreSQL, NATS and DNS |
| Migrator | PostgreSQL and DNS |
| Agent | NATS, DNS and optional public HTTPS, enabled by default |
| Hosted triage | NATS, DNS and public HTTPS |
| PostgreSQL and NATS | No initiated connections |

The DNS rule selects CoreDNS by namespace and pod labels. For node-local caching set `network.dnsCIDR` to the resolver's IPv4 /32. Public HTTPS excludes private, loopback, link-local, shared carrier and other special ranges. Add publicly routed cluster and organization ranges to `network.excludeCIDRs`.

Standard policies can’t restrict HTTPS by hostname. If you need domain restrictions, enforce them in your CNI or egress gateway. Check how your CNI handles translated addresses and node traffic. Other policies can grant additional access.

## Allow a private proxy

Use an existing **private** TLS proxy for LAN or VPN access. Forward the original host and WebSocket upgrades. Block public sources and the loopback-only `/auth/` callback at the proxy.

:::joined
Send everything to `wb-pip-api:8080` in the release namespace.
:::

:::split
Send everything to `wb-pip-entry:8080` in the release namespace. This small Caddy passes pages to the web app and the rest to the API.

With the [Gateway API](https://gateway-api.sigs.k8s.io/), name your gateway instead. The chart then adds a route that does the split, and a page if the web app is down.

```yaml
web:
  origin: https://assistant.example.org
  parentRefs: [{name: private, namespace: gateways}]
  # The namespace and labels of the gateway’s pods. Without them the network policies block it.
  proxyNamespace: gateways
  proxyLabels: {app: private-gateway}
```

Cilium’s own gateway has no pods to name. Write the route yourself there, and allow the `ingress` entity to the API and the `entry` in a CiliumNetworkPolicy.
:::

Only allow a trusted collector to scrape metrics. The example enables scraping for that collector.

```yaml
web:
  origin: https://assistant.example.org
  proxyNamespace: private-ingress
  proxyLabels: {app: private-proxy}
metrics:
  enabled: true
  namespace: monitoring
  podLabels: {app: vmagent}
```

## Verify access

Metrics require private IPv4 pod addresses. Use the metrics ports of `wb-pip-api`, `wb-pip-worker`, `wb-pip-agent` and, when present, `wb-pip-gateway` and `wb-pip-triage`. Each uses port 9090 and path `/metrics`. Map them to the job names in the repository's [monitoring guide](/docs/metrics/).

Before opening access, test from both authorized and unrelated pods. Check that the selected peers can reach only their intended ports. Verify that a pod without matching labels cannot connect to PostgreSQL, NATS, the API or metrics. Repeat after changes to the CNI or namespace policies.
