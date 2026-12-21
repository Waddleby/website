---
title: "GitHub"
---

For manual Compose, include `github` in the [app list](/docs/connectors/#manual-installations). Add your account with a narrowly scoped personal access token accepted by the [official remote server](https://github.com/github/github-mcp-server/blob/main/docs/remote-server.md). Start with its read-only endpoint. The tools available depend on token access and organization policy.

In the [generator](/configure/), select **Tools → GitHub** instead. After startup, open **Settings → Connectors → Add → Connect account** and choose GitHub. Review discovered tools before enabling scheduled reads.

## Receive changes

**GitHub** uses List notifications. In the repository’s [webhook settings](https://docs.github.com/en/webhooks/using-webhooks/creating-webhooks), choose JSON and select the events you care about, such as issues, pull requests and reviews. Use the public URL and enter the same unique random secret in GitHub and Waddleby.

Follow [webhook setup](/docs/connectors/#optional-webhooks) to configure and test the callback. Read [how permissions work](/docs/approvals/) before allowing changes.
