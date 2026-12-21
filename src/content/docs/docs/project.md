---
title: Project and support
---

The [backend](https://github.com/Waddleby/backend) contains the web client, Go services, API contracts and deployment files. The [website](https://github.com/Waddleby/website) owns the guides and browser setup generator. Use the web client if you do not have access to the separate Apple or Meet companion repositories.

## Contribute

Read the [contributing guide](https://github.com/Waddleby/backend/blob/main/CONTRIBUTING.md) and [CI guide](https://github.com/Waddleby/backend/blob/main/docs/ci.md). Include the backend commit and a reproducible example with fictional data in [bug reports](https://github.com/Waddleby/backend/issues/new/choose).

## Security

[Report security issues privately](https://github.com/Waddleby/backend/security/advisories/new). If that option is unavailable, contact a maintainer privately. Do not post account identifiers, deployment files, chat data, setup passwords or logs in issues. See the [security policy](https://github.com/Waddleby/backend/blob/main/SECURITY.md).

## Architecture

The API handles chat, device pairing and permissions. PostgreSQL tracks jobs and revisions. The worker claims work and sends model requests to the agent through NATS. The API and worker share the private content volume. The agent cannot open it directly. See the [backend layout](https://github.com/Waddleby/backend#backend-layout) and [design decisions](https://github.com/Waddleby/backend/tree/main/docs/decisions).
