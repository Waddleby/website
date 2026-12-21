---
title: Automatic checks and webhooks
---

[Link an account](/docs/connectors/) first. Choose what Pip can read on a schedule and whether the service should send updates as they happen.

## Choose an event source

[Discord](/docs/discord/) and [Slack](/docs/slack/) receive live events over outbound connections. The polling intervals below don’t apply to them.

Scheduled tasks can use allowed reads only when you turn on scheduled access for that account. A separate checkbox enables periodic checks. Calendar uses the Google Calendar API to check the next 48 hours on your primary calendar, Drive samples the 20 most recently modified files, GitHub checks notifications, Linear checks assigned issues and Home Assistant checks the current context when the server offers that tool. Notion supports optional webhooks. Generic MCP servers can be queried by scheduled tasks.

For Gmail, set **Search threads** to **Always allow** and enable scheduled reads. Automatic checks use the Gmail API with the same sign-in. Pip starts with new inbox arrivals and checks the sender and subject, leaving message bodies and attachments out of monitoring. Each reply counts separately. A message archived before the check may be missed. During setup, accounts with automatic checks enabled may also contribute up to ten recent inbox headers from the last 48 hours.

## Set the check frequency

Open **Connectors**, select the account and turn on **Check for changes automatically**. The first complete check sets a quiet baseline. Refresh settings to see the last successful check, estimated next check and any retry delay for that service.

Active work accounts check every three minutes during work hours. Other sources start at five minutes and calendars at ten. Outside work hours, work accounts slow to fifteen minutes. Three unchanged checks also slow a source to fifteen minutes. During quiet hours the usual interval is thirty minutes.

Waiting for a reply? Choose **Check every minute for one hour**. You can cancel early. Notification preferences still apply. Provider limits can delay checks. Waddleby resumes where it left off after a restart and checks additional pages when available. It can still miss transient changes, archived mail or cancellations.

## Optional webhooks

In **Settings → Connectors**, open the linked account. Allow scheduled reads and set the tool listed in the service guide to **Always allow**. For GitHub and Linear, enable automatic checks too. Expand **Webhook**, turn it on, then save. Copy the callback path. Ask your server administrator to publish just that path over HTTPS. Your local web client can stay private.

Follow the delivery instructions for [GitHub](/docs/github/#receive-changes), [Linear](/docs/linear/#receive-changes) or [Notion](/docs/notion/#receive-changes).

Save permissions after entering the secret. Check for **Enabled** and test delivery from the provider. Turn the webhook off and save to revoke its path. Remove the subscription at the provider too. GitHub and Linear continue normal checks if a webhook is missed.
