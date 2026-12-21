---
title: "Home Assistant"
---

Connect Home Assistant to ask about exposed devices or check a snapshot on a schedule. For example, ask “Check for open windows every evening at 21:00.” A change between checks can go unnoticed.

## Pick your devices

Enable the [official MCP Server integration](https://www.home-assistant.io/integrations/mcp_server/) in Home Assistant. Expose only the entities and AI tools you want this account to access. For a manual installation, include `homeassistant` in the [app list](/docs/connectors/#manual-installations).

## Prepare the token

Create a long-lived token for a dedicated user. Enter the server URL and token in private settings. Use HTTPS whenever possible. Waddleby connects to `/api/mcp`. Never expose the endpoint publicly for this setup.

## Check current state

Discover tools, allow GetLiveContext if offered and try “Which lights are on?” The optional poll detects changes to the overall context. It cannot reproduce individual sensor transitions, urgent alerts, device history or continuous threshold watches. Keep safety-critical automations in Home Assistant.

## Create a home routine

Enable scheduled access for the reads you need. For automatic polling, also enable **Check for changes automatically**. Ask Pip to check the house at a specific time. Device changes require one-time review in chat, For You or web Settings. Disconnect by removing the account and revoking its token in Home Assistant.
