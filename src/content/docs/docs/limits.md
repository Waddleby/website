---
title: Usage limits and retention
---

Use these settings for Docker Compose. For Kubernetes, [set the chart limits](/docs/helm-integrations/#usage-settings).

## Usage and privacy

After you enable an account, review Activity. Allow only the reads you need and require review before sending messages or making other external changes. Pause background processing before disconnecting a provider during maintenance.

:::web
- **Scheduled work** under **Settings → Server** pauses scheduled AI work such as follow-ups, recurring tasks and research. Simple reminders still arrive.
- **Changes in connected apps** there pauses automatic checks of your connected apps.
:::

:::env
- `WADDLEBY_SCHEDULED_AI=false` pauses scheduled AI work such as follow-ups, recurring tasks and research. Simple reminders still arrive.
- `WADDLEBY_CONNECTOR_CHECKS=false` pauses automatic checks of your connected apps.
- Neither has a daily quota. Pip decides what is worth a notification, and Activity shows how much ran today.
:::

- [Screening with a provider](/docs/settings-guide/#screen-routine-changes) has a separate monthly allowance, 50 million tokens by default. Once you use up the allowance, Waddleby skips the scoring. Your own server has no allowance. Ordinary inference may continue. By default, Waddleby groups updates locally.
- Voice, direct chats, research, onboarding and background memory work can use other provider allowances. Use provider-side spending controls where available. No single Waddleby setting limits all spending.

:::plan
### Upgrading from v0.1.0-beta.11 or earlier

If you used the generator, download a new bundle. Then delete these lines from `.env`. A value that asks for what Waddleby now always does only logs a warning. Any other value stops the start before the database changes.

| Removed setting | What happens now |
| --- | --- |
| `WADDLEBY_QUIET_HOURS` | 22:00 to 07:00 until you choose your own under **Settings → Your Day**. |
| `WADDLEBY_MCP_SERVERS` | Add the servers again under [**Connectors**](/docs/mcp/) and allow their tools. |
| `WADDLEBY_GOOGLE_REDIRECT_URI`, `WADDLEBY_SLACK_REDIRECT_URI` | The callbacks follow from your web address. They still work in this release if they match it. |
| `WADDLEBY_BUSY_UPDATES` | An update that matters can interrupt a reply or join the conversation as a quiet note. |
| `WADDLEBY_WAKE_PATTERNS` | Pip always learns which Home Assistant changes are familiar. |
| `WADDLEBY_INVESTIGATION_MODE` | Follow-up checks search your connected apps and never your messages. |
| `WADDLEBY_BOOKING_MODE` | Bookings are only compared for the report in Activity. |
| `WADDLEBY_PLAN_BACKGROUND` | Background work always runs on your ChatGPT plan. The two switches above and pausing in the app still stop it. |
| `WADDLEBY_MODELS_…_SPEED` | Calls and quick web questions use the priority tier. Nothing else does. |
| `WADDLEBY_LIVE_VOICE` | Calls are on while `WADDLEBY_LIVE_VOICE_API_KEY` is set. |
| `WADDLEBY_APNS_TEAM` | Now `WADDLEBY_APPLE_TEAM`. The old name still works. |
| `WADDLEBY_LAN_…` and `deploy/compose/lan.yaml` | Use [Caddy](/docs/server/#https-with-caddy) instead. It can issue its own certificate. |

With Helm, set `connectors.google` and `connectors.slack` to `true` instead of the two redirect values. If background work was off, the upgrade stops until you set `planBackground: true` to agree.
:::

### Upgrading from v0.1.0-beta.5 or earlier

These versions used `WADDLEBY_DAILY_AI_RUNS`, `WADDLEBY_DAILY_UPDATES` and `WADDLEBY_DAILY_CONNECTOR_RUNS`. Delete those lines from `.env`. If one was set to `0`, `prepare.py` stops and names the replacement, so paused work can’t restart unnoticed. On Kubernetes, remove `usage.dailyAIRuns` and `usage.dailyUpdates` from your values before upgrading.

## Retention periods

Treat chat logs, traces, exported files and backups as private. A running worker clears incomplete upload parts and temporary triage context after 24 hours, webhook receipts after seven days and missed-update and pattern records after 30 days. The content collector expires meeting-history records after 90 days.

These cleanup periods don’t apply to saved chat messages, documents or prior backups. Revoking access stops future use of that grant but leaves previously saved content in place.

## Recovery and monitoring

Back up the [database and content together](/docs/content/#paired-backup). Keep a separate encrypted copy of credentials, settings, broker state and provider registration. Before any upgrade, test the restore away from the active stack.

Check `docker compose stats --no-stream` and `docker compose ps -a` under normal load. Watch for rising memory, restarts, queue growth and failed migrations. Keep metrics listeners on the private metrics network. For Kubernetes use the [chart guide](/docs/helm-integrations/#usage-settings).
