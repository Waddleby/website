---
title: Usage limits and retention
---

Use these settings for Docker Compose. For Kubernetes, [set the chart limits](/docs/helm-integrations/#usage-settings).

## Usage and privacy

After you enable an account, review Activity. Allow only the reads you need and require review before sending messages or making other external changes. Pause background processing before disconnecting a provider during maintenance.

- `WADDLEBY_SCHEDULED_AI=false` pauses scheduled AI work such as follow-ups, recurring tasks and research. Simple reminders still arrive.
- `WADDLEBY_CONNECTOR_CHECKS=false` pauses automatic checks of your connected apps.
- Neither has a daily quota. Pip decides what is worth a notification, and Activity shows how much ran today.
- Hosted screening has a separate `WADDLEBY_TRIAGE_MONTHLY_TOKENS` allowance, defaulting to 50000000. Once you use up the allowance, Waddleby skips hosted scoring. Ordinary inference may continue. By default, Waddleby groups updates locally.
- Voice, direct chats, research, onboarding and background memory work can use other provider allowances. Use provider-side spending controls where available. No single Waddleby setting limits all spending.

### Upgrading from v0.1.0-beta.5 or earlier

These versions used `WADDLEBY_DAILY_AI_RUNS`, `WADDLEBY_DAILY_UPDATES` and `WADDLEBY_DAILY_CONNECTOR_RUNS`. Delete those lines from `.env`. If one was set to `0`, `prepare.py` stops and names the replacement, so paused work can’t restart unnoticed. On Kubernetes, remove `usage.dailyAIRuns` and `usage.dailyUpdates` from your values before upgrading.

## Retention periods

Treat chat logs, traces, exported files and backups as private. A running worker clears incomplete upload parts and temporary triage context after 24 hours, webhook receipts after seven days and missed-update and pattern records after 30 days. The content collector expires meeting-history records after 90 days.

These cleanup periods don’t apply to saved chat messages, documents or prior backups. Revoking access stops future use of that grant but leaves previously saved content in place.

## Recovery and monitoring

Back up the [database and content together](/docs/content/#paired-backup). Keep a separate encrypted copy of credentials, settings, broker state and provider registration. Before any upgrade, test the restore away from the active stack.

Check `docker compose stats --no-stream` and `docker compose ps -a` under normal load. Watch for rising memory, restarts, queue growth and failed migrations. Keep metrics listeners on the private metrics network. For Kubernetes use the [chart guide](/docs/helm-integrations/#usage-settings).
