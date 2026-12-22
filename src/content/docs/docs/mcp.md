---
title: "Custom MCP servers"
---

To give Pip access to tools on a trusted HTTPS server, open **Connectors → Add → Add MCP server**. Enter a unique lowercase name, an optional bearer token and the exact list of tools you’ll allow. Review the tools Waddleby finds.

A custom server controls how its tools behave. Use restricted credentials and allow unattended reads only on servers you trust.

## Configure read-only tools before setup

In the [setup generator](/configure/), choose **Tools → Advanced → MCP servers**. Enter a trusted HTTPS server and the lookup tools you’ve reviewed. Use credentials that allow only reads. A read-only label can’t enforce account permissions.

## Read-only tools

If a tool needs a bearer token, run `python3 deploy/prepare.py` first. Store the token in the indicated file inside the owner-only `private/` folder before running setup. Keep tokens out of this website.

Each connected server has its own permissions. [Review a change](/docs/approvals/) before approving any action.
