---
title: Background checks and limits
---

Open **Routine → Advanced** to control how Pip reviews updates from [connected accounts](/docs/events/), including which records reach the model and how often Pip interrupts you.

## How Pip investigates a change

In **Routine → Advanced**, local rules are on by default. You can optionally compare or filter routine changes with `WADDLEBY_DECISIONS_API_KEY` in your Compose environment or a self-hosted model. Compare first to see how suggestions line up with the agent. Critical events bypass screening.

After local filtering, Pip considers your rules, saved preferences, memories and active topics. A quick check can dismiss a change, keep it for comparison for up to 24 hours, pass it to a topic, save it for a brief, or alert you. A new contribution can also steer work already underway in that topic.

When a second look could change your next step, Pip can search recent local snapshots from connected sources (for example, a merged GitHub pull request might resolve a Linear issue). Open any proposed comment to check the exact wording and the records behind it. Nothing is posted until you approve that action.

## Choose which records to include

In **Routine → Advanced**, choose the investigation scope. By default it covers eligible Google, GitHub, Linear, Notion and selected Home Assistant summaries, and matching records can be sent to your configured model. Recent Main Chat is opt-in and includes short excerpts from up to 50 of your completed messages after the last memory reset. One check only uses a single assessment with the existing suggestions and saved preferences. Meeting reminders use only the calendar in this mode. Snapshots can be incomplete and Pip can miss a connection.

## Check the results

In **Activity → How updates were checked**, compare quick checks with investigations, reported tokens and typical time per call.

Booking comparison runs locally. With `WADDLEBY_BOOKING_MODE=shadow`, Pip compares records that share a reservation reference without surfacing a separate alert. Set `active` to surface conflicts or `off` to stop comparing (ordinary checks continue). This is separate from optional hosted screening, which can send event details to a provider and incur charges.

## Time and limits

By default, Pip groups routine changes for two minutes after each connector's own timing rules. Adjust the window in **Routine → Advanced**. A short change between Home Assistant snapshots can go unseen.

Connectors can mark a change as critical, sending it straight to Pip for its own check (though your pause and mute choices still apply). Pip separately decides whether it warrants an alert during quiet hours, and every external change still needs your approval.

Newer readings can replace queued changes from the same device. Open Activity to inspect grouping, screening and delivery. A connector can be online even when a provider read failed, so check the last successful read and any recorded gaps.

Pip has no daily quota for updates. Before it interrupts you, it sees what it already sent today and asks more of each further update. Everything else goes into your next brief. A connected app that keeps failing interrupts you at most once in 24 hours. Reminders, approval requests and qualifying urgent alerts follow their own rules. An event still needs a background check before Pip can judge its urgency.

You can pause scheduled AI checks and connector checks separately. Quiet hours hold routine updates for the brief while checks continue, and plain reminders cost no AI runs. See how [quiet hours can delay delivery](/docs/notifications/#when-updates-arrive).
