---
title: Helm integrations and limits
---

Start with [the chart and credentials](/docs/helm/#fresh-credentials-and-installation) for your release. Review the [network policies](/docs/helm-network/) before granting outbound access.

## Optional integrations

:::web
Apps at Google and Slack, keys, models, calls, push notifications, screening and background work are in the web app under [**Settings → Server**](/docs/settings-guide/#settings--server). The chart only decides what the pods may reach.

| Value | Default | For |
| --- | --- | --- |
| `network.gatewayHTTPS` | true | Connected apps, remote MCP servers and screening |
| `network.apiHTTPS` | true | Calls and push notifications |
| `network.homeAssistant.cidr`, `port` | None | Home Assistant on a private address, as a single `/32` |
| `network.triage.cidr`, `port` | None | A screening model on your own server, as a single `/32` |
| `connectors.github` and so on | true | Set one to `false` to hide it |

Register `/oauth/google/callback` and `/oauth/slack/callback` below `web.origin`. The settings page shows both addresses in full.

**Values from earlier charts** such as `models`, `voice`, `push`, `triage` and `usage` are taken over by the first start and then ignored. The notes after the upgrade list the ones to delete.
:::

::::env
- **Combined chart**. Enable `network.apiHTTPS` for cloud connectors, public MCP endpoints, voice or push. The API receives the corresponding Secret keys.
- **Separate gateway chart**. Enable `network.gatewayHTTPS` for cloud connectors or public MCP endpoints and `network.apiHTTPS` for voice or push. Connector keys go to the gateway.

Add the keys below to the existing Secret before installation or upgrade.

:::plan
| Feature | Values | Additional Secret keys |
| --- | --- | --- |
| Google | `connectors.google: true`. Register `/oauth/google/callback` below `web.origin` | `google_oauth` containing the OAuth client JSON |
| Meet events | Google plus `connectors.meetTopic` and `connectors.meetSubscription` | `google_pubsub` containing the service account JSON |
| Slack | `connectors.slack: true`. Register `/oauth/slack/callback` below `web.origin` | `slack_client_id`, `slack_client_secret` and optionally `slack_app_token` |
| [GitHub](/docs/github/), [Linear](/docs/linear/) and [Notion](/docs/notion/) | `connectors.github`, `connectors.linear`, `connectors.notion` | None. Add tokens or sign in later under Settings |
| Home Assistant | `connectors.homeassistant`. For a server on a private address, also `network.homeAssistant.cidr` as a single `/32` and `network.homeAssistant.port` | None |
| Calls | `voice: true` | `live_voice_api_key` |
| APNs | `push.topic`, `push.keyID`, `push.sandbox`, and `push.team` if it differs from `connectors.apple.team` | `apns_key` |
| [Screening](/docs/settings-guide/#screen-routine-changes) with OpenAI Decisions | `triage: shadow` or `filter` | `decisions_api_key`, projected only into triage |
| Screening with another provider or your own server | Also `triageProvider.endpoint` and `triageProvider.model`. For a private address also `network.triage.cidr` and `port` | Optionally `triage_api_key`, projected only into triage instead of `decisions_api_key` |
:::

:::codex
| Feature | Values | Additional Secret keys |
| --- | --- | --- |
| Google | `connectors.googleRedirectURI` | `google_oauth` containing the OAuth client JSON |
| Meet events | Google plus `connectors.meetTopic` and `connectors.meetSubscription` | `google_pubsub` containing the service account JSON |
| Slack | `connectors.slackRedirectURI` | `slack_client_id`, `slack_client_secret` and optionally `slack_app_token` |
| [GitHub](/docs/github/), [Linear](/docs/linear/) and [Notion](/docs/notion/) | `connectors.github`, `connectors.linear`, `connectors.notion` | None. Add tokens or sign in later under Settings |
| Home Assistant | `connectors.homeassistant`. For a server on a private address, also `network.homeAssistant.cidr` as a single `/32` and `network.homeAssistant.port` | None |
| Calls | `voice: true` | `live_voice_api_key` |
| APNs | `push.topic`, `push.team`, `push.keyID`, `push.sandbox` | `apns_key` |
| Hosted triage | `triage: shadow` or `filter` | `decisions_api_key`, projected only into triage |
:::

Use the exact API key values, because newlines in environment variables are significant. Your provider may charge for screening and voice.
::::

When you rotate credentials, increase `secretRevision`. Updating a Secret doesn’t reset existing PostgreSQL login passwords, so coordinate password changes with the database administrator. If you change broker credentials, regenerate the matching NATS configuration.

## Usage settings

:::web
The switches for scheduled work, changes in connected apps and screening are under **Settings → Server**. They do not cap foreground chat, all model usage or provider charges. See [operating checks](/docs/readiness/).
:::

:::env
The API and worker use the same settings. Set them in your private values file before installing or upgrading.

| Setting | Default | Scope |
| --- | --- | --- |
| `usage.scheduledAI` | true | Scheduled AI work such as follow-ups, recurring tasks and research. Set false to pause it. Plain reminders still arrive. |
| `usage.connectorChecks` | true | Automatic checks when connected apps report changes. Set false to pause them. |
| `usage.triageMonthlyTokens` | 50000000 | Token allowance for screening, from 0 to 1000000000. Zero skips the scoring. |

Charts up to v0.1.0-beta.5 used `usage.dailyAIRuns` and `usage.dailyUpdates`. Remove both keys before upgrading, because the chart rejects unknown values. If `dailyAIRuns` was 0, set `scheduledAI: false` to keep that work paused.

These settings do not cap foreground chat, all model usage or provider charges. Keep `triage: local` and `voice: false` unless you intend to use those services. See [operating checks](/docs/readiness/).
:::
