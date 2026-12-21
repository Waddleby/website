---
title: "Apple apps (private preview)"
---

The web client ships with every server. The Mac, iPhone and iPad apps are in private preview. Building them requires access to the private Apple repository.

## Connect to your host

Choose the phone with a plus beside Settings in the sidebar to pair the Apple app. You can also use Settings → Devices → Pair device.

Select **Pair device → Create setup code**. For mobile pairing, enter an HTTPS address your device can reach, then tap **Scan QR Code** in Waddleby. You can also copy and paste the code on Mac, iPhone or iPad. Verify the address and choose **Connect**. Each code works once and expires in five minutes. Make a separate code for each device.

Use the same [trusted HTTPS address](/docs/server/#https-with-caddy) on each device. The app saves its key in Keychain.

To switch servers, choose **Settings → Server → Disconnect**. Your conversation history stays on the server. If the connection drops, the app retries automatically and keeps unsent drafts on your device.

## Use the Mac sidebar

On Mac, open **Artifacts** in the sidebar to find saved documents and shared files across topics. Open **Apps** to see linked accounts and their permissions. Choose **Manage apps** to make changes in web settings.

## On this device

On Mac and iPhone, open **Settings → Notifications → On this device**. Apple Calendar, Reminders and nearby places are optional. For You can show upcoming events, your travel buffer and nearby arrival reminders while Waddleby is active. Distances are straight-line estimates. You can copy a reviewed reminder title into Tasks or copy a task title to Reminders. Later edits do not sync automatically.

A Mac app-name check runs once after a countdown and reads only the frontmost application name. Local details stay on that device until you explicitly copy a title or send a draft. No desktop or browser control is involved.

To receive alerts outside the app, [set up Apple Push](/docs/push/). To route routine alerts, enable alerts and **Route alerts by availability** on each participating device. Add Waddleby to a system Focus using **Add Filter**. Choose **Mark this device busy**. The server gets only an active, busy or idle signal. Active and busy hints expire after 150 seconds. Urgent alerts and approvals bypass this routing.

## Reply and share photos

Right-click a message on Mac or touch and hold it on iPhone to choose **Reply**. Select the quote to return to the original. Use **Answer in Composer** for a specific question and **Correct Answer** to follow up on an earlier decision. Your original answer stays in history.

Photos appear in the message box as soon as an image preview is ready. You can send before local text recognition finishes. In that case Pip sees the image without extracted text. Open the sent thumbnail for Quick Look or use the menu to save the original. Reply counts jump to quoted or delayed answers in the loaded conversation.
