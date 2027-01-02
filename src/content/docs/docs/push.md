---
title: Apple Push notifications
---

Apple Push requires an [Apple app](/docs/apps/) that you sign yourself, though chat works without push. To get alerts outside the app, sign the native build with the Push Notifications capability and matching platform entitlements. Local ad-hoc builds can still review requests in chat.

## Set up Apple Push

:::web
Open **Settings → Server → Notifications on iPhone and iPad** in the web app. Choose your Apple .p8 signing key and enter the team ID, the key ID and the bundle ID of your build. Turn on **App installed from Xcode** for a development build.
:::

:::env
Under **Tools → Apple notifications**, enter your team ID and APNs key ID. Open **Advanced** to match the signed bundle ID and sandbox setting to your build. Run `python3 deploy/prepare.py` and place your Apple .p8 signing key at `private/apns_key` on the host before setup.
:::

## Test a device

Turn on **Notify when I’m needed** in Settings on each device, then test with a new approval request. Approvals, questions, reminders, research, discoveries and briefs use generic alerts. Tapping one opens the matching item when available, or the conversation. Tapping never grants permission. Device quiet hours can delay routine alerts further, and delivery depends on Apple and the device's notification settings.
