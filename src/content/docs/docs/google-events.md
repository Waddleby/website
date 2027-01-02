---
title: "Google events"
---

Google can tell Waddleby about a change in Gmail, Calendar or Drive, so Pip notices it within seconds instead of at the next check. This needs v0.1.0-beta.9 or newer. The [regular checks](/docs/events/#set-the-check-frequency) stay on as a backup, because Google sometimes delays or loses an event.

| Service | What triggers it | What you set up |
| --- | --- | --- |
| Gmail | Changes in your inbox | [A Pub/Sub topic](#gmail) |
| Calendar | Changes in your primary calendar | [A public address](#calendar-and-drive) |
| Drive, Docs, Sheets and Slides | Changes to any file you can see | [A public address](#calendar-and-drive) |
| Meet | A finished transcript | [Event-driven recaps](/docs/meet-events/) |
| Tasks, Contacts | Google offers no events | Nothing. Tasks keep the regular checks and Contacts are only read when needed. |

There’s no switch for events. Turn on **Check for changes automatically** for an account in **Settings → Connectors**, and Waddleby registers it with Google. Turn it off to stop.

## Gmail

Gmail sends its events through Google Pub/Sub. Waddleby fetches them, so you don’t need a public address or an open port. Gmail shares the topic with [Meet recaps](/docs/meet-events/), and you can use it without them.

1. If you haven’t set up Meet events, [create the topic, subscription and key](/docs/meet-events/#prepare-google-cloud) in the Google Cloud project that owns your OAuth client.
2. Let Gmail publish to the topic. Replace `waddleby-meet` if yours has another name.

   ```sh
   gcloud pubsub topics add-iam-policy-binding waddleby-meet \
     --member=serviceAccount:gmail-api-push@system.gserviceaccount.com \
     --role=roles/pubsub.publisher
   ```

:::web
3. Add the key to the Google app of this project, as in [Configure the server](/docs/meet-events/#configure-the-server). Repeat all steps for each further Google app, because Google accepts only a topic in the app’s own project.
:::

:::env
3. Add the topic, subscription and key to your server. For Compose, follow [Configure the server](/docs/meet-events/#configure-the-server). With Helm, set `connectors.meetTopic` and `connectors.meetSubscription`, and store the key as `google_pubsub` in your Secret.
:::

4. In **Settings → Connectors**, open Gmail. Set **Search threads** to **Always allow**, turn on scheduled reads and **Check for changes automatically**, then save.

If your organization only shares with its own domain, an administrator has to make an exception for Gmail’s service account. Google sends your address and a history number through Pub/Sub, never the content of a message.

## Calendar and Drive

For these, Google calls your server. It uses the same host as your [Google sign-in callback](/docs/google/#register-the-callback), so that address has to work from the internet.

1. If you can open Waddleby from anywhere, you’re ready. Otherwise [publish only the event path](/docs/events/#let-services-reach-your-server).
2. In **Settings → Connectors**, open Google Calendar or Google Drive, turn on **Check for changes automatically** and save.

Google makes a first call to confirm the address. If it can’t reach your server, Waddleby keeps the regular checks and tries again later. Events for Drive are collected for up to two minutes, because Drive reports every save.

## If events don’t arrive

Look at the gateway’s log.

| Message | What to do |
| --- | --- |
| `callback address not reachable from the internet` | Publish the event path with a public certificate |
| `registration refused; check the topic permission, API and sign-in` | Repeat the permission command for Gmail. Check that the topic is in the same project as your OAuth client. |

Restart the gateway after a fix to try again right away.
