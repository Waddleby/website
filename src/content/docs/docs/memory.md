---
title: "Memory"
---

Keep general preferences in **Global** and project details in the topic where they belong. Pip looks up notes when they can change an answer.

Under a reply, **1 memory saved** means Pip added a note. **1 memory suggested** means you can review it in Memory. Select the count to read the exact notes from that reply and see whether each is global or belongs to the topic. Choose **Review** to confirm a suggestion or **Edit** to change or forget a note. The count stays in chat after a change, but the original text is no longer available if you edit or forget it. Reading a note stays silent.

A standing preference you state in a project, such as your usual flight preferences, can be saved in Global. When you give a trip-specific answer and a lasting preference together, Pip can suggest the preference separately. For example, a departure time can stay with the trip while your preference for trains goes to **Global → Needs review**. Open the memory indicator below the reply to check the exact wording before confirming.

## Review suggestions from Dreamer

Dreamer is a background process that uses [Owl’s model settings](/docs/roles/). It reviews eligible messages for lasting preferences and repeated routines.

Open **Activity → Decision Lab → Outcomes over time** on Apple devices or **Settings → Activity → Outcomes** on the web. Compare recent corrections, suggestions, routines, skill feedback and workflow results with the previous period. A count can prompt a review. Pip still needs supporting examples before recommending a change. Forget a memory, pause or delete a skill, or cancel a routine to reverse an accepted change.

Open **Main Chat → Memory** to see your two most recent memories and learning history entries. Choose **Show more** in either section to browse the rest. In a topic, the same tab shows only its own memories. Select a memory to review, correct or forget it.

With **Learn my routine** on, Dreamer reviews Main Chat and eligible active topics about every two days when you’re idle. Suggestions learned in an active topic stay there. It can consider turns flagged by a topic agent and topics you recently consulted. Archiving a topic queues a separate review of the entire eligible conversation, including earlier messages. Private turns are excluded. Reopening the topic cancels its outstanding review.

Dreamer can suggest a past experience from one clear report. One complete statement of a lasting preference can also become a suggestion for review. A pattern, correction, opportunity or procedure needs two different supporting messages. Confirm memories in Main Chat and review proposed procedures in Skills. A suggestion never starts a task or grants access. Pip can recall relevant confirmed experiences in Main Chat. Forgetting a note removes its learning entries.

For a longer saved memory, a background review may suggest shorter wording. Open the suggestion to compare it with the original. Pip keeps using the original until you accept or edit the change.

## Shape how your assistant helps

During setup, name your assistant and show it how you like to receive updates. Setup answers stay out of the visible chat. Pip can split one message across several parts of your profile. For example, “Help me focus on what matters. Be concise and welcoming. Compare two sources before recommending a route.” describes a role, a voice and a working method.

-   `IDENTITY.md` holds the assistant’s name, color and role.
-   `SOUL.md` describes personality, tone and initiative.
-   `USER.md` describes your background.
-   `MEMORY.md` holds lasting facts and decisions.
-   `AGENTS.md` describes repeatable ways of working.

Select the memory count below a reply to review what was saved. In later chats you can confirm, edit or decline proposed profile changes individually. Asking for more initiative never grants permission to act.

On Mac, open the assistant in Main Chat and choose **Memory → Manage preferences & skills**. Select Operating Manual. Set a voice and working habits across conversations, or choose a topic for its own instructions. About me and Core memory are included automatically only in their own conversation. Confirm suggested changes with the pencil. A private message skips the profile.

When planning together, try “We’d love to see cherry blossoms in Japan next year.” Your assistant can ask how long you have while checking historical bloom dates. Say “Hold off on research” to keep the conversation local to your plans.

## Ask about an earlier decision

Open the conversation where you made the decision. You can ask “Why did we pick this hotel?” or “What changed in our plans since Friday?” In Main Chat, ask Pip to help find the right topic. Open it to discuss its messages, research and documents.

When a reply cites conversation or project evidence, open **Sources checked** beneath it. Look for the date, the passage and whether a newer version replaced it. If a source has changed or you’ve withdrawn it, Waddleby marks it unavailable. A private request skips this lookup.

## Save a preference

Open **Memory** from the assistant profile to search a conversation’s notes and procedures. Choose **Needs review** for assumptions, conflicts and suggested skills. Where available, expand supporting messages before confirming, changing the category or forgetting a note. Skills never authorize external actions.

In Chat, ask Pip to remember a specific preference you use frequently.

> Remember that I like at least 20 minutes to change trains, especially when I have camera gear.

## Review what Pip knows

Use the Apple app’s **Operating Manual** to tell Pip how to compare options, research a question or write for you. Choose Global or a project, then add a preference or a short writing example. Review suggested patterns before confirming them. An example never authorizes a send.

Open the conversation inspector and choose **Memory**. Switch to Main Chat for global notes or open a topic for its own notes. Use the pencil to confirm, change or forget a note. When you archive a topic, Owl can identify preferences that may help elsewhere. You can check their source and expiry here. Suggestions marked for confirmation stay out of recall until you accept them.

Send `/correct I prefer direct trains. => I prefer the cheapest fare.` to replace an exact note. Use `/forget I prefer the cheapest fare.` to remove it and memories derived from that revision. A partial match can pause use of several notes for review. Original chat messages and backups are separate.

## Connect people, places and projects

In **Memory**, select Global or a topic and open **People, Places & Projects**. Connect the same room name to its thermometer and light. You can also link a person to a sender or a trip to a booking reference.

> The temperature sensor on my desk and the desk lamp are both in the study. Remember that.

Try “How warm is the study?” Review, edit or forget links in the same view. A connection to a different account makes the old links inactive. Naming a device gives Pip no extra control over it.

## Keep details local to a trip

In a trip topic, try `/remember We need space for two bikes.` Use `/remember --global` for a preference that applies on every trip. Direct commands save immediately in the **General** category. **Global** controls where Pip can use a note. Choose a more specific category in the memory editor. In ordinary chat, Pip chooses a category based on what you’re deciding. For example, a flight preference can stay under Travel even if the cost of a hotel affects your choice. Workers can be given selected notes or permission to search a specific category. Later additions stay outside that grant.

Start a message with `/private` to ask about just that text. This skips history, saved memory and tools. The message still goes to OpenAI and remains in chat. Keep secrets out of messages and notes.

## Personal skills

When you repeat a workflow in one conversation, Pip can suggest a procedure in **For You → Personal skills**. Try summarizing two sets of workshop notes in the same format. Edit the proposed steps before enabling them. A saved procedure cannot authorize an action. You can pause or delete it at any time.
