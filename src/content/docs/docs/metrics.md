---
title: Logs and metrics setup
---

Check [your installation layout](/docs/readiness/#identify-your-installation) first. The combined beta runs connectors in `chat`. Only installations with a separate gateway have a `gateway` target. Services log JSON to stderr. The CLI keeps its normal output, including the one-time enrollment password on stdout. Treat container logs as private. Operational warnings classify failures without printing raw driver errors, tool payloads, URLs or account identifiers. Repeated service warnings are limited by operation and reason. Counters still record every failure.

## Enable scraping

Each process has its own Prometheus registry. The metrics listener is disabled by default. Only `GET /metrics` is available on that listener. Scraping reads in-process counters, Go runtime data and local client statistics. It makes no database, broker or provider requests.

Add `deploy/compose/metrics.yaml` from your installed version to the existing Compose file list. For optional hosted or self-hosted scoring, also include `deploy/compose/metrics-triage.yaml`. Keep your project name, volumes and overlays. Keep Caddy last. Recreate the affected services using that file list.

The overlay needs Docker Compose with `interface_name` support. It binds each listener only to the dedicated internal `metrics0` interface. No scrape ports are published to the host. This also works for the worker, which must stay on internal networks. Give only trusted scrapers access to the monitoring network. The endpoint has no authentication, and a network peer can reach any other listeners bound to all interfaces.

For example, if the Compose project is named `assistant`, attach your existing Prometheus, VictoriaMetrics or vmagent container to `assistant_metrics` as an external network. Keep its normal network as well. Configure these jobs in Prometheus or the file selected by VictoriaMetrics' `-promscrape.config`. Remove the triage job when that service is absent.

```yaml
global:
  scrape_interval: 30s
scrape_configs:
  - job_name: waddleby-chat
    static_configs:
      - targets: ['chat:9091']
  - job_name: waddleby-worker
    static_configs:
      - targets: ['worker:9092']
  - job_name: waddleby-agent
    static_configs:
      - targets: ['agent:9093']
  - job_name: waddleby-triage
    static_configs:
      - targets: ['triage:9094']
```

Only for a separate gateway, append this job under `scrape_configs`.

```yaml
  - job_name: waddleby-gateway
    static_configs:
      - targets: ['gateway:9095']
```

For standalone processes use `--metrics-addr 127.0.0.1:9091` or `WADDLEBY_METRICS_ADDR` with a distinct loopback port per role. Private IPs also work on trusted networks. Public IPs and wildcard binds are rejected.

Check targets with `up{job=~"waddleby-.*"}`. A value of 1 means the scraper reached that process. Check `waddleby_nats_connected` and the service readiness probes separately.

Once the targets are reachable, [check failure rates and gateway latency](/docs/metric-signals/).
