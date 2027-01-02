---
title: "Connectors and permissions"
---

A connector links an account to your server. You choose which tools Pip can use with that account, such as searching your email. Start by allowing Pip to read only what you need. [External changes need approval](/docs/approvals/) each time.

## Choose a service

| Service | What to set up |
| --- | --- |
| [Google Workspace](/docs/google/) | Gmail, Calendar, Contacts, Tasks, Drive, Docs, Sheets, Slides and Meet via OAuth |
| [Slack](/docs/slack/) | Workspace app and optional live messages |
| [GitHub](/docs/github/), [Linear](/docs/linear/), [Notion](/docs/notion/) | Account access, change notices and optional webhooks |
| [Places & Travel](/docs/places/) | SBB journeys and tickets, weather, maps and public holidays |
| [News feeds](/docs/feeds/) | RSS and Atom feeds for briefs and questions |
| [Home Assistant](/docs/home/) | Live changes, history and approved actions for the devices you share |
| [Discord](/docs/discord/) | Unofficial personal account access with risk of account termination |
| [Custom MCP servers](/docs/mcp/) | Tools from a trusted remote service |

## Starting permissions

When you connect an account, Waddleby sets a permission for each tool and you review the list. Common reads start as **Always allow**. Reads that can expose more, such as message bodies, source code or meeting notes, start as **Always ask**.

Everyday changes also start as **Always ask**, and you can’t set a tool that changes data to Always allow. Deletions, bulk edits and tools Waddleby doesn’t recognize start **Blocked**, as does every tool on a [custom MCP server](/docs/mcp/). See the guide for each service for details.

Pip can’t use an account on a schedule until you turn on background access.

### Update an existing account

In v0.1.0-beta.4 and earlier, every GitHub, Linear and Notion tool started blocked. Accounts you connected then keep those permissions after you upgrade. To get the new ones, remove the account and add it again.

Choose **Refresh tools** to load the provider’s current list. Tools you’ve reviewed keep their setting, and new ones start blocked. If you replace a token, the starting permissions apply again except where you chose something stricter.

## Manual installations

:::web
Every connector is ready after the installation. Google and Slack need an app of your own first, which you add under [**Settings → Server**](/docs/settings-guide/#settings--server). You can link several accounts of every kind.
:::

:::env
For a manual Compose install, run `python3 deploy/prepare.py --apps google slack` with the complete list of apps you want. Choose from `google`, `meet-events` (requires `google`), `slack`, `discord`, `github`, `linear`, `notion`, `homeassistant`, `push` and `voice`. Set up the required credentials before starting the services.

Add `private/apps.json` once to `COMPOSE_FILE` after `compose.yaml` and before `deploy/compose/caddy.yaml`. The file contains environment references and mounts for the selected apps. If you run setup again without `--apps`, it keeps your selection. A new list replaces the old one.

If you used the [generator](/configure/), select the apps there instead. Your downloaded Compose file already includes them.
:::

## Manage connectors and skills

In web Settings, open **Connectors** and search by service or account. Select a connected service to see its permissions, or open its ••• menu to edit the account or link another one. Gmail, Google Calendar and Google Drive each have their own sign-in, tool permissions and settings for automatic checks.

When learning is on, Pip can use consistent project links and corrections to associate an account with an area. You can also say “My Gmail account Studio is for work” or “Keep Studio Gmail unclassified” in Main Chat. Mention the exact label and service. Ask Pip to return to automatic classification at any time.

Under **Settings → Skills**, you’ll find procedures Pip can follow. Open a [personal skill](/docs/learning/#personal-skills) to see its instructions and the conversation it belongs to. You can edit, enable, pause or delete it here. If you often repeat a task, ask Pip to suggest a skill for it. Built-in skills and guides installed by the server operator are read-only here. A skill can’t grant tool access.

To receive updates, see [how each service reports changes](/docs/events/#how-each-service-reports-changes).
