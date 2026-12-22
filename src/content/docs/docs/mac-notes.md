---
title: Meeting notes on Mac
---

Use the [private Mac app](/docs/apps/) to transcribe a meeting locally. You can keep the notes on your Mac or share the reviewed text for a recap.

## Take meeting notes on Mac

Open **For You → Meeting notes**, or choose **Take notes** next to a calendar event. Pick the meeting app and language, and get everyone's agreement before starting. Waddleby transcribes audio from the entire selected app, including other tabs. Headphones help prevent echo. Pip never joins your meeting.

## Set up Slack Huddles

On macOS 27.3 or later, turn on **Settings → Notifications → Offer to take notes in Slack Huddles** and allow notifications. In **System Settings → Privacy & Security → System & App Protection Override**, add the running Waddleby app and choose only Slack. This grants control of Slack. Waddleby checks audio activity and looks for Huddle controls locally without a Slack connector. Keep Waddleby running. Pause All and local quiet hours suppress prompts.

When you join a Huddle in Slack's Mac app, choose **Review** or **Skip**. Review opens the audio options. Your microphone is off by default for Slack notes. If you include it, muting in Slack can still leave your microphone live in Waddleby. Confirm that everyone agrees, then choose **Start taking notes**. Notes opened from a prompt pause if the Huddle can't be confirmed and move to review when Waddleby detects the end, though you can always stop manually.

For optional Slack speaker suggestions, choose **Suggest names from speaking tiles** before starting and keep the full Huddle window open. During transcription, Waddleby reads profile labels inside participant tiles. Open **Review speaker suggestions** and expand a name to confirm or remove it for each turn. Confirm the remaining turns together only if every label is correct. Gaps or slow tile updates can leave a speaker unnamed. When you share the notes, any unconfirmed label becomes Meeting. Overlapping speech, a hidden grid or missing labels can also leave a turn labelled Meeting.

## Review and save the transcript

Pause to stop capture temporarily, or choose **Stop and review** to correct words and identify speakers. Microphone and Meeting label the two audio sources. They can't identify everyone in the room. Save a local copy before quitting the app. Discard clears the local draft.

**Hybrid** is the default. After review, pick a conversation and select **Share for recap**. Only the reviewed text and meeting title are shared. Waddleby stores them on your server and uses OpenAI for the recap. The model gets the transcript without your chat history or connector access. Waddleby copies the original lines for commitments into a linked document. Review who promised what before acting. Pip can track an explicit promise from an identified speaker, while anonymous or uncertain turns stay in the recap for review. No follow-up is sent automatically.

Choose **Keep on Mac** for a local transcript without an AI recap, and use **Save locally** before quitting. Waddleby never saves or uploads audio. Each share supports up to 192 KiB of text, so longer transcripts need separately reviewed parts. If a send fails, retry it in Chat from the saved outbox entry.
