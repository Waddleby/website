---
title: "GitHub"
---

For manual Compose, include `github` in the [app list](/docs/connectors/#manual-installations). If you’re using the [generator](/configure/), select **Tools → GitHub** instead.

After startup, open **Settings → Connectors → Add → Connect account** and choose GitHub. Use a personal access token that the [official remote server](https://github.com/github/github-mcp-server/blob/main/docs/remote-server.md) accepts. Limit the token to the access you need and start with the server’s read-only endpoint.

To let Pip check for changes automatically, create a [classic token](https://github.com/settings/tokens) with the `notifications` scope. GitHub’s notifications don’t accept fine-grained tokens. Add `repo` only if Pip should also read private repositories, because that scope includes write access.

The tools you’ll see depend on the token’s permissions and your organization’s policy. Review them before you enable scheduled reads.

## Receive changes

Automatic checks and webhooks need v0.1.0-beta.4 or newer. Pip checks for changes with the **List notifications** tool. In the account’s permissions, set it to **Always allow**, then enable scheduled reads and automatic checks. If you don’t see the tool, choose **Refresh tools** and check the token’s scopes.

For faster updates, add a webhook. In the repository’s [webhook settings](https://docs.github.com/en/webhooks/using-webhooks/creating-webhooks), choose JSON and select the events you care about, such as issues, pull requests and reviews. Use the public URL and enter the same unique random secret in GitHub and Waddleby.

Follow [webhook setup](/docs/events/#optional-webhooks) to configure and test the callback. Read [how permissions work](/docs/approvals/) before allowing changes.
