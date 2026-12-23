---
title: Meeting notes
---

You can [prepare for a meeting](#prepare-for-a-meeting) and get [automatic Google Meet recaps](#get-automatic-recaps) in the web client. For local audio capture and manual imports, see [meeting notes on Mac](/docs/mac-notes/).

## Prepare for a meeting

Turn on automatic checks for **Google Calendar**, then under **After meetings**, choose a Meet or Drive account with permission to read notes in the background. Ask in Main Chat for a brief before meetings. To change the lead time, say “Prepare me 20 minutes before meetings.”

For Drive notes, allow **Search files** and **Read file content** for scheduled tasks, and select that Drive account under Calendar's **After meetings**. Pip checks about 20 minutes after the event ends. If notes arrive late, ask in Main Chat to check again.

### Review earlier decisions

For recurring Calendar meetings with automatic recaps, Pip checks earlier decisions from the same series and flags possible reversals with a quote. The next agenda can include open questions, outstanding commitments and changes to linked work. Any suggested updates to minutes, project plans or follow-up messages stay drafts until you approve them. Standalone transcript uploads remain separate.

Once Pip delivers a recap, the next occurrence of that Calendar series can show the last decisions, agenda questions, open promises and recent progress. Check [**Suggested next steps**](/docs/for-you/#check-a-suggestion) in the day leading up to the meeting, or look in your meeting brief. Pip uses up to six recaps from the past 90 days. A matching title alone never joins meetings, and changing the connected account or access can start a fresh history.

For unscheduled Huddles or an imported transcript, share your reviewed notes in the relevant topic and ask Pip to prepare the next agenda there. Those notes stay with that conversation, and follow-up messages remain drafts until you approve them.

## Use a Google Meet transcript

Connect **Google Meet** separately using the [Google account instructions](/docs/google-accounts/). In that account's permissions, set **Check meet transcript** and **Read meet transcript** to **Always allow** for Mac imports (this also lets Pip use those tools in chat). Scheduled reads are a separate choice.

### Import on Mac

On Mac, open **For You → Meeting notes → Google Meet**. Pick your account, paste the link or meeting code, choose a time during that call and select **Check and import when ready**. Keep the window open while Waddleby checks the same occurrence for up to four hours. It can't start Google transcription for you. After the call, review the speaker labels and text before sharing. The imported text passes through your Waddleby server, and no microphone access is needed.

For visible captions, use the optional private Meet companion with everyone's agreement. Save the transcript before closing the tab, then choose **Review a text transcript** on Mac.

### Get automatic recaps

Turn on scheduled reads for the Meet account. Then under **Google Calendar → Permissions**, allow scheduled event checks and select that Meet account under **After meetings**. This sends the transcript to the configured model automatically. On servers with Workspace Events and Pub/Sub configured, enable **Check as soon as Google finishes a transcript** to run sooner. About 20 minutes after the scheduled end, a backup check looks for a finished transcript covering the meeting's midpoint. If Google is still processing, Waddleby can check once more after 30 minutes. It skips missing, ambiguous or oversized results, and automatic recaps are separate requests from manual shares.

See [event-driven Meet recaps](/docs/meet-events/) if you want a recap to start when Google publishes a transcript.
