---
title: Quiet hours and delivery
---

Pip can keep checking while you sleep. Set quiet hours to hold routine updates for your morning brief. To see what ran, open [Activity](/docs/activity/).

## When updates arrive

From v0.1.0-beta.9, you choose both under **Settings → Your Day**, in the browser and in the Apple apps. **What Pip does by itself** sets the level: Quiet, Balanced or Proactive. **Quiet hours** set when routine updates wait. You can also tell Pip “quiet hours from 23:00 to 8”.

Choose your initiative level separately from quiet hours. Quiet mode limits automatic work throughout the day, while quiet hours control delivery during a time window.

| Setting | What runs | What you receive |
| --- | --- | --- |
| Quiet mode | Suspends automatic project reviews and learning. Your own schedules remain configured. | You can still ask questions directly. |
| Balanced | Checks active projects every six hours. New findings may use scheduled AI runs. | Relevant updates follow your delivery rules. |
| Proactive | Checks projects hourly and can revisit decisions using scheduled runs. | Additional follow-ups when they help. |
| Pause All | Pauses new automatic checks. | Existing conversations remain available. |
| Quiet hours | Checks can continue. Plain reminders use no AI runs. | Routine alerts and reminders wait for the brief. Urgent exceptions are described [below](#read-your-morning-brief). |
| Work hours | Work accounts check more frequently. | Routine work updates wait for work hours. You can batch personal updates for after work. |
| Off switches | Scheduled AI checks and connector checks [can be paused separately](/docs/limits/). | Plain reminders still arrive. |

Set [work hours and recurring briefs](/docs/routines/) or review [account polling intervals](/docs/events/#choose-an-event-source). All server schedules use the configured time zone.

## Read your morning brief

Pip can bring together a scheduling conflict, an incoming update and a promise you made. Any suggested draft stays unsent. Select a preparation action to put a request in your composer so you can edit or send it.

Set your local time zone and the first quiet window in the [generator](/configure/). From v0.1.0-beta.9, quiet hours you choose in Settings replace it, and your phones follow the same hours. You can turn them off for one device in its notification settings. Routine alerts, reminders and useful check results wait until the window ends. Then Chat collects the highlights, links to updated topics and counts actions still waiting for approval. You can always open a pending request yourself.

The daily brief combines overnight changes, upcoming reminders, pending decisions and recent progress. Open a linked task, check the suggested next step or review a proposed action in Chat. When quiet hours are off, the planning section starts at 08:00 local time. Topic research stays in its conversation, and you can open saved reports there or in Tasks and export them as Markdown.

:::note
Only an event classified as an immediate safety concern or a risk of irreversible loss can interrupt quiet hours. AI can miss or misjudge events. Keep dedicated alarms and emergency notifications enabled.
:::

[Tune alert rules](/docs/alerts/), [review background activity](/docs/activity/) or [set up Apple Push](/docs/push/).
