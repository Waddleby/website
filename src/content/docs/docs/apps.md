---
title: Apple apps
---

The web client ships with every server. The Mac, iPhone and iPad apps have no download yet, so you build them yourself with Xcode. They need server v0.1.0-beta.15 or later. The [Apple repository](https://github.com/Waddleby/app-apple#build-and-run) explains how, also without an Apple account.

## Connect to your host

To pair an Apple app, open **Settings → Devices** in the browser.

Select **Pair device → Create setup code**. For mobile pairing, enter an HTTPS address your device can reach, then tap **Scan QR Code** in Waddleby. You can also copy and paste the code on Mac, iPhone or iPad. Verify the address and choose **Connect**. Each code works once and expires in five minutes, so make a separate code for each device.

Use the same [trusted HTTPS address](/docs/server/#https-with-caddy) on every device. The app stores its key in Keychain.

To switch servers, choose **Settings → Server → Disconnect**. Your conversation history stays on the server. If the connection drops, the app retries automatically and keeps any unsent drafts on your device.

## Use the Mac sidebar

The sidebar lists your chats, with Main Chat and pinned topics on top. The tray above them opens **For You**, **Tasks**, **Activity** and **Artifacts** beside the conversation, and they stay open while you move between chats. Documents, shortlists and research open there too. On iPhone and iPad, the same tray is above the chat list.

Open **Artifacts** to find saved documents and shared files across topics. Open **Linked Apps** at the end of Artifacts to see linked accounts and their permissions, and choose **Manage apps** if you want to make changes in web settings.

## On this device

On Mac and iPhone, open **Settings → Notifications → On this device**. Apple Calendar, Reminders and nearby places are optional. While Waddleby is active, For You can show upcoming events, your travel buffer and nearby arrival reminders (distances are straight-line estimates). You can copy a reviewed reminder title into Tasks or copy a task title to Reminders, though later edits don't sync automatically.

A Mac app-name check runs once after a countdown and reads only the frontmost application name. Local details stay on that device until you explicitly copy a title or send a draft, and no desktop or browser control is involved.

To receive alerts outside the app, [set up Apple Push](/docs/push/). To route routine alerts, turn on alerts and **Route alerts by availability** on each participating device. Add Waddleby to a system Focus using **Add Filter** and choose **Mark this device busy**. The server receives only an active, busy or idle signal, and active and busy hints expire after 150 seconds. Urgent alerts and approvals bypass this routing.

## Reply and share photos

Right-click a message on Mac or touch and hold it on iPhone to choose **Reply**. Select the quote to jump back to the original message. Use **Answer in Message Field** for a specific question and **Correct Answer** to follow up on an earlier decision. Your original answer stays in history.

Photos appear in the message box as soon as an image preview is ready. You can send before local text recognition finishes, though in that case Pip sees the image without extracted text. Open the sent thumbnail for Quick Look or use the menu to save the original. Reply counts jump to quoted or delayed answers in the loaded conversation.
