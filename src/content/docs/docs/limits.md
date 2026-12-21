---
title: Usage limits and retention
---

Use these settings for Docker Compose. For Kubernetes, [set the chart limits](/docs/helm-integrations/#usage-settings).

## Usage and privacy

Review Activity after enabling an account. Start with only the reads you need. Restrict sending and other external changes to reviewed actions. Pause background processing before disconnecting a provider during maintenance.

- `WADDLEBY_DAILY_AI_RUNS` defaults to 8 scheduled AI attempts per local day. Zero pauses scheduled inference. Simple reminders can still run.
- `WADDLEBY_DAILY_UPDATES` defaults to 3 discretionary immediate notifications. This controls interruptions, not inference costs.
- `WADDLEBY_DAILY_CONNECTOR_RUNS` accepts 0 to pause automatic connector wakes or -1 for uncapped wakes. Older positive settings behave as unlimited in the runtime. The installer flags those settings so you can choose explicitly.
- Hosted screening has a separate `WADDLEBY_TRIAGE_MONTHLY_TOKENS` allowance, defaulting to 50000000. Exhaustion skips hosted scoring. Ordinary inference may continue. Local grouping is the default.
- Voice, direct chats, research, onboarding and background memory work can use other provider allowances. Use provider-side spending controls where available. No single Waddleby setting limits all spending.

## Retention periods

Treat chat logs, traces, exported files and backups as private. A running worker clears incomplete upload parts and temporary triage context after 24 hours, webhook receipts after seven days and missed-update and pattern records after 30 days. The content collector expires meeting-history records after 90 days. These are separate from saved chat messages, documents and prior backups. Revoking access stops future use of that grant but does not remove previously saved content.

## Recovery and monitoring

Back up the [database and content together](/docs/content/#paired-backup). Keep a separate encrypted copy of credentials, settings, broker state and provider registration. Verify restoration away from the active stack before any upgrade.

Check `docker compose stats --no-stream` and `docker compose ps -a` under normal load. Watch for rising memory, restarts, queue growth and failed migrations. Keep metrics listeners on the private metrics network. For Kubernetes use the [chart guide](/docs/helm-integrations/#usage-settings).
