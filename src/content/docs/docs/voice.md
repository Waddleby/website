---
title: Voice mode
---

Use the phone button to talk to Pip. Calls require a server with [live voice enabled](https://github.com/Waddleby/backend/blob/WADDLEBY_RELEASE_TAG/deploy/web.md#live-voice). Live audio and transcripts use an external provider and can incur charges.

:::web
To enable calls, add an OpenAI key under **Settings → Server → Calls** and choose **Test**. Under **Advanced settings** you can enter the address and model of another provider that offers the same live sessions.
:::

## Make a call

On Mac and iPhone, the phone button starts a live call with your microphone on, using your saved voice and pace. Live calls use API credits. If you'd rather dictate an editable draft on your device, use the waveform in the message field. The timer starts when the call connects. During a call, Pip hands complex work to GPT-6.3, so you can keep talking or hang up while it runs. External changes still require approval. Pip greets you by name first unless you choose **Wait for me**. If the chat has something unfinished from the last two hours, Pip can ask about that. OpenAI processes your microphone audio and returns captions. When the call ends, Waddleby saves the transcript on your server, but it doesn't save raw audio.

What you say and what Pip answers stays with the call. The chat gets one **Call ended** card with the topics, documents and work that came out of it. If Pip asks you something, just say your answer or choose it on the screen. Approvals always need a click. A question you leave open moves to the chat when you hang up, and so does an answer that arrives later.

On a phone, a call fills the screen, both in the iPhone app and on the web. Minimize it to use the app while you talk. The call then stays on screen as a small bar with Mute and End. On a computer, the call is that bar from the start, in the Mac app and on the web. It takes the place of Pip’s picture at the top. Open it to read what was said. If Pip asks something, the bar shows the question with an **Answer** button.

**Stop speaking** interrupts Pip and turns its voice off until you choose **Turn voice on**. Captions keep running.

Open **Call ended** on Mac, iPhone or the web to see who said what. The first excerpt updates once the background model finishes the recap, and you can ask Pip about the call in that conversation to look up details. Captions can be incomplete, especially after interruptions. On the web, keep the tab open until the call is saved. Waddleby tries again by itself and shows **Retry saving transcript** if that doesn't work.

## Choose how your assistant sounds

When Live voice is enabled, pick one of the three voices shown during setup. For the full list or a custom voice, open **Customize voice → All voices** and select a voice or choose **Generate a custom voice**. To generate one, pick Male or Female, choose a personality or keep Match my answers, and select **Generate voice**. The description uses your selected tone, reply approach and delivery choices, while your examples, biography and chat history stay out of it. OpenAI saves the generated voice, and creating it can take a minute.

**Preview** plays a short AI-generated sample without opening the microphone. Marin, Cedar and Coral include English samples you can replay without API charges. Other voices and previews with custom settings use API credits and are labeled before playback. Finish setup to apply your choice. If creation times out, use **Check saved voice** before generating another one.

To change Pip's voice later, open **Settings → your assistant → Voice mode** on the web, or **Reply Style & Voice → Voice mode** on Apple. Pick a saved voice, or expand **Customize voice** to adjust the language and pace, then save. Advanced voice settings cover accent, expressiveness, reply timing, interruptions, greeting, answer length and follow-up questions. Because voice-only instructions go to OpenAI for calls, leave private details out. Changes apply to the next call. On Apple, you can override the shared voice and pace right before starting a call.
