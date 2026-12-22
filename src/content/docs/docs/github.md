---
title: "GitHub"
---

For manual Compose, include `github` in the [app list](/docs/connectors/#manual-installations). If you’re using the [generator](/configure/), select **Tools → GitHub** instead.

After startup, open **Settings → Connectors → Add → Connect account** and choose GitHub. Use a personal access token that the [official remote server](https://github.com/github/github-mcp-server/blob/main/docs/remote-server.md) accepts. Limit the token to the access you need and start with the server’s read-only endpoint.

The tools you’ll see depend on the token’s permissions and your organization’s policy. Review them before you enable scheduled reads.

## Receive changes

For **GitHub**, Pip checks for changes with the List notifications tool. In the repository’s [webhook settings](https://docs.github.com/en/webhooks/using-webhooks/creating-webhooks), choose JSON and select the events you care about, such as issues, pull requests and reviews. Use the public URL and enter the same unique random secret in GitHub and Waddleby.

Follow [webhook setup](/docs/events/#optional-webhooks) to configure and test the callback. Read [how permissions work](/docs/approvals/) before allowing changes.
