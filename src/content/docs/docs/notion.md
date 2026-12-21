---
title: "Notion"
---

For manual Compose, include `notion` in the [app list](/docs/connectors/#manual-installations). Add an account and authorize a workspace in the [Notion sign-in window](https://www.notion.com/help/notion-mcp). Use the same Caddy HTTPS origin. Waddleby registers the callback automatically. Connect another workspace separately.

In the [generator](/configure/), select **Tools → Notion** instead. After startup, open **Settings → Connectors → Add → Connect account** and choose Notion. Review discovered tools before enabling scheduled reads.

## Receive changes

**Notion** uses Notion Fetch. Create a [Notion webhook subscription](https://developers.notion.com/reference/webhooks) for the same workspace. This needs a Notion connection you can administer, separate from MCP sign-in. Choose page, database, data source or comment changes. After registering the public URL, choose **Get verification token** in Waddleby. Paste it into Notion, verify it there, then save permissions here within ten minutes. Only signed change notices enter the event system. Content reads still require tool access.

Follow [webhook setup](/docs/connectors/#optional-webhooks) to configure and test the callback. Read [how permissions work](/docs/approvals/) before allowing changes.
