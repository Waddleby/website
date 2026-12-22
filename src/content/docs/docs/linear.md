---
title: "Linear"
---

For manual Compose, include `linear` in the [app list](/docs/connectors/#manual-installations). If you’re using the [generator](/configure/), select **Tools → Linear** instead.

After startup, open **Settings → Connectors → Add → Connect account** and choose Linear. Add a separate [Linear API key](https://linear.app/docs/mcp) for each workspace. Use the read-only endpoint unless you need to make changes. Review the tools Waddleby finds before you enable scheduled reads.

## Receive changes

For **Linear**, Pip uses the List issues tool. Ask a workspace admin to create a [webhook](https://linear.app/developers/webhooks) for issues and comments, then copy its signing secret into Waddleby. A signed event tells Pip to check your assigned issues sooner without importing the whole workspace.

Follow [webhook setup](/docs/events/#optional-webhooks) to configure and test the callback. Read [how permissions work](/docs/approvals/) before allowing changes.
