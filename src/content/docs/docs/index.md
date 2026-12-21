---
title: "Quickstart"
---

Run Pip on your own server and open your first chat in a browser. The web client is included. You can add [private Apple clients](/docs/apps/) later if you have access.

**[Install the prebuilt release](/docs/releases/)** on Linux AMD64 or ARM64. Download and verify the bundle, then run the installer in the extracted folder. You don’t need a source checkout or a Go compiler.

[See how the server works](/docs/architecture/) · [Deploy on Kubernetes](/docs/releases/#kubernetes) · [Upgrade an existing server](/docs/operations/)

## Before you start

Use Docker with Compose v2.24.4 or newer and Python 3. You’ll need a compatible ChatGPT account for AI replies. Keep your workspace on a trusted host.

- **Prebuilt installation** — follow [Verify the downloads](/docs/releases/#verify-the-downloads) first. Continue below in the extracted folder.
- **Source installation** — use this path for development or the [configuration generator](#use-the-configuration-generator-instead). Clone the backend in a fresh directory.

```sh
git clone https://github.com/Waddleby/backend.git
cd backend
```

## Start with Docker Compose

For a fresh install, choose [local access](#on-the-docker-host) or [HTTPS](#with-https). Both paths use the same installer. It pulls pinned images for a release and builds locally for a source checkout. If you’re using the generator, skip to [the bundle instructions](#use-the-configuration-generator-instead).

### On the Docker host

```sh
python3 deploy/install.py
```

Follow the device sign-in prompt in your terminal. To try enrollment without using a provider, run `python3 deploy/install.py --skip-login` instead and stop at the ChatGPT step.

Open [127.0.0.1:8080](http://127.0.0.1:8080) on this computer. Run `docker compose logs chat` privately to find the temporary password, then go to [First sign-in](#first-sign-in).

### With HTTPS

Choose [how Caddy will get its certificate](/docs/server/#https-with-caddy). Replace `pip.example.com` with a DNS hostname you control. Put these lines in a private `.env` beside `compose.yaml`. Keep `deploy/compose/caddy.yaml` last.

```dotenv
COMPOSE_FILE=compose.yaml:deploy/compose/caddy.yaml
WADDLEBY_HOST=pip.example.com
```

To connect apps, follow the [manual installation instructions](/docs/connectors/#manual-installations) before starting the stack.

For a private CA, add `WADDLEBY_CADDY_TLS="tls internal"` to that file. Run the following in the backend folder.

```sh
chmod 600 .env
python3 deploy/install.py
docker compose logs chat
```

Use `python3 deploy/install.py --status` to check the stack. If the installer finds an existing workspace, follow [Backups & upgrades](/docs/operations/) instead of starting over. See [installation diagnostics](/docs/readiness/#diagnostics) for common errors.

Check that `curl -i https://pip.example.com/readyz` returns HTTP 204, then go to [First sign-in](#first-sign-in). For a private CA, use [the local certificate instructions](/docs/server/#https-with-caddy). Keep the logs private. They contain the temporary password.

## Use the configuration generator instead

The generator follows published backend releases. While the first beta is the only release, it uses newer source that runs the gateway separately. Each ZIP keeps its original version. Use the checkout command at the top of `setup.sh` in a fresh backend clone before running setup. Keep its ZIP separate from the prebuilt release archive. Enter your DNS hostname and choose a certificate option. Follow the five steps, or choose **Use defaults** to review the remaining defaults. Select **Download setup bundle**. Extract the ZIP in your backend folder next to the Dockerfile. Keep `deploy/Caddyfile` in its subdirectory. If you customized that file, compare it before replacing it.

[Open configuration generator](/configure/)

## Start the server

This step is for the generated bundle only. Review the setup script, then run it from the backend folder. Prepare any [Slack credentials](/docs/connectors/#slack), [Google OAuth JSON](/docs/connectors/#google-workspace), [Apple key](/docs/notifications/#set-up-apple-push) or [MCP tokens](/docs/settings-guide/#read-only-tools) on your host first.

```sh
sh setup.sh
```

Follow the ChatGPT device sign-in prompt on your host. Setup checks one live reply using your account. A successful HTTPS health check returns **HTTP 204**. Use `docker compose -f compose.waddleby.yaml logs chat` to find the first sign-in password.

:::note
New requests can share relevant context with OpenAI. [Review your data settings](/docs/privacy/) before your first conversation.
:::

## First sign-in

1. If you chose a private CA, trust the [Caddy root](/docs/server/#https-with-caddy). Open your local or HTTPS server address.
2. Enter the one-time password from the chat service logs. Choose your own password within 30 minutes.
3. Give the egg a name, then tell your assistant what to call you. Confirm the host login. If you use the separate ChatGPT plan provider, complete its login on the host first.
4. Choose how replies, briefs and notifications should work. Select an earlier reply to edit it. Link only the apps you want Pip to use.
5. While the egg hatches, Waddleby turns your answers into preferences and memories. Main Chat opens with an introduction. Setup answers stay out of chat history.

Try a first message like “Remind me tomorrow at 9 to check the ferry times.” Confirm the time in the task details before adding more automation.

Open **Settings → Connectors → Add → Connect account** for each account. See [Slack setup](/docs/connectors/#slack), [Google setup](/docs/connectors/#google-workspace) or the [Discord account warning](/docs/connectors/#discord) before linking. Review permissions separately for each account.

To receive starting suggestions in Main Chat, allow the relevant tools for scheduled reads. Pip will include all eligible accounts automatically. You can select one or more suggestions, write your own answer or decline.

For **meeting prep**, ask Pip for a brief before meetings and turn on automatic Calendar checks with List events allowed. For **meeting recaps**, allow Search files and Read file content for scheduled tasks on the Drive containing your notes. In Calendar permissions, choose that Drive under After meetings. Waddleby looks for matching notes about 20 minutes after the meeting. Late or missing transcripts can be missed. Ask in Main Chat to check again. Follow-ups are drafts until you approve an external change.

In the browser, Chat opens by default. Open the menu next to your assistant to create a topic or filter the list. Press ⌘F or Ctrl+F to search. Use For You for decisions and your plan, Tasks for open work, and Artifacts for documents and shared files. Sent means the server accepted your message. Read means processing started. The bird shows what Pip is doing. Three dots appear while Pip writes, and the full reply appears together. Open Conversation details to see running and scheduled work under Tasks. Media groups photos and videos. Documents includes shared files. In Main Chat, Memory shows global notes. In a topic it shows only that topic’s notes.

In Settings, open Account to change your full name, preferred name, occupation and personal context. Choose your assistant’s name for appearance, reply style and instructions. Leave a choice on Default to let the assistant adapt. The example you write during setup helps your assistant learn how to reply. It can save a short preference, such as “Explain the impact. Offer practical alternatives.” You can edit or remove it under Saved instructions.

Use Your Day to check work hours and notification rules. On Apple devices, open Notifications. Choose Morning and lunch briefs to batch routine work updates at the start of work and at noon. If noon falls outside your work window, the second batch is halfway through your shift. Important alerts still respect quiet hours. After work holds routine personal updates until your workday ends.

Under your assistant’s name, pick the tone and level of detail. Expand Advanced reply settings to adjust warmth, enthusiasm, emoji, visual answers, headings and what to put first.

See [Voice mode](/docs/voice/) for previews, voice choices and provider charges.

In Security, change your password or add a passkey on a trusted HTTPS hostname. Changing your password signs out other browsers and cancels unused pairing codes. Remove paired devices separately under Devices. Lock the workspace when you leave a shared computer.

On Mac, open **Artifacts** in the sidebar to find saved documents and shared files across topics. Open **Apps** to see linked accounts and their permissions. Choose **Manage apps** to make changes in web settings.

Open **What I learned** to see why a schedule or priority changed. Undo a change there, or tell Pip what to do instead in Main Chat. Under **Your day**, preview the morning brief. Select a suggestion on your Mac, iPhone or iPad to review a draft before sending.

## Connect a device

The [Apple apps](/docs/apps/) are optional. Choose the phone with a plus beside Settings in the sidebar to pair the Apple app. You can also use Settings → Devices → Pair device.

Select **Pair device → Create setup code**. For mobile pairing, enter an HTTPS address your device can reach, then tap **Scan QR Code** in Waddleby. You can also copy and paste the code on Mac, iPhone or iPad. Verify the address and choose **Connect**. Each code works once and expires in five minutes. Make a separate code for each device.

## Meet Pip

Send your first message in Chat. Try this one.

> Let’s plan a day in Bern on Thursday. There are six of us. Start a topic for the trip and remind me at 8 that morning to bring the tram tickets.

Open the topic from Pip’s reply. Check the reminder time and time zone before you close the app.
