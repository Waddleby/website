---
title: "Data & privacy"
---

The server stores your history. OpenAI processes the context needed for replies.

## Conversation history

Messages are saved in PostgreSQL on your host. Earlier messages that were never submitted for inference stay out of future prompts.

## Shared files

The server stores the original in the [private content volume](/docs/content/) when you send a file. Incomplete uploads expire after 24 hours. Apple devices recognize text in photos and scanned PDF pages locally. The model receives the filename, a smaller preview and up to 8 KiB of recognized text for photos, or text up to 32 KiB from a document. PDF extraction covers up to 64 pages. If no text is found, only the first page is previewed. Recognition can miss a line or misread a number. Check the original if the details matter.

## What reaches the model

New requests can include recent conversation turns, notes retrieved on demand and a summary of relevant work. OpenAI processes that context. Research requests can also use web search. Connector decisions can include selected device changes, saved notes, local time, initiative and active topic names. Apple Push alerts carry generic text and opaque identifiers.

## Retention

The worker cleans up unfinished uploads and short-lived connector context. This does not erase messages already in chat or copies in your backups. See [the cleanup intervals](/docs/readiness/#usage-and-privacy). Disconnect accounts you no longer use, and keep the database, file snapshots and credentials together under your own backup retention policy.

## Owner access

Keep your password, setup codes and files under `private/` out of logs and messages. Use **Settings → Devices → Remove** to revoke a paired device. Disconnecting in the app clears its local key.

## Drafts and approvals

The [approval card](/docs/connectors/) controls external changes such as switching on a light. A saved draft stays in Waddleby. To send a message through Gmail, enable sending in the Google connector and review a separate request showing the exact recipient, subject and body. Waddleby cannot make purchases or book trips.
