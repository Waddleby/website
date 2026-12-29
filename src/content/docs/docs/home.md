---
title: "Home Assistant"
---

Pip can follow live changes, look up what happened earlier and prepare actions for you to approve. Try “When was the front door last opened?” or “Tell me if the freezer stays above −10 °C for 15 minutes.”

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

**From v0.1.0-beta.13, a new connection shares all devices as soon as you save it**, also those you add later. That includes cameras, locks, alarms and who is at home. Pip can propose actions right away, and you approve each one.

The page that opens lets you change that. Later you find it under **Settings → Connectors → Home Assistant**.

- **All devices** shares everything except the rooms and devices you leave out. You can also limit one to **View**.
- **Only selected devices** shares exactly what you pick. New devices start as not shared.

**A connection from before keeps its choice.** An upgrade shares nothing new. In earlier versions nothing is shared until you pick devices.

| Access | What Pip can do |
| --- | --- |
| **Not shared** | Nothing. Pip doesn’t know the device exists |
| **View** | See its state, live changes and history |
| **Control** | Also propose actions. You approve each one |

Technical entities such as signal strength appear when you search for them. Waddleby can send anything Pip sees to your configured model, so share cameras, people and locks only if you want that.

### What stays out

What you leave out stays out, also if Home Assistant renames, moves or replaces it. If Waddleby can’t be sure that something new is unrelated, it stays hidden until you decide. Settings then says **Review devices**.

**Groups, scenes, scripts, automations and templates can still show or change a device you left out.** Leave them out too if that matters.

Scheduled tasks can read the history of all devices only if you turn that on.

:::plan
## More from Home Assistant

Pip can also help with statistics, automations, logs and updates. All of this is **off** until you turn it on, also after an upgrade. Open **Settings → Connectors → Home Assistant → Choose devices → More from Home Assistant** and choose **Save access**.

**View** only reads. **Manage** also lets Pip prepare changes, and you approve each one.

| Feature | View | Manage | Token it needs |
| --- | --- | --- | --- |
| **Long-term statistics** | Years of averages, lows, highs and meter readings of shared devices | – | Any user |
| **Automation runs** | What recent runs of shared automations and scripts decided | – | **Administrator** |
| **Logs** | About 50 recent warnings and errors of the whole home | – | **Administrator** |
| **Repairs** | Open and ignored issues of the whole home | Ignore an issue or show it again. You fix issues in Home Assistant | Any user |
| **Areas and devices** | All area names, and where shared devices are | Create, rename and delete areas. Rename or move shared devices | View: any user. Manage: **administrator** |
| **Updates** | All updates, with versions and release notes | Install one update, with a backup first if it offers one | View: any user, but full release notes need an administrator. Manage: **administrator** |

### Do you need an administrator’s token?

Only for the features marked above. Keep the restricted user from step 1 otherwise. Everything else works with it, and Settings tells you when Home Assistant refuses a feature.

**An administrator’s token can do everything in Home Assistant.** Your choices in Waddleby are then the only limit, and anyone who gets hold of the token controls your home. If you need one, create a separate administrator for Pip and replace the token under **Manage account**. Your device choice stays.

### What Pip can still see

What Pip reads goes to your configured model. Waddleby removes the IDs of devices you don’t share, and passwords, tokens, keys and email addresses where it recognizes them. Some things can still get through.

- **Logs, repairs and release notes** are free text about the whole home. They can contain names, places, addresses and unusual secrets.
- **Automation runs** leave out states of devices you don’t share. Whether a step passed, and the names and texts you wrote, can still hint at them. If a step called “Only if the alarm is on” passed, Pip can tell that the alarm was on.
- **Updates** name devices you don’t share. **Areas** name every room.

Leave a feature off if that’s too much. Turning it off also ends its open approvals.

### Before you approve an update

Home Assistant itself and its operating system install exactly the version you see. Apps, the Supervisor and many devices install whatever is newest at that moment, and the approval says so. Pip reports a long installation as started, so check Home Assistant for the result.

### Scheduled tasks

Scheduled tasks can’t use these features, even if you already allowed them other reads. Turn on **Let scheduled tasks read these too** if you want that. It covers only the features that are on at that moment.
:::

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
