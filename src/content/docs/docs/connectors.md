---
title: "Connectors and permissions"
---

A connector links an account to your server. A tool lets Pip perform a specific task using that account. Start with the reads you need. [External changes need approval](/docs/approvals/) each time.

## Choose a service

| Service | What to set up |
| --- | --- |
| [Google Workspace](/docs/google/) | Gmail, Calendar, Contacts, Tasks, Drive, Docs, Sheets, Slides and Meet via OAuth |
| [Slack](/docs/slack/) | Workspace app and optional live messages |
| [GitHub](/docs/github/), [Linear](/docs/linear/), [Notion](/docs/notion/) | Account access and optional webhooks |
| [Home Assistant](/docs/home/) | Exposed devices and scheduled snapshots |
| [Discord](/docs/discord/) | Unofficial personal account access with risk of account termination |
| [Custom MCP servers](/docs/mcp/) | Tools from a trusted remote service |

## Manual installations

For a manual Compose install, run `python3 deploy/prepare.py --apps google slack` with the complete list of apps you want. Choose from `google`, `meet-events` (requires `google`), `slack`, `discord`, `github`, `linear`, `notion`, `homeassistant`, `push` and `voice`. Set up the required credentials before starting the services.

Add `private/apps.json` once to `COMPOSE_FILE` after `compose.yaml` and before `deploy/compose/caddy.yaml`. The file contains environment references and mounts for the selected apps. Running setup without `--apps` keeps your selection. Providing a new list replaces it.

If you used the [generator](/configure/), select the apps there instead. Your downloaded Compose file already includes them.

## Manage connectors and skills

In web Settings, open **Connectors**. Search connectors by service or account. Find procedures on the separate Skills page. Select a connected service for permissions. Open its ••• menu to edit the account or link another one. Gmail, Google Calendar and Google Drive each have their own sign-in, tool permissions and polling controls.

When learning is on, Pip can use consistent project links and corrections to associate an account with an area. You can also say “My Gmail account Studio is for work” or “Keep Studio Gmail unclassified” in Main Chat. Mention the exact label and service. Ask Pip to return to automatic classification at any time.

Open a personal skill to review its instructions and the conversation it belongs to. Edit, enable, pause or delete it here. Ask Pip to suggest a skill when you repeat a workflow. Built-in skills and guides installed by the server operator are read-only here. A skill cannot grant tool access.

## Choose an event source

[Discord](/docs/discord/) and [Slack](/docs/slack/) receive live events over outbound connections. The polling intervals below don’t apply to them.

Scheduled tasks can use allowed reads only when you turn on scheduled access for that account. A separate checkbox enables periodic checks. Calendar uses the Google Calendar API to check the next 48 hours on your primary calendar, Drive samples the 20 most recently modified files, GitHub checks notifications, Linear checks assigned issues and Home Assistant checks the current context when the server offers that tool. Notion supports optional webhooks. Generic MCP servers can be queried by scheduled tasks.

For Gmail, set **Search threads** to **Always allow** and enable scheduled reads. Automatic checks use the Gmail API with the same sign-in. Pip starts with new inbox arrivals and checks the sender and subject, leaving message bodies and attachments out of monitoring. Each reply counts separately. A message archived before the check may be missed. During setup, accounts with automatic checks enabled may also contribute up to ten recent inbox headers from the last 48 hours.

Open **Connectors**, select the account and turn on **Check for changes automatically**. The first complete check sets a quiet baseline. Refresh settings to see the last successful check, estimated next check and any retry delay for that service.

Active work accounts check every three minutes during work hours. Other sources start at five minutes and calendars at ten. Outside work hours, work accounts slow to fifteen minutes. Three unchanged checks also slow a source to fifteen minutes. During quiet hours the usual interval is thirty minutes.

Waiting for a reply? Choose **Check every minute for one hour**. You can cancel early. Notification preferences still apply. Provider limits can delay checks. Waddleby resumes where it left off after a restart and checks additional pages when available. It can still miss transient changes, archived mail or cancellations.

## Optional webhooks

In **Settings → Connectors**, open the linked account. Allow scheduled reads and set the tool below to **Always allow**. For GitHub and Linear, enable automatic checks too. Expand **Webhook**, turn it on, then save. Copy the callback path. Ask your server administrator to publish just that path over HTTPS. Your local web client can stay private.

Follow the delivery instructions for [GitHub](/docs/github/#receive-changes), [Linear](/docs/linear/#receive-changes) or [Notion](/docs/notion/#receive-changes).

Save permissions after entering the secret. Check for **Enabled** and test delivery from the provider. Turn the webhook off and save to revoke its path. Remove the subscription at the provider too. GitHub and Linear continue normal checks if a webhook is missed.
