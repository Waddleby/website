---
title: How Waddleby works
description: Follow a request from your browser through the worker, model and permission checks.
---

Your server holds one owner’s workspace. The web client comes with the API, and all your paired devices share the same conversations, tasks and approval records.

The `v0.1.0-beta.1` release combines the API and connector gateway in `chat`. The diagram shows the [source build](/docs/source/), which runs them separately. [Check your layout](/docs/readiness/#identify-your-installation) before following service-specific instructions.

[![Waddleby deployment with the API, worker, MCP gateway, agent, NATS, PostgreSQL and connected services](/assets/architecture.svg)](/assets/architecture.svg)

## From a reminder to a reply

Suppose you ask Pip to watch for a ferry operator’s reply and draft an answer.

1. **The API** authenticates your device and saves the request. It also serves the web client and receives sign-in callbacks from connected apps.
2. **The worker** claims the job. A scheduled read or incoming connector event can wake it again when the ferry operator replies.
3. **NATS** carries requests and results between services. The agent receives the context selected for that job and calls the configured model provider.
4. **The MCP gateway** receives the worker’s tool request and checks the account’s permissions. If Pip proposes a draft, you review the recipient and message. The API then forwards your decision. The gateway rechecks access before sending.
5. **The workspace** records the outcome. Open the same conversation on another paired device to see the result.

## What stays on the host

PostgreSQL tracks conversations, jobs, decisions and revisions. A separate private volume holds file contents, memory and attachments. The API and worker use both stores. Back up [the database and files together](/docs/content/#paired-backup).

Neither the agent nor the standalone gateway has database credentials or access to the content volume. The gateway holds the connector credentials and asks the worker to save approval records.

Even when you host Waddleby yourself, relevant context can go to the model provider and approved operations go to connected apps. Read [what gets shared](/docs/privacy/) and [how to review an action](/docs/approvals/) before connecting accounts.

## If a service restarts

With a separate gateway, you can still open chat history while the gateway is offline. When it restarts, the gateway restores pending approvals before accepting requests. If a provider may have received an action but the result is unknown, Waddleby marks it unconfirmed. Check the connected app before trying again.

## Choose a deployment

Use [Docker Compose](/docs/) on a single host or the [Helm chart](/docs/helm/) in a dedicated namespace. For the new four-service layout, follow the [upgrade instructions](/docs/gateway-migration/#upgrading-from-a-combined-api-and-gateway). The optional scoring service and HTTPS proxy depend on your installation choices.

For implementation details, see the [backend package map](https://github.com/Waddleby/backend#backend-layout) and [owner API](/docs/api/).
