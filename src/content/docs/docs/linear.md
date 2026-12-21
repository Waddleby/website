---
title: "Linear"
---

For manual Compose, include `linear` in the [app list](/docs/connectors/#manual-installations). In Settings, add a separate [Linear API key](https://linear.app/docs/mcp) for each workspace. Use the read-only endpoint unless you need changes.

In the [generator](/configure/), select **Tools → Linear** instead. After startup, open **Settings → Connectors → Add → Connect account** and choose Linear. Review discovered tools before enabling scheduled reads.

## Receive changes

**Linear** uses List issues. Have a workspace admin create a [webhook](https://linear.app/developers/webhooks) for issues and comments, then copy its signing secret into Waddleby. Signed events bring forward the next check of your assigned issues. They do not import the whole workspace.

Follow [webhook setup](/docs/connectors/#optional-webhooks) to configure and test the callback. Read [how permissions work](/docs/approvals/) before allowing changes.
