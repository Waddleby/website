---
title: "Home Assistant"
---

## On this device

On Mac and iPhone, open **Settings → Notifications → On this device**. Apple Calendar, Reminders and nearby places are optional. For You can show upcoming events, your travel buffer and nearby arrival reminders while Waddleby is active. Distances are straight-line estimates. You can copy a reviewed reminder title into Tasks or copy a task title to Reminders. Later edits do not sync automatically.

A Mac app-name check runs once after a countdown and reads only the frontmost application name. Local details stay on that device until you explicitly copy a title or send a draft. No desktop or browser control is involved.

To route routine alerts, enable alerts and **Route alerts by availability** on each participating device. Add Waddleby to a system Focus using **Add Filter**. Choose **Mark this device busy**. The server gets only an active, busy or idle signal. Active and busy hints expire after 150 seconds. Urgent alerts and approvals bypass this routing.

## Pick your devices

Enable the [official MCP Server integration](https://www.home-assistant.io/integrations/mcp_server/) in Home Assistant. Expose only the entities and AI tools you want this account to access. For a manual installation, include `homeassistant` in the [app list](/docs/connectors/#manual-installations).

## Prepare the token

Create a long-lived token for a dedicated user. Enter the server URL and token in private settings. Use HTTPS whenever possible. The gateway connects to `/api/mcp`. Never expose the endpoint publicly for this setup.

## Check current state

Discover tools, allow GetLiveContext if offered and try “Which lights are on?” The optional poll detects changes to the overall context. It cannot reproduce individual sensor transitions, urgent alerts, device history or continuous threshold watches. Keep safety-critical automations in Home Assistant.

## Create a home routine

Enable scheduled access for the reads you need. Ask Pip to check the house at a specific time. Device changes require one-time review in chat, For You or web Settings. Disconnect by removing the account and revoking its token in Home Assistant.
