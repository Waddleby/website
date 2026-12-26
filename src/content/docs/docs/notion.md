---
title: "Notion"
---

Pip can search your workspace, read pages and databases, and prepare pages, edits or comments for you to approve. Waddleby signs in to Notion’s [official MCP server](https://www.notion.com/help/notion-mcp), so you don’t need a token. Connect each workspace separately.

## 1\. Before you connect

Pip can find everything you can open in the workspace, because Notion doesn’t let you choose pages when you sign in. To limit that, sign in with a separate Notion account that has less access.

Open Waddleby at the [HTTPS address you registered](/docs/server/#https-with-caddy) before you start. Notion sends you back to that exact address, and Waddleby registers the callback for you.

A workspace owner can restrict Notion MCP to approved apps under **Settings → Notion MCP → Manage workspace clients**. If Notion refuses the sign-in, ask them to allow Waddleby.

## 2\. Connect your workspace

1. Make Notion available on your server. In the [generator](/configure/), select **Tools → Notion**. For manual Compose, include `notion` in the [app list](/docs/connectors/#manual-installations). With Helm, set `connectors.notion: true` and `network.gatewayHTTPS: true`.
2. Open **Settings → Connectors → Add → Connect account** and choose Notion. Enter a label and continue to sign in.
3. Pick the workspace in Notion’s window and authorize it. Return to the original tab and refresh.
4. Review the tools Waddleby finds, then save.

Try “Find our checklist for the summer fair and tell me what’s still open” or “Which entries in the supplier database are missing a contact?”

## Starting permissions

| Starts as | Tools |
| --- | --- |
| **Always allow** | Searching, reading pages and databases, listing pages and backlinks, reading comments, and looking up users and teamspaces |
| **Always ask** | Searching connected apps such as Slack or Google Drive, and reading meeting notes, files and earlier page versions |
| **Always ask** | Creating pages, editing a page and adding a comment |
| **Blocked** | Everything else, including deleting, moving and sharing, changing databases, calendars and Notion agents |

Waddleby can send anything Pip reads to your configured model. You can’t set tools that make changes to Always allow, and each approval shows the exact page and content. The tools you see depend on your Notion plan and role.

## Receive changes

Pip can’t check Notion for changes automatically, so you need a webhook to hear about them. Notion only lets you create one in its own settings, so Waddleby can’t do it for you. Without one, Pip can still read Notion when you ask or on a schedule.

The webhook needs its own [Notion connection](https://app.notion.com/developers/connections), separate from the sign-in above. You only get notices for pages you share with that connection.

1. In Waddleby, open the account’s permissions. Set **Notion fetch** to **Always allow** and turn on **Let scheduled tasks use allowed reads**.
2. Expand **Webhook**, turn it on and save. Copy the callback path, put your public host in front of it and make sure [Notion can reach it](/docs/events/#let-services-reach-your-server).
3. In Notion, create or open a connection for the same workspace. On the **Webhooks** tab choose **Create a subscription**, enter the public URL and select page, data source or comment events. Comment events also need the connection’s permission to read comments.
4. Back in Waddleby, choose **Get verification token**. In Notion choose **Verify** and paste it.
5. Save permissions in Waddleby within ten minutes of Notion sending the token. If it expired, choose **Resend token** in Notion.
6. Add the connection to each page or database you want to follow, using the page’s ••• menu.

Notion groups page edits, so a notice can take a minute or two. It tells you that a page changed without saying what changed. Ask Pip to open the page for the details.

## If something is missing

- **Sign-in fails or returns to the wrong place.** Open Waddleby at its HTTPS address and start again from there. Check the workspace policy above.
- **Pip can’t find a page.** Check that you can open it with the Notion account you signed in with. New pages can take a moment to appear in search.
- **You don’t get change notices.** Check that the subscription is active, the connection has access to the page and **Webhook** shows **Enabled** in Waddleby. To change the URL after verification, create a new subscription.
- **New tools are blocked.** Notion adds tools often. Choose **Refresh tools** to see them, then decide what to allow.

To disconnect, remove the account in Waddleby. A workspace owner can also disconnect it in Notion under **Manage workspace clients**. Delete the webhook subscription separately.
