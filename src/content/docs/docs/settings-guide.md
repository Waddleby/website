---
title: "Configuration files"
---

The [generator](/configure/) prepares your installation in the browser. Download the setup bundle before reloading the page. Your selections stay in this tab while you read the guides.

## Docker Compose

`compose.waddleby.yaml` builds the app services from your backend source. It includes PostgreSQL, migrations, a database dump and a separate [file archive](/docs/content/#paired-backup), the chat API, connector gateway, NATS, the worker and the Codex agent. It shares the default `assistant` Compose project name. Use a fresh host or review existing volumes before deploying.

## Setup commands

`setup.sh` prepares local files, checks the Compose configuration, builds the services, signs in to Codex and checks the connection. Run it from the backend folder. Keep using `-f compose.waddleby.yaml` for later Compose commands.

## How Pip investigates a change

In **Routine → Advanced**, local rules are on by default. You can optionally compare or filter routine changes with `WADDLEBY_DECISIONS_API_KEY` in your Compose environment or a self-hosted model. Compare first to see how suggestions line up with the agent. Critical events bypass screening.

After local filtering, Pip considers your rules, saved preferences, memories and active topics. A quick check can dismiss a change, keep it for comparison for up to 24 hours, pass it to a topic, save it for a brief, or alert you. A new contribution can steer work already underway in that topic.

When a second look could change your next step, Pip can search recent local snapshots from connected sources. For example, a merged GitHub pull request might resolve a Linear issue. Open a proposed comment to check the exact wording and the records behind it. Nothing is posted until you approve that action.

In **Routine → Advanced**, choose the investigation scope. The default includes eligible Google, GitHub, Linear, Notion and selected Home Assistant summaries. Matching records can be sent to your configured model. Recent Main Chat is opt-in and covers short excerpts from up to 50 of your completed messages after the last memory reset. One check only uses a single assessment with the existing suggestions and saved preferences. Meeting reminders use only the calendar in this mode. Snapshots can be incomplete and Pip can miss a connection.

In **Activity → How updates were checked**, compare quick checks with investigations, reported tokens and typical time per call. Booking comparison runs locally. With `WADDLEBY_BOOKING_MODE=shadow`, Pip compares records that share a reservation reference without surfacing a separate alert. Choose `active` to surface conflicts or `off` to stop comparing. Ordinary checks continue. This is separate from optional hosted screening, which can send event details to a provider and incur charges.

## Time and limits

By default, Pip groups routine changes for two minutes after each connector’s own timing rules. Adjust the window in **Routine → Advanced**. A short change between Home Assistant snapshots can go unseen.

Connectors can mark a change as critical. A critical change goes straight to Pip for its own check. Your pause and mute choices still apply. Pip separately decides if it warrants an alert during quiet hours. Every external change still needs your approval.

Newer readings can replace queued changes from the same device. Open Activity to see grouping, screening and delivery. A connector can be online even when a provider read failed. Check the last successful read and any recorded gaps.

Daily proactive updates limit how often Pip interrupts you. The default is three. Extra updates go into your next brief. Reminders, approval requests and qualifying urgent alerts follow their own rules. An event still needs a background check before Pip can judge its urgency.

Scheduled checks default to eight per day, resetting at local midnight on the server. Connector wakes have no daily limit. You can pause them separately. Quiet hours defer routine updates to the brief while checks continue. Plain reminders cost no AI runs. [Quiet hours can delay delivery](/docs/notifications/#when-updates-arrive).

## Read-only tools

Under **Tools → Advanced → MCP servers**, enter a trusted HTTPS server and the lookup tools you’ve reviewed. Use credentials restricted to reads. Tool descriptions and read-only labels cannot enforce account permissions. If you need a bearer token, run `python3 deploy/prepare.py` first. Store the token in the indicated file inside the owner-only `private/` folder before running setup. Keep tokens out of this website.
