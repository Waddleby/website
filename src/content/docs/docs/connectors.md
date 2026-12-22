---
title: "Connectors and permissions"
---

A connector links an account to your server. You choose which tools Pip can use with that account, such as searching your email. Start by allowing Pip to read only what you need. [External changes need approval](/docs/approvals/) each time.

## Choose a service

| Service | What to set up |
| --- | --- |
| [Google Workspace](/docs/google/) | Gmail, Calendar, Contacts, Tasks, Drive, Docs, Sheets, Slides and Meet via OAuth |
| [Slack](/docs/slack/) | Workspace app and optional live messages |
| [GitHub](/docs/github/), [Linear](/docs/linear/), [Notion](/docs/notion/) | Account access and optional webhooks |
| [Places & Travel](/docs/places/) | SBB journeys and tickets, weather, maps and public holidays |
| [Home Assistant](/docs/home/) | Exposed devices and scheduled snapshots |
| [Discord](/docs/discord/) | Unofficial personal account access with risk of account termination |
| [Custom MCP servers](/docs/mcp/) | Tools from a trusted remote service |

## Manual installations

For a manual Compose install, run `python3 deploy/prepare.py --apps google slack` with the complete list of apps you want. Choose from `google`, `meet-events` (requires `google`), `slack`, `discord`, `github`, `linear`, `notion`, `homeassistant`, `push` and `voice`. Set up the required credentials before starting the services.

Add `private/apps.json` once to `COMPOSE_FILE` after `compose.yaml` and before `deploy/compose/caddy.yaml`. The file contains environment references and mounts for the selected apps. If you run setup again without `--apps`, it keeps your selection. A new list replaces the old one.

If you used the [generator](/configure/), select the apps there instead. Your downloaded Compose file already includes them.

## Manage connectors and skills

In web Settings, open **Connectors** and search by service or account. Select a connected service to see its permissions, or open its ••• menu to edit the account or link another one. Gmail, Google Calendar and Google Drive each have their own sign-in, tool permissions and settings for automatic checks.

When learning is on, Pip can use consistent project links and corrections to associate an account with an area. You can also say “My Gmail account Studio is for work” or “Keep Studio Gmail unclassified” in Main Chat. Mention the exact label and service. Ask Pip to return to automatic classification at any time.

Under **Settings → Skills**, you’ll find procedures Pip can follow. Open a [personal skill](/docs/learning/#personal-skills) to see its instructions and the conversation it belongs to. You can edit, enable, pause or delete it here. If you often repeat a task, ask Pip to suggest a skill for it. Built-in skills and guides installed by the server operator are read-only here. A skill can’t grant tool access.

To receive updates, [choose automatic checks or webhooks](/docs/events/).
