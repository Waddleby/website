---
title: "Linear"
---

Pip can find issues, projects, documents and updates, watch the issues assigned to you and prepare new issues or comments for you to approve. Waddleby connects to Linear’s [official MCP server](https://linear.app/docs/mcp) with a personal API key. Add a separate account for each workspace.

:::note
Linear renamed all of its tools in December 2026. Waddleby v0.1.0-beta.3 and earlier don’t recognize the new names, so you can’t use automatic checks or Always allow with Linear in those versions. Upgrade, then remove the account and add it again.
:::

## 1\. Create an API key

1. In Linear, open **Settings → Account → [Security & Access](https://linear.app/docs/api-and-webhooks)** and create a personal API key. If the option is missing, ask an admin to allow member API keys.
2. Limit the key to **Read**. Add **Create and update issues** and **Create comments** if Pip should prepare those changes.
3. To hide some teams from Pip, limit the key to the others. The key can’t open anything your own account can’t.

## 2\. Connect your workspace

1. Make Linear available on your server. In the [generator](/configure/), select **Tools → Linear**. For manual Compose, include `linear` in the [app list](/docs/connectors/#manual-installations). With Helm, set `connectors.linear: true` and `network.gatewayHTTPS: true`.
2. Open **Settings → Connectors → Add → Connect account** and choose Linear.
3. Label the workspace and paste the key. Leave **Connect to the read/write endpoint** off unless you gave the key write permissions.
4. Review the tools Waddleby finds, then save.

Try “What’s assigned to me this cycle, and what’s overdue?” or “Find the issue about the ticket printer and summarize the discussion.”

## Starting permissions

| Starts as | Tools |
| --- | --- |
| **Always allow** | Searching the workspace, and reading issues, projects, initiatives, documents, cycles, releases, labels, teams and users |
| **Always ask** | Reading your Linear inbox, customers and their requests, and pull request code |
| **Always ask**, read/write only | Creating or updating an issue, and posting a comment |
| **Blocked** | Everything else, including deletions, bulk edits, automations and workspace settings |

Pip can search and read everything the key can see. Waddleby can send anything Pip reads to your configured model. You can’t set tools that make changes to Always allow, and each approval shows the exact issue and text.

## Check for changes

Pip checks for recent changes to issues assigned to you. It doesn’t import other issues from the workspace.

1. Open the account’s permissions and turn on **Let scheduled tasks use allowed reads**.
2. Turn on **Check for changes automatically** and save. Pip records the current state on the first check and only tells you about changes after that.

Your assignments, with due dates, also appear in **Tasks → From connected apps**. See [how often Pip checks](/docs/events/#set-the-check-frequency).

### Speed up checks with a webhook

With a webhook, Pip checks your assigned issues sooner. Only a workspace admin can create one.

1. Turn on automatic checks, then expand **Webhook**, turn it on and save. Copy the callback path and [publish only that path](/docs/events/#optional-webhooks) over HTTPS.
2. In Linear, open **Settings → Administration → API** and create a webhook with the public URL. Select **Issues** and **Comments**.
3. Copy the webhook’s signing secret into Waddleby and save permissions.

Linear puts a timestamp on each delivery. If Waddleby refuses deliveries, check that your server’s clock is correct.

## If something is missing

- **Automatic checks stay disabled.** Set **List issues** to **Always allow** and turn on scheduled reads. If you don’t see **List issues**, choose **Refresh tools**.
- **Pip can’t create or comment.** The key needs the matching permission and the account needs the read/write endpoint. Then choose **Refresh tools** and set the tool to **Always ask**.
- **Pip can’t find a team or issue.** Check the key’s team limits, then try to open the issue in Linear yourself.
- **Sign in again.** Someone revoked the key. Create a new one, then edit the account and paste it.

To disconnect, remove the account in Waddleby and revoke the key in Linear.
