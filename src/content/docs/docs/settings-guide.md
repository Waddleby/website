---
title: Background checks and limits
---

Learn how Pip reviews updates from [connected accounts](/docs/events/), which records reach the model and how often Pip interrupts you.

:::web
## Settings → Server

This page of the web app holds what earlier versions read from environment variables. A change applies at once.

| Part | What you set |
| --- | --- |
| Apps | Your [Google](/docs/google/) and [Slack](/docs/slack/) apps, as many as you need, and a key for [Apple Weather and Maps](/docs/places/) |
| Models for each kind of work | The model and how long it thinks, for Main Chat, topics, sorting updates, research, memory, briefs and the browser. **Recommended** follows our comparisons |
| Quick check of updates | [A small model](#screen-routine-changes) that looks at routine updates first |
| Calls | The key for [live calls](/docs/voice/). Another provider works if it offers the same live sessions as OpenAI |
| Background work | Switches for scheduled work and for changes in connected apps |
| Notifications on iPhone and iPad | The key for [Apple Push](/docs/push/) |

Saved keys never come back to the browser. The form only says that one is saved, and leaving the field empty keeps it. After a change of an address you enter the key again. Keys lie in private volumes on your server, so include them in your [backup](/docs/storage/).

**When you update** from v0.1.0-beta.20 or earlier, the first start takes over your old variables and key files. After that, only this page counts.
:::

## How Pip investigates a change

After local filtering, Pip considers your rules, saved preferences, memories and active topics. A quick check can dismiss a change, keep it for comparison for up to 24 hours, pass it to a topic, save it for a brief, or alert you. A new contribution can also steer work already underway in that topic.

When a second look could change your next step, Pip can search recent local snapshots from connected sources (for example, a merged GitHub pull request might resolve a Linear issue). Open any proposed comment to check the exact wording and the records behind it. Nothing is posted until you approve that action.

## Which records are included

A second look covers eligible Google, GitHub, Linear, Notion and selected Home Assistant summaries, and matching records can be sent to your configured model. It doesn’t search your messages. Snapshots can be incomplete and Pip can miss a connection.

## Screen routine changes

:::web
Local rules are on by default and call no other model. You can add a quick check under **Settings → Server**. It votes on routine changes before Pip looks at them. Critical events, doors, windows, locks and alarms always skip it.

| Choice | Where the events go |
| --- | --- |
| OpenAI Decisions | OpenAI, billed separately from your ChatGPT plan |
| Any provider | The address you enter, such as OpenRouter. Any service with OpenAI-compatible chat completions works |
| Your own server | Your address, such as Ollama, vLLM or LM Studio |

**What it receives.** The event text, source and resource IDs, matching feedback and rules, your local time, whether quiet hours are on and up to 12 topic names. This can include private data from every connected app, so choose a service you trust with it. Events go only to the one you choose, never to a second one.

1. Next to **Quick check of updates** choose **Set up**. Enter the address, the key and the model, then choose **Test**. It sends two made-up updates.
2. Under **What the quick check may do** choose **Try it out**. The model votes, but nothing changes for you.
3. After a week, [compare its votes in Decision Lab](/docs/activity/#compare-filters-in-decision-lab). **On** acts on them.

Models differ a lot, and a small one can drop events that matter. Other providers and your own server report no confidence, so their votes always count when the check is on.

**Address and model.** Enter an address that ends in `/v1`, or the full chat completions address. Plain `http://` works only for private addresses and needs the switch under **Advanced settings**. The model has 20 seconds to vote on up to 24 events, so pick a fast one without long reasoning. Give your own server room for at least 16,000 tokens of context. If the check fails, Pip looks at the events as usual.
:::

::::env
Local rules are on by default and call no other model. In the [generator](/configure/), you can add a screening model under **Routine → Advanced**. It votes on routine changes before Pip looks at them. Critical events always skip it.

:::plan
| Choice | Where the events go | Set on your server |
| --- | --- | --- |
| OpenAI Decisions | OpenAI, billed separately from your ChatGPT plan | `WADDLEBY_DECISIONS_API_KEY` |
| Another provider | The provider you enter, such as OpenRouter. Any service with OpenAI-compatible chat completions works | `WADDLEBY_TRIAGE_API_KEY` |
| Your own server | Your address, such as Ollama, vLLM or LM Studio | `WADDLEBY_TRIAGE_API_KEY`, only if your server needs one |

**What it receives.** The event text, source and resource IDs, matching feedback and rules, your local time, whether quiet hours are on and up to 12 topic names. This can include private data from every connected app, so choose a service you trust with it. Events go only to the one you choose, never to a second one.

**Start with Compare only.** The model then votes, but nothing changes for you. After a week, [compare its votes in Decision Lab](/docs/activity/#compare-filters-in-decision-lab). **Skip what’s clearly routine** acts on its votes. Models differ a lot, and a small one can drop events that matter. Other providers and your own server report no confidence, so in this mode their votes always count.

**Address and model.** Enter an address that ends in `/v1`, or the full chat completions address. Plain `http://` works only for private addresses. The model has 20 seconds to vote on up to 24 events, so pick a fast one without long reasoning. Give your own server room for at least 16,000 tokens of context.

**Keys** belong in the private `.env` on your server. The generator never asks for one. If screening fails, Pip checks the events as usual.

For a manual installation, add one overlay to `COMPOSE_FILE` before Caddy: `deploy/compose/triage.yaml` for OpenAI or another provider, or `deploy/compose/model.yaml` for your own server. Both start with Compare only.

```dotenv
WADDLEBY_TRIAGE_API_KEY=your-provider-key
WADDLEBY_TRIAGE_ENDPOINT=https://openrouter.ai/api/v1
WADDLEBY_TRIAGE_MODEL=vendor/model
```
:::

:::codex
Choose OpenAI Decisions with `WADDLEBY_DECISIONS_API_KEY` in your private Compose environment, or a model on your own server. Either one receives event text, resource IDs, matching rules and topic names, which can include private data from every connected app. Start with **Compare only** to see how its suggestions line up with the agent, then [check them in Decision Lab](/docs/activity/#compare-filters-in-decision-lab).
:::
::::

## Check the results

In **Activity → How updates were checked**, compare quick checks with investigations, reported tokens and typical time per call.

Pip also compares bookings that share a reservation reference. This runs on your server and only appears in this report.

## Time and limits

Pip looks at a message to you about 20 seconds after the last one. Doors, windows and locks wait up to three minutes, and everything nobody waits for up to 15 minutes, so that one check covers several updates. These times are fixed. Some updates need no check at all, such as a pull request you merged yourself or a lamp while somebody is home.

If your `.env` or Helm values still set `WADDLEBY_TRIAGE_WINDOW` or `usage.triageWindow`, delete it. It has no effect anymore.

Connectors can mark a change as critical, sending it straight to Pip for its own check (though your pause and mute choices still apply). Pip separately decides whether it warrants an alert during quiet hours, and every external change still needs your approval.

Newer readings can replace queued changes from the same device. Open Activity to inspect grouping, screening and delivery. A connector can be online even when a provider read failed, so check the last successful read and any recorded gaps.

Pip has no daily quota for updates. Before it interrupts you, it sees what it already sent today and asks more of each further update. Everything else goes into your next brief. A connected app that keeps failing interrupts you at most once in 24 hours. Reminders, approval requests and qualifying urgent alerts follow their own rules. An event still needs a background check before Pip can judge its urgency.

You can pause scheduled AI checks and connector checks separately. Quiet hours hold routine updates for the brief while checks continue, and plain reminders cost no AI runs. See how [quiet hours can delay delivery](/docs/notifications/#when-updates-arrive).
