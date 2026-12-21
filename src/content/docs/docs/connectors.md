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

To receive updates, [choose automatic checks or webhooks](/docs/events/).
