---
title: Helm integrations and limits
---

Start with [the chart and credentials](/docs/helm/#fresh-credentials-and-installation) for your release. Review the [network policies](/docs/helm-network/) before granting outbound access.

## Optional integrations

- **Combined chart** — enable `network.apiHTTPS` for cloud connectors, public MCP endpoints, voice or push. The API receives the corresponding Secret keys.
- **Separate gateway chart** — enable `network.gatewayHTTPS` for cloud connectors or public MCP endpoints and `network.apiHTTPS` for voice or push. Connector keys go to the gateway.

Add the keys below to the existing Secret before installation or upgrade.

| Feature | Values | Additional Secret keys |
| --- | --- | --- |
| Google | `connectors.googleRedirectURI` | `google_oauth` containing the OAuth client JSON |
| Meet events | Google plus `connectors.meetTopic` and `connectors.meetSubscription` | `google_pubsub` containing the service account JSON |
| Slack | `connectors.slackRedirectURI` | `slack_client_id`, `slack_client_secret` and optionally `slack_app_token` |
| GitHub, Linear and Notion | Corresponding flag under `connectors` | None |
| Calls | `voice: true` | `live_voice_api_key` |
| APNs | `push.topic`, `push.team`, `push.keyID`, `push.sandbox` | `apns_key` |
| Hosted triage | `triage: shadow` or `filter` | `decisions_api_key`, projected only into triage |

Newlines in API key environment variables are significant. Use the exact values. Hosted triage and voice may incur provider charges. Bump `secretRevision` on rotation. Changing a Secret does not reset existing PostgreSQL login passwords. Coordinate those changes with the database administrator and regenerate matching NATS configuration when changing broker credentials.

## Usage settings

The API and worker use the same local day and limits. Set these in your private values file before installation or upgrade.

| Setting | Default | Scope |
| --- | --- | --- |
| `usage.dailyAIRuns` | 8 | Scheduled AI work, from 0 to 1000. Zero pauses scheduled inference. |
| `usage.dailyUpdates` | 3 | Discretionary immediate notifications, from 0 to 1000. |
| `usage.connectorChecks` | true | Automatic connector wakes are uncapped when enabled. Set false to pause them. |
| `usage.triageMonthlyTokens` | 50000000 | Token allowance for hosted screening, from 0 to 1000000000. Zero skips hosted scoring. |

These settings do not cap foreground chat, all model usage or provider charges. Keep `triage: local` and `voice: false` unless you intend to use those services. See [operating checks](/docs/readiness/).
