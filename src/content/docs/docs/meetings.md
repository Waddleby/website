---
title: Meeting notes
---

You can [prepare for a meeting](#prepare-for-a-meeting) and use [automatic Google Meet recaps](#get-automatic-recaps) with the web client. For local audio capture and manual imports, see [meeting notes on Mac](/docs/mac-notes/).

## Prepare for a meeting

Enable automatic checks for **Google Calendar**. Under **After meetings**, select a Meet or Drive account with permission to read notes in the background. In Main Chat, ask for a brief before meetings. To change the lead time, say “Prepare me 20 minutes before meetings.”

For Drive notes, allow **Search files** and **Read file content** for scheduled tasks. Choose that Drive under Calendar’s **After meetings**. Pip checks about 20 minutes after the event. Ask in Main Chat to check again if notes arrive late.

### Review earlier decisions

For recurring Calendar meetings with automatic recaps, Pip checks earlier decisions from the same series and flags possible reversals with a quote. The next agenda can include open questions, outstanding commitments and changes to linked work. Suggested updates to minutes, project plans or follow-up messages stay drafts until you approve them. Standalone transcript uploads remain separate.

Once Pip delivers a recap, the next occurrence of that Calendar series can show the last decisions, agenda questions, open promises and recent progress. Look in **For You → Suggested next steps** in the day before the meeting or in your meeting brief. Pip uses up to six previous recaps from the past 90 days. A matching title alone never joins meetings. Changing the connected account or access can start a fresh history.

For unscheduled Huddles or an imported transcript, share reviewed notes in the relevant topic. Ask Pip to prepare the next agenda there. These notes stay with that conversation. Follow-up messages remain drafts until you approve them.

## Use a Google Meet transcript

Connect **Google Meet** separately using the [Google account instructions](/docs/google-accounts/). In that account’s permissions, set **Check meet transcript** and **Read meet transcript** to **Always allow** for Mac imports. This also allows Pip to use those tools in chat. Scheduled reads are a separate choice.

### Import on Mac

On Mac, open **For You → Meeting notes → Google Meet**. Choose your account, paste the link or meeting code and choose a time during that call. Use **Check and import when ready**. Keep the window open. Waddleby checks the same occurrence for up to four hours. It cannot start Google transcription for you. After the call, review the speaker labels and text before sharing. The imported text passes through your Waddleby server. No microphone access is needed.

For visible captions, use the optional private Meet companion with everyone’s agreement. Save the transcript before closing the tab and choose **Review a text transcript** on Mac.

### Get automatic recaps

Enable scheduled reads for the Meet account. Under **Google Calendar → Permissions**, allow scheduled event checks and choose that Meet account under **After meetings**. This sends the transcript to the configured model automatically. On servers with Workspace Events and Pub/Sub configured, enable **Check as soon as Google finishes a transcript** to run sooner. A backup check looks for a finished transcript covering the meeting’s midpoint about 20 minutes after the scheduled end. If Google is still processing, Waddleby can check once more after 30 minutes. It skips missing, ambiguous or oversized results. An automatic recap and a manual share are separate requests.

See [event-driven Meet recaps](/docs/meet-events/) to start a recap when Google publishes a transcript.
