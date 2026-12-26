---
title: Commitments and follow-ups
---

A commitment tracks a promised result. Tell Pip who owes what, when it’s due and how to tell whether it happened. If you need something at a fixed time instead, [schedule a reminder](/docs/reminders/#schedule-a-reminder).

## Track a commitment

> Lake Hotel promised to send the booking confirmation by Friday at noon. Follow up with me if it hasn’t arrived.

Open **For You** or **Tasks** to see what Pip is waiting for. From there, you can mark it done, change the deadline or stop tracking it. Unlike a reminder that fires at a fixed time, a commitment can finish early if Pip spots evidence in a matching update.

Waiting uses no model calls. A connected account can supply evidence during its usual checks, depending on the source and your filters. If Pip can't confirm the outcome by the deadline, it asks you once in chat or your next brief. Pip won't contact the hotel for you.

Pip can pick up promises in chat, call recaps, authorized meeting notes, Slack and incoming mail. Because automatic Gmail checks see only the sender and subject, Pip can miss promises that appear only in the body. If no deadline is stated, Pip checks back in two days. In Proactive mode, a long-standing deadline can get an advance reminder in the last 90 minutes, subject to quiet hours and notification limits.

## Link a task or merge duplicates

In **Tasks**, open a commitment and check **Sources and progress**. Pip can match a unique Linear workspace or GitHub repository reference to a recent assignment. If the wording is similar, Pip suggests a link for you to review. Choose **Link** or **Keep separate**, or pick a task from a connected app yourself. Unlinking leaves the task unchanged in that app.

To keep one reminder for two similar promises, open the one with the deadline you want to keep and combine the possible duplicate. You can choose **Undo combination** while the primary commitment is open. A new issue, a draft or a missing notification doesn't prove the work is done.

## Watch two services for proof

> Watch Gmail and Linear for NORTH-714. By Friday at noon I need confirmation that the final figures arrived. A draft doesn’t count.

Name both connected services, one shared reference and what counts as proof, then open the commitment to see the watches. Either original account can supply evidence, though changing accounts won't transfer the watch. This works with Google, GitHub, Linear and Notion when the reference and proof are visible in an update. A follow-up tied to a sent message stays with the original conversation.

## Follow a reply after sending

If an email or comment expects an answer, expand **After delivery** on the approval card to review the goal and the unsent follow-up. The 48-hour check starts only after the connector confirms the send.

A reply saying “we’ll check” leaves the outcome open because Pip looks for evidence of the actual change. For a booking with a matching reference, the calendar and confirmation need to agree. Open the commitment in **For You** or **Tasks** to stop tracking or change the check-in time.

If a draft is available, edit it and choose **Prepare for Review**, then check the new message in chat before approving it. Each send needs its own approval. When a reply arrives or Waddleby can't verify the conversation, check the source before making another request.

## Questions nobody answered

From v0.1.0-beta.9, **For You** can remind you of something you asked that got no answer for three working days. Choose the suggestion and Pip drafts a follow-up for you to approve.

| Service | What Pip looks for | Set to **Always allow** |
| --- | --- | --- |
| Gmail | An email where you asked something and had the last word | **Search threads** and **Get message** |
| Slack | Your question in a direct message, in a thread or to someone you mentioned | **Read channel** and **Read thread**, with live messages on |
| GitHub | Your pull request waiting for a requested review, or your question as the last comment | **Search pull requests** and **Issue read** |
| Linear | Your question as the last comment on an open issue | **List issues** and **Query issue activity** |

Change these in **Settings → Connectors** for each account, and turn on scheduled reads. Gmail, GitHub and Linear also need automatic checks. To stop, set one of the two reads back to **Always ask**.

Pip only suggests what really needs an answer. It skips thanks, “let me know if you have questions” and plans that have passed, and stays quiet when it isn’t sure. For that, your model sees who you asked, the subject and a few sentences you wrote. Waddleby deletes those sentences afterwards.

Pip can’t see an answer by phone or in another app, so dismiss the suggestion if you already have one. For an account marked as work, suggestions wait while you’re off or on vacation. Discord isn’t included, because reading more with a personal account raises the risk of Discord closing it.
