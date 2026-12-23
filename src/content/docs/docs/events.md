---
title: Automatic checks and webhooks
---

[Link an account](/docs/connectors/), then choose what Pip can read on a schedule and whether a service should send updates as they happen.

## Choose an event source

[Discord](/docs/discord/) and [Slack](/docs/slack/) receive live events over outbound connections. The polling intervals below don’t apply to them.

A scheduled task can read from an account only if you’ve allowed that read and turned on scheduled access for the account. A separate checkbox turns on periodic checks. Scheduled tasks can also query generic MCP servers.

Calendar uses the Google Calendar API to check the next 48 hours on your primary calendar. Drive samples the 20 most recently modified files. GitHub checks your notifications and needs a [classic token](/docs/github/#1-create-a-token) for that. Linear checks issues assigned to you. [Home Assistant](/docs/home/) sends changes of your shared devices as they happen. Notion has no automatic check, so set up a [webhook](/docs/notion/#receive-changes) to hear about changes.

For Gmail, set **Search threads** to **Always allow** and enable scheduled reads. Automatic checks use the Gmail API with the same sign-in. Automatic checks start with new mail in your inbox and look only at the sender and subject, skipping message bodies and attachments. Each reply counts separately. A message archived before the check may be missed. During setup, accounts with automatic checks enabled may also contribute up to ten recent inbox headers from the last 48 hours.

## Set the check frequency

Open **Connectors**, select the account and turn on **Check for changes automatically**. Pip uses the first complete check as a starting point for later comparisons. You won’t get a notification for that first check. Refresh settings to see the last successful check, estimated next check and any retry delay for that service.

During work hours, Pip checks active work accounts every three minutes. Other sources start at five minutes and calendars at ten. Pip checks work accounts every fifteen minutes outside work hours. If three checks find no changes, the interval for that source also goes up to fifteen minutes. During quiet hours the usual interval is thirty minutes.

If you’re waiting for a reply, choose **Check every minute for one hour**. You can cancel early. Your notification preferences still apply, and provider limits can delay checks.

Waddleby resumes where it left off after a restart and checks additional pages when available. It can still miss transient changes, archived mail or cancellations.

## Optional webhooks

In **Settings → Connectors**, open the linked account. Allow scheduled reads and set the tool listed in the service guide to **Always allow**. For GitHub and Linear, enable automatic checks too.

Expand **Webhook**, turn it on and save. Copy the callback path and ask your server administrator to publish only that path over HTTPS. Your local web client can stay private.

Follow the delivery instructions for [GitHub](/docs/github/#speed-up-checks-with-a-webhook), [Linear](/docs/linear/#speed-up-checks-with-a-webhook) or [Notion](/docs/notion/#receive-changes).

After you enter the secret, save permissions. Look for **Enabled**, then test delivery from the provider. GitHub and Linear continue normal checks if a webhook is missed.

To revoke the path, turn the webhook off and save. Remove the subscription at the provider too.
