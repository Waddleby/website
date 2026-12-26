---
title: "Memory"
---

Keep general preferences in **Global** and project details in the topic where they belong. Pip looks up saved notes when they can change an answer.

## Save a preference

In Chat, ask Pip to remember a specific preference you use often.

> Remember that I like at least 20 minutes to change trains, especially when I have camera gear.

Under a reply, **1 memory saved** means Pip added a note, and **1 memory suggested** means one is waiting for your review in Memory. Select the count to read the exact notes from that reply and see whether each is global or belongs to the topic. Choose **Review** to confirm a suggestion or **Edit** to change or forget a note. The count stays in chat after a change, though the original text is no longer available once you edit or forget it. Reading a note stays silent.

From v0.1.0-beta.9, Pip keeps the part of a message that will still hold later. If you add a remark about particular updates, such as “only the invoice one was useful”, Pip rates those updates instead of turning the remark into a rule. A rule for a limited time gets an end date, which you can see on the note. Before saving, Pip also compares the note with what it already knows, so it can replace an outdated note or skip a duplicate.

A standing preference you mention in a project, such as your usual flight choices, can be saved in Global. When you give a trip-specific answer and a lasting preference together, Pip can suggest the preference separately. For example, a departure time can stay with the trip while your preference for trains goes to **Global → Needs review**. Open the memory indicator below the reply to check the exact wording before confirming.

Open **Memory** from the assistant profile to search a conversation's notes. Choose **Needs review** for assumptions and conflicts, and expand supporting messages where available before confirming, changing the category or forgetting a note. Suggested skills have [their own page](/docs/learning/#personal-skills).

## Review what Pip knows

Use the Apple app's **Operating Manual** to tell Pip how to compare options, research a question or write for you. Pick Global or a project, then add a preference or a short writing example. Review suggested patterns before confirming them. An example never authorizes a send.

Select the name at the top of the conversation and choose **Memory** (switch to Main Chat for global notes, or open a topic for its own notes). Use the pencil icon to confirm, change or forget a note. When you archive a topic, Owl can spot preferences that may help elsewhere, and you can check their source and expiry here. Suggestions marked for confirmation stay out of recall until you accept them.

Send `/correct I prefer direct trains. => I prefer the cheapest fare.` to replace an exact note. Use `/forget I prefer the cheapest fare.` to remove it along with memories derived from that revision. A partial match can pause use of several notes for review. Original chat messages and backups are separate.

## Keep details local to a trip

Inside a trip topic, try `/remember We need space for two bikes.` Use `/remember --global` for a preference that applies to every trip. Direct commands save immediately in the **General** category. You can pick a more specific category in the memory editor. **Global** controls where Pip can use a note. In ordinary chat, Pip picks a category based on what you're deciding (for instance, a flight preference can stay under Travel even when a hotel cost affects your choice). Workers can receive selected notes or permission to search a specific category, though later additions stay outside that grant.

Start a message with `/private` to ask about only that text. It skips history, saved memory and tools, though the message still goes to OpenAI and stays in chat. Keep secrets out of messages and notes.

See how to [change your instructions](/docs/profile/) or [review suggestions from Dreamer](/docs/learning/).
