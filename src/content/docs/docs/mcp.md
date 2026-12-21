---
title: "Custom MCP servers"
---

Use **Connectors → Add → Add MCP server** for a trusted HTTPS endpoint. Set a unique lowercase name, optional bearer token and exact tool allowlist. Review the tools after discovery. A custom server controls its own behavior. Use restricted credentials and allow unattended reads only on servers you trust.

## Configure read-only tools before setup

In the [setup generator](/configure/), choose **Tools → Advanced → MCP servers**. Enter a trusted HTTPS server and the lookup tools you’ve reviewed. Use credentials restricted to reads. A read-only label cannot enforce account permissions.

## Read-only tools

If a tool needs a bearer token, run `python3 deploy/prepare.py` first. Store the token in the indicated file inside the owner-only `private/` folder before running setup. Keep tokens out of this website.

Each connected server has its own permissions. [Review a change](/docs/approvals/) before approving any action.
