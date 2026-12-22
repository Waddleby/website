---
title: Read Prometheus metrics
---

[Set up scraping](/docs/metrics/) and confirm each target is reachable. Compare failure rates with the service logs to identify the affected stage.

## Interpret the signals

- `waddleby_operations_total{operation,outcome}` records service operations. HTTP labels identify route families. Rejected handshakes count under `http_socket`, while upgraded connections count under `socket` when they close, separately from HTTP latency and socket request outcomes. A retried send can make several requests but only one `chat_send` insertion. The worker's interactive, background and incident counts describe finished processing, including failed work. Check `turn` and `settlement` for execution and commit outcomes. The `event` counter records one result per batch. A failure takes precedence over a retry, and a retry takes precedence over a deferred investigation.
- `waddleby_operations_in_flight` and `waddleby_operation_duration_seconds` cover timed stages. Socket time is the authenticated session lifetime. Independent stages overlap, so do not add their times.
- `poll` counts per-route checkpoints and delays. `deferred` means another page is due and `rate_limit` means the provider asked to wait. `poll_cycle` reports failures before route checks start. `triage_rpc` tracks decision calls even when the worker falls back to normal processing.
- `recovery_lookup` records broker lookup errors. A missing result is normal while a job is running. `recovery/recovered` counts a committed recovery of a stored result. Check `event` or `settlement` for the outcome of applying it, which can still fail or be discarded.
- `waddleby_slots{lane}` shows configured capacity, reserved headroom and active worker reservations. Reserved capacity is part of the total.
- `waddleby_model_tokens_total{kind}` counts provider-reported usage at the agent. Input already includes cached tokens, so don’t add all the kinds together. The count excludes missing reports. `waddleby_model_first_event_seconds` and `waddleby_model_retries_total` measure provider behavior.
- `waddleby_db_connections{state}` and `waddleby_db_wait_seconds_total` show pool pressure. `waddleby_nats_reconnects_total` counts reconnects since process startup. Go and process collectors provide memory, goroutine and restart signals.

The worker initializes failure counters at zero. To calculate a rate, Prometheus needs a sample from before the failure. Check the logs too, since startup errors can happen before the first scrape. To find the worker operations with the highest failure rate per second, use this query.

```text
sum by (operation, outcome) (rate(waddleby_operations_total{job="waddleby-worker",outcome=~"error|failed|timeout|commit_failed"}[5m]))
```

## Gateway

On installations with a separate gateway, the service counts tool requests in `waddleby_gateway_requests_total{operation,outcome}`. Keep the gateway and worker jobs separate. A successful worker `rpc` means a reply arrived. The request may still be pending and need approval.

`waddleby_gateway_provider_attempts_total{service,outcome}` counts provider dispatches and discovery. One operation can make multiple HTTP calls. Check `waddleby_gateway_in_flight` and `waddleby_gateway_transport_errors_total{reason}` for saturation or lost replies.

This query gives the 95th percentile of gateway call time in seconds.

```text
histogram_quantile(0.95, sum by (le) (
  rate(waddleby_gateway_duration_seconds_bucket{job="waddleby-gateway",operation="call"}[5m])
))
```

Check `waddleby_gateway_review_outcomes_total{state=~"unconfirmed|recovered"}` and the uncertainty warnings before retrying any external action. A recovered action may have run before a restart. Startup recovery can precede the first scrape, so an increase over a time window can miss it. All counters reset on restart.
