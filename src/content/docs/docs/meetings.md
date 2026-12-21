---
title: Meeting notes
---

## Take meeting notes on Mac

Open **For You → Meeting notes**, or choose **Take notes** next to a calendar event. Select the meeting app and language. Get everyone’s agreement before starting. Waddleby transcribes audio from the whole selected app, including other tabs. Headphones help prevent echo. Pip never joins your meeting.

On macOS 27.3 or later, turn on **Settings → Notifications → Offer to take notes in Slack Huddles**. Allow notifications. In **System Settings → Privacy & Security → System & App Protection Override**, add the running Waddleby app and choose only Slack. This grants control of Slack. Waddleby checks audio activity and looks for Huddle controls locally. It needs no Slack connector. Keep Waddleby running. Pause All and local quiet hours suppress prompts.

When you join a Huddle in Slack’s Mac app, choose **Review** or **Skip**. Review opens the audio options. Your microphone is off by default for Slack notes. If you include it, muting in Slack can still leave your microphone live in Waddleby. Confirm everyone agrees and choose **Start taking notes**. Notes opened from a prompt pause if the Huddle can’t be confirmed and go to review when Waddleby detects the end. You can always stop manually.

For optional Slack speaker suggestions, choose **Suggest names from speaking tiles** before starting and keep the full Huddle window open. During transcription, Waddleby reads profile labels inside participant tiles. Open **Review speaker suggestions** and expand a name to confirm or remove it for each turn. Confirm remaining turns together only if every label is correct. Gaps or a slow tile update can leave a speaker unnamed. When sharing, any unconfirmed label becomes Meeting. Overlap, a hidden grid or missing labels can leave a turn labelled Meeting.

Pause to stop capture temporarily. Choose **Stop and review** to correct words and identify speakers. Microphone and Meeting label the two audio sources. They cannot identify everyone in the room. Save a local copy before quitting the app. Discard clears the local draft.

**Hybrid** is the default. After review, choose a conversation and select **Share for recap**. Only the reviewed text and meeting title are shared. Waddleby stores them on your server and uses OpenAI for the recap. The model receives the transcript without your chat history or connector access. Waddleby copies the original lines for commitments into a linked document. Review who promised what before acting. Pip can track an explicit promise from an identified speaker. Anonymous or uncertain turns remain in the recap for review. No follow-up is sent automatically.

Choose **Keep on Mac** for a local transcript without an AI recap. Use **Save locally** before quitting. Audio is never saved or uploaded by Waddleby. Each share supports up to 192 KiB of text. Longer transcripts need separately reviewed parts. If a send fails, retry it in Chat using the saved outbox entry.

## Use a Google Meet transcript

Connect **Google Meet** separately using the [Google Workspace instructions](/docs/connectors/#google-workspace). In that account’s permissions, set **Check meet transcript** and **Read meet transcript** to **Always allow** for Mac imports. This also allows Pip to use those tools in chat. Scheduled reads are a separate choice.

On Mac, open **For You → Meeting notes → Google Meet**. Choose your account, paste the link or meeting code and choose a time during that call. Use **Check and import when ready**. Keep the window open. Waddleby checks the same occurrence for up to four hours. It cannot start Google transcription for you. After the call, review the speaker labels and text before sharing. The imported text passes through your Waddleby server. No microphone access is needed.

For automatic recaps instead, enable scheduled reads for the Meet account. Under **Google Calendar → Permissions**, allow scheduled event checks and choose that Meet account under **After meetings**. This sends the transcript to the configured model automatically. On servers with Workspace Events and Pub/Sub configured, enable **Check as soon as Google finishes a transcript** to run sooner. A backup check looks for a finished transcript covering the meeting’s midpoint about 20 minutes after the scheduled end. If Google is still processing, Waddleby can check once more after 30 minutes. It skips missing, ambiguous or oversized results. An automatic recap and a manual share are separate requests.

The optional Chromium companion in the `extension` folder of the `meet-extension` repository (for users with repository access) offers a shortcut inside Meet. If Google isn’t transcribing, you can use the extension menu to collect visible captions with everyone’s agreement. Save the text file before closing the tab. Choose **Review a text transcript** on Mac to open it.

See [event-driven Meet recaps](/docs/meet-events/) to start a recap when Google publishes a transcript.
