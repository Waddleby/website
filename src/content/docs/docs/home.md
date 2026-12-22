---
title: "Home Assistant"
---

Connect Home Assistant to ask Pip about the devices you share or have it check their state on a schedule. For example, ask “Check for open windows every evening at 21:00.” Pip can miss changes between checks.

## Pick your devices

Enable the [official MCP Server integration](https://www.home-assistant.io/integrations/mcp_server/) in Home Assistant. Expose only the entities and AI tools you want this account to access. For a manual installation, include `homeassistant` in the [app list](/docs/connectors/#manual-installations). On Kubernetes, use v0.1.0-beta.4 or newer and enable it in the [Helm values](/docs/helm-integrations/#optional-integrations).

## Prepare the token

Create a long-lived token for a dedicated user, then enter the server URL and token in private settings. Use HTTPS whenever possible. Waddleby connects to `/api/mcp`. Never expose the endpoint publicly for this setup.

## Check current state

Run tool discovery and allow GetLiveContext if it’s available. Try “Which lights are on?”

Optional polling checks for changes to the overall context. It can’t reproduce individual sensor transitions, urgent alerts, device history or continuous threshold watches. Keep safety-critical automations in Home Assistant.

## Create a home routine

Enable scheduled access for the reads you need. For automatic polling, also enable **Check for changes automatically**. Ask Pip to check the house at a specific time.

Each device change needs a one-time review in chat, For You or web Settings. To disconnect, remove the account and revoke its token in Home Assistant.
