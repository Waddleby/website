---
title: Apple Push notifications
---

Apple Push requires the [private Apple app](/docs/apps/). Chat works without push. For alerts outside the app, sign the native build with the Push Notifications capability and the matching platform entitlements. Local ad-hoc builds can still review requests in chat.

## Set up Apple Push

Under **Tools → Apple notifications**, enter your team ID and APNs key ID. Open **Advanced** to match the signed bundle ID and sandbox setting to the build. Run `python3 deploy/prepare.py` and put your Apple .p8 signing key at `private/apns_key` on the host before setup.

## Test a device

Enable **Notify when I’m needed** in Settings on each device. Test with a new approval request. Approvals, questions, reminders, research, discoveries and briefs use generic alerts. A tap opens the matching item when available, or the conversation. Tapping never grants permission. Device quiet hours can delay routine alerts further. Delivery depends on Apple and the device’s notification settings.
