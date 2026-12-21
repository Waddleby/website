---
title: "Data & privacy"
---

The server stores your history. OpenAI processes the context needed for replies.

## What leaves your server

| Feature | Recipient and data | What stays and how to control it |
| --- | --- | --- |
| Chat | OpenAI receives the prompt and relevant context. | History stays on your server. Start with `/private` to skip history, memory and tools. **The message still goes to OpenAI and remains in chat.** |
| File analysis | OpenAI can receive previews and extracted text. | The original stays in the content volume. Remove sensitive details before attaching a file. |
| Live calls | OpenAI processes microphone audio for speech and captions. | Waddleby stores the transcript, without raw audio. Use on-device dictation instead or disable live voice. |
| Custom voices | OpenAI receives a voice description and stores the generated voice. | Choose a stock voice to avoid creation. Review [voice settings](/docs/voice/) before generating one. |
| Meeting recaps | The model provider receives reviewed notes or an automatically retrieved transcript. | Recaps are saved on the server. Disable automatic recaps under **After meetings** or choose **Keep on Mac** for local notes. |
| Connected accounts | Connected services receive permitted requests. Selected updates and evidence can go to the model provider. | Revoke scheduled reads or disconnect the account. Earlier messages and records remain. |
| Hosted screening | When enabled, the scoring provider receives selected event details. | Choose local rules in **Routine → Advanced**. Later AI investigations can still share context. |
| Public research | Search providers can receive the question and any enabled travel filters. | Review the public question and disable automatic filters to omit those details. Reports remain in the topic. |
| Apple Maps and push | Opening Maps shares requested locations with Apple. Push uses generic text and opaque IDs. | Leave maps closed and disable push on devices where you do not want alerts. |

The retention intervals below apply to Waddleby. External services have their own data controls and retention policies.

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

The [approval card](/docs/approvals/) controls external changes such as switching on a light. A saved draft stays in Waddleby. To send a message through Gmail, enable sending in the Google connector and review a separate request showing the exact recipient, subject and body. Waddleby cannot make purchases or book trips.
