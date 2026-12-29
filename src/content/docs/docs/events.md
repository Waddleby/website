---
title: Automatic checks and webhooks
---

[Link an account](/docs/connectors/), then choose what Pip can read on a schedule and whether a service should send updates as they happen.

## How each service reports changes

Some services tell Pip about a change right away. For the others, Pip looks regularly. Items marked with a version need that release or newer.

| Service | Right away? | How it works | Setup |
| --- | --- | --- | --- |
| Slack | Yes | Live connection | [Live messages](/docs/slack/) |
| Discord | Yes | Live connection | [Connect Discord](/docs/discord/) |
| Home Assistant | Yes | Live connection | [Pick devices](/docs/home/) |
| Gmail | Yes, v0.1.0-beta.9 | Google Pub/Sub | [Google events](/docs/google-events/#gmail) |
| Google Calendar and Drive | Yes, v0.1.0-beta.9 | Google calls your server | [Google events](/docs/google-events/#calendar-and-drive) |
| Google Meet | Yes, for transcripts | Google Pub/Sub | [Event-driven recaps](/docs/meet-events/) |
| GitHub | Within a minute, v0.1.0-beta.9 | A small check every minute | [Turn on automatic checks](/docs/github/#check-for-changes) |
| Linear | Yes, with a webhook | Linear calls your server | [Turn on the webhook](/docs/linear/#get-changes-right-away) |
| Notion | Yes, with a webhook | Notion calls your server | [Create a subscription](/docs/notion/#receive-changes) |
| Google Tasks | No | Regular checks | [Connect Google](/docs/google/) |
| Places & Travel | No | Regular checks | [Places & Travel](/docs/places/) |
| Google Contacts, custom MCP servers | No | Read when needed | None |

Getting an event doesn’t mean getting an alert. Your [notification rules](/docs/notifications/) and quiet hours still apply.

## How long an update waits

Pip groups updates, because each check uses your ChatGPT plan. From the next release, the wait depends on who is waiting for you. Fixed rules decide this, not a model.

| Update | Wait | Examples |
| --- | --- | --- |
| Alarms and watches | None | Smoke, water, an alarm system, a watch you set on a lock |
| Someone needs you | About 20 seconds after the last message, at most a minute | A direct message, a mention, mail from a person, a review request, an appointment within 24 hours, a disruption on your train |
| Everything else | Up to 15 minutes | Newsletters, automated mail, builds, group messages without a mention, edited issues and files |

- If Pip can’t tell, it doesn’t make the update wait.
- A direct message takes along whatever is waiting from the same account.
- Shortly before a brief, Pip checks what is still waiting, so that it makes it into the brief.
- An outage alert that arrives by mail counts as automated. If 15 minutes are too long, ask Pip in chat to treat mail from that address as a priority.

Earlier versions group all routine changes for three minutes.

## Choose an event source

[Discord](/docs/discord/) and [Slack](/docs/slack/) receive live events over outbound connections. The polling intervals below don’t apply to them.

A scheduled task can read from an account only if you’ve allowed that read and turned on scheduled access for the account. A separate checkbox turns on periodic checks. Scheduled tasks can also query generic MCP servers.

Calendar uses the Google Calendar API to check the next 48 hours on your primary calendar. Drive samples the 20 most recently modified files. GitHub looks at your notifications and needs a [classic token](/docs/github/#1-create-a-token) for that. Linear checks issues assigned to you. [Home Assistant](/docs/home/) sends changes of your shared devices as they happen. Notion has no automatic check, so set up a [webhook](/docs/notion/#receive-changes) to hear about changes.

For Gmail, set **Search threads** to **Always allow** and enable scheduled reads. Automatic checks use the Gmail API with the same sign-in. Automatic checks start with new mail in your inbox and look only at the sender and subject, skipping message bodies and attachments. Each reply counts separately. A message archived before the check may be missed. During setup, accounts with automatic checks enabled may also contribute up to ten recent inbox headers from the last 48 hours.

## Set the check frequency

Open **Connectors**, select the account and turn on **Check for changes automatically**. Pip uses the first complete check as a starting point for later comparisons. You won’t get a notification for that first check. Refresh settings to see the last successful check, estimated next check and any retry delay for that service.

During work hours, Pip checks active work accounts every three minutes. Other sources start at five minutes and calendars at ten. Pip checks work accounts every fifteen minutes outside work hours. If three checks find no changes, the interval for that source also goes up to fifteen minutes. During quiet hours the usual interval is thirty minutes.

If you’re waiting for a reply, choose **Check every minute for one hour**. You can cancel early. Your notification preferences still apply, and provider limits can delay checks.

Waddleby resumes where it left off after a restart and checks additional pages when available. It can still miss transient changes, archived mail or cancellations.

## Let services reach your server

Linear, Notion, Google Calendar and Google Drive send events to an address on your server that starts with `/v1/hooks/`. If Waddleby is already reachable from the internet over HTTPS, skip this step. Every other service works without it.

If you keep Waddleby private, publish only that path. In Caddy, for example, add a second host.

```caddyfile
hooks.example.com {
    @events {
        method POST
        path /v1/hooks/*
    }
    handle @events {
        reverse_proxy chat:8080
    }
    respond 404
}
```

Use a certificate from a public authority. Each address contains a random key, and Waddleby checks a signature or token on every call. Calendar, Drive and an automatically created Linear webhook always use the host of your sign-in callback. If your public host is a different one, add the Linear webhook by hand and rely on regular checks for Calendar and Drive.

## Optional webhooks

Linear and Notion need a webhook to report changes right away. For GitHub it’s an extra that you rarely need.

In **Settings → Connectors**, open the linked account. Allow scheduled reads and set the tool listed in the service guide to **Always allow**. For GitHub and Linear, turn on automatic checks too.

Expand **Webhook**, turn it on and save. Copy the callback path and put your public host in front of it, for example `https://pip.example.com/v1/hooks/…`. Then follow the steps for [Linear](/docs/linear/#get-changes-right-away), [Notion](/docs/notion/#receive-changes) or [GitHub](/docs/github/#add-a-repository-webhook).

When you’re done, look for **Enabled**, then make a change in the service to test it. GitHub and Linear keep their regular checks if a webhook is missed.

To stop, turn the webhook off and save. Remove a webhook you added by hand at the service too.
