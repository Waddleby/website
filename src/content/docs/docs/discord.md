---
title: "Discord (unofficial)"
---

**This connector is unofficial.** Discord [prohibits personal account automation](https://support.discord.com/hc/en-us/articles/115002192352-Automated-User-Accounts-Self-Bots) and may terminate your account. This risk applies even if sending is blocked. Leave Discord off if you don’t accept that risk.

## Enable Discord on your server

In the [generator](/configure/), select **Tools → Discord**. The ZIP enables Discord in the connector gateway and adds a private volume without including any Discord credentials. You don’t need an application ID, bot token or OAuth callback. For a manual installation, include `discord` in the [app list](/docs/connectors/#manual-installations).

## Manage a profile

Open **Settings → Connectors → Discord → Configure** on your own HTTPS server. Give the profile a distinct label, review its access, then read and acknowledge the warning. **Save and sign in** opens QR sign-in. To return later, open the saved profile and choose **Sign in with Discord**. On Mac, open **Apps**, or on iPhone, open **Settings → Connections → Apps**. Both take you to web settings for sign-in.

QR sign-in grants your server a **full Discord session**. Only approve a login you initiated on a server you control. Never share a login code or screenshot. If you see an unexpected request, cancel it. Read [Discord’s QR safety advice](https://support.discord.com/hc/en-us/articles/360039213771-QR-Code-Login-FAQ).

If the code expires, choose **Sign in again**. Cancelling leaves the profile saved and inactive. Wait until it shows **Connected** before expecting updates.

To connect another account, choose **Add another profile** from the profile menu. You can save up to eight profiles, and each needs a different account and has its own settings. Use **Sign out** to stop a session and keep the profile, or **Remove profile** to delete its settings.

## Choose what Pip can see and send

**Follow Discord notifications** is on by default. It uses live events for unmuted direct messages and eligible server messages. Discord’s channel overrides and mention rules apply. Selected text can reach your configured model. Pip applies your Waddleby delivery rules separately. Pip doesn’t go back for messages it missed during an interruption.

Under **Advanced settings**, leave **Only follow these conversations** blank to follow every conversation that would notify you, or enter channel links or DM IDs separated by commas. To include a thread, add its own link.

**Let Pip propose messages** is on by default. Pip can suggest a message in any channel or DM your account can open, and sends it only after you approve the exact account, destination and text. The request names the server and channel, or the people in the DM. Name the channel, thread or person in chat, for example “Send ‘See you at 8’ to #general in Garden club”. Pip looks the name up in your open Discord session and asks if several match. Matching names can reach your configured model. If Pip can’t find a conversation, paste its Discord link.

To narrow this, list conversations under **Where Pip can propose messages**. If you filled in **Only follow these conversations**, choose destinations from that list. To block sending, turn **Let Pip propose messages** off. Sharing the list of conversations you entered is a separate setting and off by default.
