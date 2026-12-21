---
title: "Codex setup"
---

Use your ChatGPT account to enable replies, planning and follow-ups on your server.

## Sign in

The [setup script](/docs/#start-the-server) starts the agent, checks for a session and prompts for device sign-in when needed. Complete the official login on your own device. Keep your code private.

## Check the connection

From the backend folder, check the login inside the running container. Codex keeps its session in a Docker volume, separate from any login on the host.

```sh
docker compose -f compose.waddleby.yaml exec agent codex login status
```

If sign-in has expired, run `sh setup.sh` again. After sign-in, send a fresh question in Chat.

## Choose a model

Open **Models** in the [generator](/configure/). Choose Recommended unless you want to tune individual roles. Waddleby checks which models, reasoning levels and speeds your account supports. The recommended setup uses GPT-6.2 Sol for Wren’s first pass and GPT-6.3 Astra for the other roles. Direct conversations in Main Chat and topics use Priority when available. Background work runs at standard speed. Pip, Wren and Owl use low reasoning. Robin, Kite and Lark use medium, with high reasoning for complex Kite investigations. Open **Models → Advanced** to change a role’s model, reasoning or speed. The Lightweight preset uses Sol at standard speed. Thorough gives Robin and Lark more reasoning and raises Kite to High. You can change or disable Kite’s separate escalation profile. A custom model ID must be available to your account.

On Mac and iPhone, the phone button starts a live call with the microphone on, using your saved voice and pace. Live calls use API credits. To dictate an editable draft on your device, use the waveform in the message field. The timer starts when the call connects. During calls, Pip hands complex work to GPT-6.3 in the original chat. You can keep talking or hang up while it runs. External changes still require approval. Pip greets you first unless you choose **Wait for me**. OpenAI processes microphone audio and returns captions. Waddleby saves the transcript on your server when the call ends. It saves no raw audio.

Open **Call ended** on Mac, iPhone or web to see who said what. The first excerpt updates when the background model finishes the recap. Ask Pip about the call in that conversation to look up details. Captions can be incomplete, especially after interruptions. On web, keep the tab open until the call is saved and retry any failed upload before leaving.

Try “Wait for the hotel to confirm before preparing my arrival notes.” Pip can link tasks to expected outcomes, park an investigation until evidence arrives or schedule a private check-in with another worker. A check-in alone never authorizes a booking or a send.

For You can suggest a next step based on your existing tasks, promises or Home Assistant activity. Choose **Dismiss suggestion** to hide that example across devices, or **Undo** to restore it.

Right-click a message on Mac or touch and hold it on iPhone to choose **Reply**. Select the quote to return to the original. Use **Answer in Composer** for a specific question and **Correct Answer** to follow up on an earlier decision. Your original answer stays in history.

Ask for a chart, budget, comparison, timeline or map. Open the map only when you want to view locations with Apple Maps. A date picker and checklist let you review your choices before sending them.

Open a private review’s progress to inspect individual findings. Choose **Review details** to correct all active reviewers, exclude one, retry a failed part or cancel the group. In a topic’s Decisions section, **Review impact** prepares a message you can edit before sending.

When Pip asks a question, select one or more options as indicated. You can add a note or type a different answer. Choose **Send Answer** when you’re ready. Your choice stays on this device until you send it. Select the saved answer to see all the original options, with your selections marked. This view is read-only. It also works after you type your own answer or reopen the chat on another device.

If a reply asks for several approvals, open the group and select the actions you want. The button shows how many will run and how many will be skipped. Close the sheet to decide later. Pip returns to that conversation once they all settle and reports what happened. A further change requires a new approval. If a result is uncertain, check the original app before trying again.

Answering a question never sends an email or changes a device. A separate approval shows the exact action and lets you accept it once or decline.

Already have a project? Ask for a document, a change or research in Main Chat and name the topic. Pip can take the request there and leave you a link. If several topics match, choose one on the question card. Say “keep this in Main Chat” when you only want a quick answer.

Ask “Stress-test the itinerary, budget and risks before I commit.” Pip can run independent private reviews and combine them as soon as they finish. For a later return, specify a time. Open the progress line beneath the reply to read individual findings. While a group is collecting, send a correction to one reviewer or cancel its contribution.

Open the research heading to see reported sites and cited pages. Choose **Open report** to read the document. On Mac, choose **Open in Window** to work alongside chat. Choose **Edit** to change Markdown, review the differences and save a version. Select saved text in the editor and choose **Ask Pip about selection** to prepare a draft in the original conversation. Review it before sending. The version picker lets you compare and restore earlier text.

Give a topic a goal and a next step. When a manual task is ready, Pip can prepare a checklist or draft in **Project Review** without sending anything. A time-sensitive decision can get a later check before its deadline. Dismiss a draft to hide it until the work changes.

Open **Research** in the topic overview to compare report versions. The source list identifies new and removed links. A listing that becomes available again on the same dates can appear in For You. Always check availability before choosing.

Open **Memory** from the assistant profile to search a conversation’s notes and procedures. Choose **Needs review** for assumptions, conflicts and suggested skills. Where available, expand supporting messages before confirming, changing the category or forgetting a note. Skills never authorize external actions.

### Set work hours and personal boundaries

In Main Chat, say “I work Monday to Friday from 09:00 to 17:00” and “Save routine personal updates for a brief called After work. Let important ones through.” Pip keeps working in the background. Work updates and questions wait for work hours unless critical. During work, important and critical personal updates can still reach you.

The brief follows the end of your workday in the server’s time zone. It appears only when there are updates to share. Quiet hours and existing delivery limits still apply. For a separate recurring agenda, ask for a named brief below.

Choose **Project Context → Area → New Area…** to add an area. Set hours and delivery rules in Notifications. Try “I lead Sample Studio at work” or “Save a preference for my Garden club area only. Use metric units in planting plans.” An area note can inform confirmed projects in that area. Notes kept in a single topic stay there. Unclassified items follow normal delivery rules and stay out of area-specific agendas.

### Choose your briefs

Ask Pip in Main Chat, “Give me a Lunch brief at 12:30 on weekdays with pending decisions and today’s remaining meetings.” Or open a project and ask, “Every Friday at 16:00, send me a Wrap-up with completed tasks and next steps.”

Open **Tasks → Routines** to create, edit, pause or delete a routine. Choose a time in the server’s time zone, watch for changes, or check for meetings starting in the next 15 minutes. A condition like “A decision is pending” limits when the routine runs. Change watches start from the current snapshot.

Pick decisions, next steps, completed work, deadlines, reminders or follow-through. Follow-through surfaces stalled tasks, unanswered questions and newly cleared dependencies. Only Main Chat can combine visible projects or check a connected calendar. Choose **Across projects** to flag tight handoffs and overlapping plans. Costs in different currencies stay separate.

By default, named routines skip unchanged entries. Choose **Full recap** to see all matching items on each scheduled run. A focus like “Lead with the most urgent decision” guides Pip’s recommendation. If the recommendation is unavailable, the current facts can still arrive. Quiet hours delay delivery. Empty briefs stay silent.

**Post Preview** adds a sample using current facts to the destination chat. It skips AI, push and delivery history. The built-in morning plan, evening recap and meeting notices remain independent. A routine can surface a draft. Open it to review the exact action before approving or declining.

For shorter replies, open web Settings, choose your assistant and set Level of detail to Brief. Ask for a different style for just one message whenever needed.

Photos appear in the message box as soon as an image preview is ready. You can send before local text recognition finishes. In that case Pip sees the image without extracted text. Open the sent thumbnail for Quick Look or use the menu to save the original. Reply counts jump to quoted or delayed answers in the loaded conversation.

When you repeat a workflow in one conversation, Pip can suggest a procedure in **For You → Personal skills**. Try summarizing two sets of workshop notes in the same format. Edit the proposed steps before enabling them. A saved procedure cannot authorize an action. You can pause or delete it at any time.

To teach Pip a local procedure, add a trusted `skills/<name>/SKILL.md` in the backend directory. The agent reads changes between turns. Keep private details and keys out of guides. They can reach the model and cannot grant new permissions. Run `go run ./cmd/waddleby eval --skills-dir ./skills` from the backend checkout to check the synthetic examples without using model quota.
