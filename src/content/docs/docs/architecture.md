---
title: How Waddleby works
description: Follow a request from your browser through the worker, model and permission checks.
---

Your server holds the workspace for one owner. The web client comes with the API. Paired devices use the same conversations, tasks and approval records.

[![Waddleby deployment with the API, worker, agent, NATS, PostgreSQL and connected services](/assets/architecture.svg)](/assets/architecture.svg)

## From a reminder to a reply

Suppose you ask Pip to watch for a ferry operator’s reply and draft an answer.

1. **Chat** authenticates your device and saves the request. The API also hosts the connector gateway. Its permission checks apply to each account and tool.
2. **The worker** claims the job. A scheduled read or incoming connector event can wake it again when the ferry operator replies.
3. **NATS** carries requests and results between services. The agent receives the context selected for that job and calls the configured model provider.
4. **The gateway** checks access before reading from the connected account. The model can propose a draft. You review the recipient and message before the gateway can send it.
5. **The workspace** records the outcome. Open the same conversation on another paired device to see the result.

## What stays on the host

PostgreSQL tracks conversations, jobs, decisions and revisions. A separate private volume holds file contents, memory and attachments. The API and worker use both stores. The agent has no direct mount of the content volume. Back up [the database and files together](/docs/content/#paired-backup).

Self-hosting still involves external services. Relevant context can go to the model provider, and approved operations go to connected apps. Read [what gets shared](/docs/privacy/) and [how to review an action](/docs/connectors/#review-a-change) before connecting accounts.

## Choose a deployment

Use [Docker Compose](/docs/) on a single host or the [Helm chart](/docs/helm/) in a dedicated namespace. Both run the same application roles. The optional scoring service and HTTPS proxy depend on your installation choices.

For implementation details, see the [backend package map](https://github.com/Waddleby/backend#backend-layout) and [owner API](/docs/api/).
