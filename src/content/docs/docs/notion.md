---
title: "Notion"
---

For manual Compose, include `notion` in the [app list](/docs/connectors/#manual-installations). If you’re using the [generator](/configure/), select **Tools → Notion** instead.

After startup, open **Settings → Connectors → Add → Connect account** and choose Notion. Authorize a workspace in the [Notion sign-in window](https://www.notion.com/help/notion-mcp). Use the same Caddy HTTPS origin. Waddleby registers the callback automatically. Connect each additional workspace separately and review the tools Waddleby finds before enabling scheduled reads.

## Receive changes

For **Notion**, Pip uses the Notion Fetch tool. Create a [Notion webhook subscription](https://developers.notion.com/reference/webhooks) for the same workspace. This needs a Notion connection you can administer, separate from MCP sign-in. Choose page, database, data source or comment changes.

After registering the public URL, choose **Get verification token** in Waddleby. Paste the token into Notion and verify it there, then save permissions in Waddleby within ten minutes. Waddleby accepts only signed change notices. Pip still needs permission to read the content.

Follow [webhook setup](/docs/events/#optional-webhooks) to configure and test the callback. Read [how permissions work](/docs/approvals/) before allowing changes.
