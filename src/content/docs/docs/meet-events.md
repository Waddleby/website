---
title: "Event-driven Google Meet recaps"
---

With only [Google OAuth](/docs/google/), Calendar checks for a recap about 20 minutes after an observed meeting ends. To bring that check forward, you can have Google notify Waddleby through Pub/Sub when the transcript is ready. You don’t need a browser extension, public endpoint or inbound port.

[Gmail events](/docs/google-events/#gmail) use the same topic, subscription and key, with one more permission.

:::web
These instructions need v0.1.0-beta.21 or newer and work for every kind of installation.
:::

:::env
These instructions apply to manual Compose installations. The generator doesn’t include the Pub/Sub overlay. Before you start, check [which service handles connectors](/docs/readiness/#identify-your-installation).
:::

## Prepare Google Cloud

Use the project that owns the existing OAuth web client. [Google's subscription guide](https://developers.google.com/workspace/events/guides/create-subscription) lists billing and API prerequisites. Check Workspace policy and billing before creating resources. An administrator can create these once for a self-hosted installation. The [Meet transcript event](https://developers.google.com/workspace/events/guides/auth) uses the existing Meet account's `meetings.space.readonly` scope.

Use a dedicated topic and pull subscription. Never share the subscription with another application because the listener acknowledges unrelated messages too. For a new installation, run this example once in the correct project with billing enabled.

```sh
PROJECT="$(gcloud config get-value project)"
printf 'Selected project %s\n' "$PROJECT"
```

Confirm the project before continuing. Skip creation steps for resources you already have.

```sh
gcloud services enable meet.googleapis.com workspaceevents.googleapis.com pubsub.googleapis.com
gcloud pubsub topics create waddleby-meet
gcloud pubsub topics add-iam-policy-binding waddleby-meet \
  --member=serviceAccount:meet-api-event-push@system.gserviceaccount.com \
  --role=roles/pubsub.publisher
gcloud pubsub subscriptions create waddleby-meet-pull --topic=waddleby-meet \
  --ack-deadline=120 --enable-message-ordering
gcloud iam service-accounts create waddleby-meet-pull
READER="waddleby-meet-pull@${PROJECT}.iam.gserviceaccount.com"
gcloud pubsub subscriptions add-iam-policy-binding waddleby-meet-pull \
  --member="serviceAccount:$READER" --role=roles/pubsub.subscriber
```

The subscriber needs [consume permission on this subscription](https://docs.cloud.google.com/pubsub/docs/access-control). Do not grant it project-wide access or domain-wide delegation. Use the service account JSON only for Pub/Sub. Google user OAuth continues to authorize the meeting subscriptions and transcript reads.

## Configure the server

:::web
Create a key file for the reader on your computer or in Cloud Shell. If your organization prohibits service account keys, keep timer-based recaps.

```sh
gcloud iam service-accounts keys create waddleby-reader.json --iam-account="$READER"
```

1. Open **Settings → Server** and edit the Google app that belongs to this project.
2. Open **Advanced settings** and choose the file under **Key for instant updates**.
3. Leave the topic and the subscription empty if you used the names above. Otherwise enter both in full, such as `projects/my-project/topics/my-topic`.
4. Save. The app now shows **instant updates**. Delete the downloaded file.

Do the same in the project of every other Google app whose accounts should report changes right away.
:::

:::env
On the Docker host, go to the backend directory and save the subscriber JSON as `private/google_pubsub.json`. Keep it separate from the existing OAuth JSON. Never paste the key into chat or the web form.

If local service account keys are prohibited, keep timer-based recaps. If they’re allowed, you can create the file on the host with the following commands. First make sure you’ve selected the correct gcloud project and `READER`.

```sh
umask 077
test -n "$READER" && test ! -e private/google_pubsub.json &&
  gcloud iam service-accounts keys create private/google_pubsub.json --iam-account="$READER" &&
  chmod 444 private/google_pubsub.json
```

Keep the private directory at mode 0700. The Compose secret mount needs to be readable by the unprivileged container. Include both `google` and `meet-events` in the [app selection](/docs/connectors/#manual-installations). For a Google-only setup run `python3 deploy/prepare.py --apps google meet-events`. Keep `private/apps.json` in `COMPOSE_FILE`. Set the following values in `.env`, replacing `PROJECT_ID` with the actual project ID.

```dotenv
WADDLEBY_MEET_EVENTS_TOPIC=projects/PROJECT_ID/topics/waddleby-meet
WADDLEBY_MEET_EVENTS_SUBSCRIPTION=projects/PROJECT_ID/subscriptions/waddleby-meet-pull
```

Apply the change to the service that owns the account. For source builds, add `--build` to the final command.

```sh
docker compose config --quiet
service=chat
if docker compose config --services | grep -qx gateway; then service=gateway; fi
docker compose up -d --wait "$service"
```
:::

## Enable transcript checks

In web Settings, connect Google Meet and allow **Read meet transcript** and scheduled reads. Then open Google Calendar and allow scheduled reads and automatic checks for **List events**. Under **After meetings**, select that Meet account, turn on **Check as soon as Google finishes a transcript**, and save. Repeat for each calendar.

## Verify and disable

Get consent for a test meeting and make sure it’s visible to the connected calendar before it ends. Google transcription must have been turned on in Meet.

The worker still checks the selected account, scheduled-read policy, exact meeting code and occurrence, quiet hours and budgets. A call that misses the scheduled midpoint or lacks an accessible transcript can be skipped. The app does not join, start transcription or send messages to participants.

The connector checks eligible spaces about every two minutes, starting six hours before a meeting. It requests only `google.workspace.meet.transcript.v2.fileGenerated`, verifies the event through the Meet API and triggers the same one-time recap check as the timer. Workspace subscriptions use a 24-hour lifetime and are renewed near expiry for eligible spaces. The scheduled path stays available during outages. A transcript still being generated can get one more check 30 minutes later.

Look for a single recap in Activity and check the selected service’s log for subscription or delivery warnings. Avoid logging raw event payloads.

### Stop event delivery

Clear the event option and save. Old grants can no longer trigger recaps, and short-lived Workspace subscriptions expire on their own.

:::web
To remove event delivery completely, remove the Google app under **Settings → Server** and add it again without the key. Its accounts then ask for a new sign-in. Retire the subscription, topic and key in Google Cloud after confirming they are unused.
:::

:::env
To remove event delivery completely, rerun `python3 deploy/prepare.py --apps` with all previously selected apps except `meet-events`, recreate the selected service and retire the dedicated subscription, topic and subscriber key after confirming they are unused.
:::
