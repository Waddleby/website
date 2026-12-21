---
title: Voice mode
---

Use the phone button to talk to Pip. Calls require a server with [live voice enabled](https://github.com/Waddleby/backend/blob/WADDLEBY_RELEASE_TAG/deploy/web.md#live-voice). The API key belongs on the server. Live audio and transcripts use an external provider and can incur charges.

## Make a call

On Mac and iPhone, the phone button starts a live call with the microphone on, using your saved voice and pace. Live calls use API credits. To dictate an editable draft on your device, use the waveform in the message field. The timer starts when the call connects. During calls, Pip hands complex work to GPT-6.3 in the original chat. You can keep talking or hang up while it runs. External changes still require approval. Pip greets you first unless you choose **Wait for me**. OpenAI processes microphone audio and returns captions. Waddleby saves the transcript on your server when the call ends. It saves no raw audio.

Open **Call ended** on Mac, iPhone or web to see who said what. The first excerpt updates when the background model finishes the recap. Ask Pip about the call in that conversation to look up details. Captions can be incomplete, especially after interruptions. On web, keep the tab open until the call is saved and retry any failed upload before leaving.

## Choose how your assistant sounds

If Live voice is enabled, choose one of the three voices shown during setup. For the full list or a new voice, open **Customize voice → All voices** and select a voice or **Generate a custom voice**. For a custom voice, pick Male or Female, choose a personality or keep Match my answers, and select **Generate voice**. The description uses your selected tone, reply approach and delivery choices. Your examples, biography and chat history stay out of it. OpenAI saves the generated voice. Creating it can take a minute.

**Preview** plays a short AI-generated sample without opening the microphone. Marin, Cedar and Coral include English samples you can replay without API charges. Other voices and previews with your custom settings use API credits and are labeled before playback. Finish setup to apply your choice. If creation times out, use **Check saved voice** before creating another.

To change it later, open **Settings → your assistant → Voice mode** on the web or **Reply Style & Voice → Voice mode** on Apple. Choose a saved voice, or expand **Customize voice** to adjust the language and pace, then save. Advanced voice settings include accent, expressiveness, reply timing, interruptions, greeting, answer length and follow-up questions. Voice-only instructions go to OpenAI for calls. Keep private details out. Changes apply to the next call. On Apple you can override the shared voice and pace before starting a call.
