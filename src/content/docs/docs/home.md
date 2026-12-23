---
title: "Home Assistant"
---

Share the devices you pick, and Pip can follow live changes, look up what happened earlier and prepare actions for you to approve. Try “When was the front door last opened?” or “Tell me if the freezer stays above −10 °C for 15 minutes.”

This guide needs v0.1.0-beta.7 or newer. [Earlier versions](#coming-from-an-earlier-version) used Home Assistant’s MCP Server integration.

## 1\. Create a token

1. In Home Assistant, open **Settings → People → Users** and add a user for Pip. Leave **Administrator** off.
2. Sign in as that user, open the profile and choose **Security → Long-lived access tokens → Create token**. Copy it, because Home Assistant shows it once.

You don’t need the MCP Server integration, and you don’t have to expose devices to Assist.

## 2\. Connect your home

1. Make Home Assistant available on your server. In the [generator](/configure/), turn on **Tools → Home Assistant**. For manual Compose, include `homeassistant` in the [app list](/docs/connectors/#manual-installations). With Helm, set [`connectors.homeassistant`](/docs/helm-integrations/#optional-integrations).
2. Open **Settings → Connectors → Add → Connect account** and choose Home Assistant.
3. Enter the address you open in your browser and paste the token. Use HTTPS if you can. Plain HTTP needs the extra switch and a private network you trust.

You can connect one home. Watches and history belong to a single house.

## 3\. Choose your devices

Nothing is shared until you do this. Open **Settings → Connectors → Home Assistant** and set each device, or a whole room at once.

| Access | What Pip can do |
| --- | --- |
| **Not shared** | Nothing. Pip doesn’t know the device exists |
| **View** | See its state, live changes and history |
| **Control** | Also propose actions. You approve each one |

Technical entities such as signal strength appear when you search for them. Waddleby can send anything Pip sees to your configured model, so share cameras, people and locks only if you want that.

New devices in Home Assistant start as not shared.

## Ask about your home

- **Now:** “Are any windows open?”
- **Earlier:** “Did the freezer get too warm since yesterday?” Pip reads up to 31 days per device, as far back as Home Assistant keeps its history.
- **From now on:** “Tell me if the front door stays open for 10 minutes” or “Tell me if the power meter stops reporting for 20 minutes.” These checks run on your server and use no AI until they match. See [routines](/docs/routines/).

## Approve actions

Ask “Turn off the reading lamp,” and Pip prepares one request. It shows the device, its state and the exact action. Review it in chat, **For You** or web Settings.

- Each approval runs once, for one device.
- If the device changed in the meantime, nothing runs. Ask again.
- If the answer from Home Assistant gets lost, Pip says it’s unconfirmed. Check the device before you try again.

Scheduled tasks can’t run or request device actions.

## What reaches you

Pip groups ordinary changes for about a minute and sensor readings for up to six hours. Smoke, gas, water, tamper and safety sensors are checked right away. Your [notification rules](/docs/notifications/) and quiet hours still apply.

After a disconnect or restart, Pip reads up to 24 hours of history to catch up. If Home Assistant doesn’t record a device, Pip can miss changes in that time, and [Activity](/docs/activity/) shows the gap.

**This isn’t a safety system.** Keep alarms and safety-critical automations in Home Assistant.

## Coming from an earlier version

Your address and token stay. Pip loses access to your devices until you choose them in step 3. You can then remove the MCP Server integration from Home Assistant if nothing else uses it.

## If something is missing

- **“Home Assistant refused the token.”** Create a new token and replace it under **Manage account**. Your device choice stays.
- **“Couldn’t reach Home Assistant.”** Check the address from your server, not only from your phone. On Kubernetes, a private address needs [`network.homeAssistant`](/docs/helm-integrations/#optional-integrations).
- **A device isn’t in the list.** Search for its entity ID. Disabled entities don’t appear.
- **Pip has no history for a device.** Check that Home Assistant’s recorder includes it.
- **You changed the address.** Waddleby treats it as another house, so choose your devices again.

To disconnect, remove the account in Waddleby and delete the token in Home Assistant.
