---
title: "Review a change"
---

Answering a question never sends an email or changes a device. A separate approval shows the exact action and lets you accept it once or decline.

## Choose tool permissions

Slack, Google and Discord come with built-in tools. You can manage [Discord permissions](/docs/discord/) in the profile. For GitHub, Linear and Notion, Waddleby loads the tools when you connect and sets [starting permissions](/docs/connectors/#starting-permissions). For other remote MCP servers, open the account and choose **Discover tools**. New or changed tools on those servers start **Blocked**. Expand a row to inspect the exact tool name and server description, or use the group menu to update every tool in that group at once. Mixed means tools in the group have different rules. Always allow is available only for reads, and Always ask puts actions from the same reply into one review.

## Review the request

Check each account and destination. You can edit Gmail, Slack and Discord message text before approving. A different recipient requires a new request. An email shows the address it’s sent from. Open the request in the original conversation or **For You**, in the app or on the web.

For a Calendar RSVP, **Decline invitation** sends a negative response while **Don’t send** leaves the invitation unchanged. Expand **Exact request** to inspect the exact arguments. Hidden characters are written out, so the text you see is the text that is sent. With **Notify when I’m needed** turned on, a push opens the review on your paired Apple device. Opening a notification never authorizes an action. Pip reports the outcome in the original conversation.

Pending requests survive a server restart. If the server restarts while submitting an action, you may not know whether it went through. The card then says **Couldn’t confirm** and links to the app. Check there before trying again. Blocking a tool stops future calls, but it can't undo completed actions or erase earlier messages and observations.

## How long a request waits

The card says until when. An email, a file change or a comment waits for up to 24 hours. An answer to an invitation ends when the meeting starts, and a message to a chat channel after four hours. A light, a lock and a workflow step keep ten minutes, because they belong to the moment you asked. If you change an account or its permissions, its open requests end at once. You get at most one silent reminder before something ends that others wait for.

When you approve, Waddleby first checks the app again. If the meeting moved or someone wrote in the conversation since, nothing is sent and the card says what changed. An expired or changed request offers **Ask again** for a day. That makes a new request from what is true now, which you review like any other.

**Check first** on a card points out something unusual: an address you never wrote to or one that looks almost like a known one, a text with what looks like a password or bank number, a detail from another conversation, or many recipients. Fixed rules find it, not the model. It never blocks you, and a card without it isn't a promise that all is well.

## Review several actions

When a reply asks for several approvals, they share one card. Open it and decide each action, or choose **Later** to leave it open. Closing the review decides nothing. Pip returns to that conversation after each decision and reports what happened. What you left open keeps waiting. Any further change requires a new approval. If a result is uncertain, check the original app before trying again.

To change what Pip can request, see [connector permissions](/docs/connectors/).
