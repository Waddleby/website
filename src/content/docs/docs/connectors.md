---
title: "Connectors & tools"
---

A connector can wake Pip when something changes. An MCP tool lets Pip look something up during a conversation.

Connect one account at a time in the private web settings. Each account has independent tool permissions. The server uses the [Slack](/docs/connectors/#slack) and [Google](/docs/connectors/#google-workspace) APIs directly. Other services can use remote MCP servers. Your model never receives the access token.

## Manual installations

For a manual Compose install, run `python3 deploy/prepare.py --apps google slack` with the complete list of apps you want. Choose from `google`, `meet-events` (requires `google`), `slack`, `discord`, `github`, `linear`, `notion`, `homeassistant`, `push` and `voice`. Set up the required credentials before starting the services.

Add `private/apps.json` once to `COMPOSE_FILE` after `compose.yaml` and before `deploy/compose/caddy.yaml`. The file contains environment references and mounts for the selected apps. Running setup without `--apps` keeps your selection. Providing a new list replaces it.

If you used the [generator](/configure/), select the apps there instead. Your downloaded Compose file already includes them.

## Discord

**This connector is unofficial.** Discord [prohibits personal account automation](https://support.discord.com/hc/en-us/articles/115002192352-Automated-User-Accounts-Self-Bots) and may terminate your account. This risk applies even if sending is blocked. Leave Discord off if you don’t accept that risk.

### Enable Discord on your server

In the [generator](/configure/), select **Tools → Discord**. The ZIP enables Discord in the chat service and adds a private volume. It contains no Discord credentials. You don’t need an application ID, bot token or OAuth callback. For a source installation, include `discord` in the [app list](#manual-installations).

### Manage a profile

Open **Settings → Connectors → Discord → Configure** on your own HTTPS server. Read and acknowledge the warning, give the profile a distinct label and review its access. **Save profile** opens QR sign-in. To return later, open the saved profile and choose **Sign in with Discord**. On Mac, open **Apps**. On iPhone, open **Settings → Connections → Apps**. Both take you to web settings for sign-in.

QR sign-in grants your server a **full Discord session**. Only approve a login you initiated on a server you control. Never share a login code or screenshot. If you see an unexpected request, cancel it. Read [Discord’s QR safety advice](https://support.discord.com/hc/en-us/articles/360039213771-QR-Code-Login-FAQ).

If the code expires, choose **Sign in again**. Cancelling leaves the profile saved and inactive. Check for **Connected** before expecting updates. For another account, choose **Add another profile** from the profile menu. You can save up to eight profiles. Each needs a different account and has its own settings. Use **Sign out** to stop a session and keep the profile, or **Remove profile** to delete its settings.

### Choose what Pip can see and send

**Follow Discord notifications** is on by default. It uses live events for unmuted direct messages and eligible server messages. Discord’s channel overrides and mention rules apply. Selected text can reach your configured model. Pip applies your Waddleby delivery rules separately. There’s no history backfill, so interruptions can leave gaps.

Under **Advanced settings**, leave the conversation filter blank to follow Discord or narrow it with comma-separated channel links or DM IDs. Include a thread’s own link to select it. Channel listing and sending are off by default. To allow drafts for review, specify destinations under **Where Pip can propose messages**. If you limit monitoring, choose destinations from that same list. Each send requires your approval of the exact account, destination and text.

## Google Workspace

Use one Google Cloud project for the installation. Waddleby uses the Google APIs directly. No Google MCP service, AI agent option or service account is required. You can own it with a personal account and invite another account, including a work account if its administrator allows the app. You don’t need a Cloud project in each mailbox.

1.  In [Google Cloud Console](https://console.cloud.google.com/), select or create your project. Under APIs & Services → Library enable the [Tasks API](https://console.cloud.google.com/apis/library/tasks.googleapis.com), [Gmail API](https://console.cloud.google.com/apis/library/gmail.googleapis.com), [Google Calendar API](https://console.cloud.google.com/apis/library/calendar-json.googleapis.com), [Google Drive API](https://console.cloud.google.com/apis/library/drive.googleapis.com), [People API](https://console.cloud.google.com/apis/library/people.googleapis.com), [Docs API](https://console.cloud.google.com/apis/library/docs.googleapis.com), [Sheets API](https://console.cloud.google.com/apis/library/sheets.googleapis.com), [Slides API](https://console.cloud.google.com/apis/library/slides.googleapis.com) and [Google Meet REST API](https://console.cloud.google.com/apis/library/meet.googleapis.com) for the services you need. Alternatively run the command below in Cloud Shell after selecting your project.
2.  In Google Auth Platform → Branding, set the app name, support email and developer contact. In Audience, select **External** to use personal and work accounts across organizations. While Testing, add every address you plan to link under Test users.
3.  Under Data Access → Add or remove scopes, add the scopes you plan to request with the prefix `https://www.googleapis.com/auth/`. For Tasks use `tasks.readonly` or `tasks` to enable changes. For Gmail use `gmail.readonly`, or `gmail.modify` to manage mail. Filters also need `gmail.settings.basic`. Calendar uses `calendar.calendarlist.readonly`, `calendar.events.freebusy` and either `calendar.events.readonly` or `calendar.events`. For Meet add `meetings.space.readonly`. For Contacts add `contacts.readonly`. Other Contacts and the Workspace directory are optional and use `contacts.other.readonly` and `directory.readonly` respectively. Drive uses `drive.readonly` plus optional `drive.file` for changes to files available to this app.
4.  Open Clients → Create client → **Web application**. Register `https://pip.example.com/oauth/google/callback` as an authorized redirect URI. Use the exact [Caddy hostname and HTTPS port](/docs/server/#https-with-caddy). Google requires a domain with a public suffix, even with private DNS. Use a domain you control instead of an IP, `.local` or `.test`. Do not add a trailing slash.
5.  Download the web client JSON after saving the callback. Run `python3 deploy/prepare.py` in the backend folder, then place the export at `private/google_oauth.json`. Keep the parent directory owner-only. Never paste the contents into chat or the public generator.

```sh
gcloud services enable gmail.googleapis.com calendar-json.googleapis.com drive.googleapis.com meet.googleapis.com people.googleapis.com tasks.googleapis.com docs.googleapis.com sheets.googleapis.com slides.googleapis.com
```

For a generated stack, select **Tools → Google Workspace** and run the generated setup script after preparing the JSON. The script checks for the file and sets its permissions. For source overlays, use the following example in the backend’s private `.env`. Keep existing overlays and include `google` in your [app list](#manual-installations).

```dotenv
COMPOSE_FILE=compose.yaml:private/apps.json:deploy/compose/caddy.yaml
WADDLEBY_HOST=pip.example.com
WADDLEBY_GOOGLE_REDIRECT_URI=https://pip.example.com/oauth/google/callback
```

For an existing source installation, apply the changes below. For a new server, follow [Quickstart](/docs/) once the file permissions are set.

```sh
chmod 600 .env
chmod 700 private
chmod 444 private/google_oauth.json
docker compose config --quiet
docker compose up -d --build --wait
```

Open the web settings on the registered origin. Choose **Connectors → Add → Connect account**, select Gmail, Google Calendar, Google Contacts, Google Tasks, Google Docs, Google Sheets, Google Slides, Google Meet or Google Drive, label it Personal and leave sending and editing off to start. Continue to sign in, select the correct account and grant offline access. Return to the original tab and refresh. Repeat with a distinct label such as Work.

Open **Gmail → Permissions** under Your connectors. The tools are ready when you link an account. By default Pip can find mail by sender and subject, list events and find files. Opening message bodies or documents requires approval. Scheduled checks start off. Link Calendar and Drive separately. To unlock tools, expand the list of tools needing access. Choose **Grant additional Google permissions**, select the access you need and sign in with the same account. Return to **Refresh permissions** and review your tool rules and automatic checks again. Try “List my Work Gmail labels” and “What’s on my Personal calendar tomorrow?” Each account and service needs its own permission choices.

## Work with Google files

Enable the Google Docs, Sheets and Slides APIs in the same project. Under Data Access, use the same scope prefix with `documents.readonly`, `spreadsheets.readonly` and `presentations.readonly`. For editing, add the corresponding scope without `.readonly`. Connect each service separately. Choose the account and check the file ID before approving.

Ask Pip to create minutes from a recap, analyze Budget!B2:C10 or create a presentation from an outline. In Docs and Slides, text replacements affect all exact matches. If the revision changed, review again. In Sheets, check the before and after value of every cell. Avoid simultaneous edits to those cells. A change made between the last check and the write could be lost. Formula cells are protected. If creation stops halfway through, check Drive for a blank file before retrying.

## Recognize people across apps

For Google Tasks, enable background reads, automatic checks and **List tasks** on the account you want to include. The default list appears in **Tasks → From connected apps**, alongside recent Linear assignments and GitHub assignment or review notifications. Choose a row to prepare a question in Main Chat. Ask Pip to check a different list by name. Approve creating, completing and reopening tasks individually. Similar titles never close a local promise.

Open **Activity → People** for reported discussions, shared issues, open commitments and priority signals. You can label, link or separate sources within a topic. Confirmed links can group Gmail and Slack reports automatically when the necessary background reads are enabled.

Connect Google Contacts. Leave Other Contacts and the Workspace directory off unless you need them. Under **Settings → Connectors → Google Contacts**, set **Search contacts** to **Always allow** and save. Open **People and links** from the account menu. Search for a saved contact by name or email.

Pip suggests an exact address found in a recent Gmail sender or Calendar attendee lookup. Check the source account and address before choosing **Confirm link**. A name alone never triggers a match. You can also select a saved contact, choose a specific account and enter a Slack member ID, GitHub username, Linear user ID or email address. Choose **Unlink** to undo. Your Google address book stays unchanged.

In chat, Pip uses confirmed links to recognize the same person across permitted lookups. Linking never grants access, changes a notification rule or approves a message. The review list uses the last 30 minutes of lookups. Confirmed links persist until removed or the grant changes.

## Troubleshoot Google sign-in

For a redirect mismatch compare protocol, host, port and path, register the exact URL and download the JSON again. For access denied, check the test user and Workspace administrator policy. If Google rejects a request, open **Google Cloud setup** and check that the API is enabled in the project that owns the OAuth client. Google [expires external Testing refresh tokens after seven days](https://developers.google.com/identity/protocols/oauth2#expiration) for these scopes. Use Sign in again to renew access, then review tools again. Public distribution of sensitive or restricted scopes may require Google verification.

If Google is missing, check that the generated file includes Google Workspace or your manual app list includes `google`. The export must contain a `web` client with that exact redirect. Check `docker compose logs chat` privately. For generated files add `-f compose.waddleby.yaml` after `docker compose`. See Google’s [web server OAuth instructions](https://developers.google.com/identity/protocols/oauth2/web-server).

## GitHub

Include `github` in the [app list](#manual-installations). Add your account with a narrowly scoped personal access token accepted by the [official remote server](https://github.com/github/github-mcp-server/blob/main/docs/remote-server.md). Start with its read-only endpoint. The tools available depend on token access and organization policy.

## Linear

Include `linear` in the [app list](#manual-installations). In Settings, add a separate [Linear API key](https://linear.app/docs/mcp) for each workspace. Use the read-only endpoint unless you need changes.

## Slack

Waddleby connects as you through Slack’s Web API. You need permission to install an app in the target workspace. Sign-in works without live events. No Slack MCP service, bot or public webhook is required.

### 1\. Create your Slack app

1.  Choose your [Caddy hostname](/docs/server/#https-with-caddy). Replace `pip.example.com` in all examples. Include the HTTPS port if it differs from 443.
2.  In the [generator](/configure/), select **Tools → Slack**. Extract `slack-manifest.json` from the ZIP or use **Preview files → Slack JSON**. The [example manifest](/assets/slack-manifest.json) needs your own callback hostname. For an existing source install, generate the same JSON with the command below.
3.  Open [Your Apps](https://api.slack.com/apps) in Slack. Choose **Create New App → From a manifest**, select the workspace, paste the JSON, review permissions and create the app. Request workspace approval if prompted.
4.  Under **OAuth & Permissions** verify `https://pip.example.com/oauth/slack/callback`. Keep token rotation off. Under **Basic Information → App Credentials** locate the Client ID and Client Secret.

```sh
python3 deploy/slack-manifest.py --origin https://pip.example.com > slack-manifest.json
```

### 2\. Configure your server

Edit the private `.env` next to your backend Dockerfile. For a manual installation, include `slack` in the [app list](#manual-installations) and keep existing overlays. For a generated installation, add only the two client credentials and the optional live token. The generated Compose file already includes the HTTPS callback.

```dotenv
COMPOSE_FILE=compose.yaml:private/apps.json:deploy/compose/caddy.yaml
WADDLEBY_HOST=pip.example.com
WADDLEBY_SLACK_REDIRECT_URI=https://pip.example.com/oauth/slack/callback
WADDLEBY_SLACK_CLIENT_ID=replace-with-client-id
WADDLEBY_SLACK_CLIENT_SECRET=replace-with-client-secret
# Optional live events
# WADDLEBY_SLACK_APP_TOKEN=xapp-replace-with-app-level-token
```

For live events, verify [Socket Mode](https://docs.slack.dev/apis/events-api/using-socket-mode/) is on. Under **Basic Information → App-Level Tokens**, generate a token with `connections:write` and set the last variable. Keep secrets out of the public generator and manifest.

Run `chmod 600 .env`. For a generated setup run `sh setup.sh`. To enable Slack and Google together in a source install, include both `google` and `slack` in `--apps` and configure both callbacks. On an existing source deployment run `docker compose config --quiet` then `docker compose up -d --build --wait`. On a fresh host follow [Quickstart](/docs/).

### 3\. Link and verify your workspace

Open **Settings → Connectors → Slack** at your registered HTTPS address. On Mac or iPhone, **Settings → Connections → Apps → Sign in with Slack** opens the browser. Enter a label such as Work, choose **Continue to sign in → Sign in with Slack**, review access and authorize the intended workspace. Return to your original tab and choose **Refresh connections**.

Try “List my joined Slack channels on Work.” Pip can list conversations, read a channel or thread, look up a profile and check reactions immediately. Sending a message or replying as you requires approval every time. Review each tool under **Permissions**.

If you enable **Receive DMs, mentions, thread replies and reactions**, Pip can use background reads. Message excerpts and reaction context may reach your configured models. A new DM is a good test. Notification rules can delay an alert.

### If Slack is missing or silent

Check the Compose overlay and both credentials. If only the live toggle is missing, check the app-level token and recreate chat. For a failed login, verify the exact redirect, workspace approval and user scopes. For missing updates, check Socket Mode, user event subscriptions, outbound WebSocket access and scheduled permissions for channel and thread reads. To disconnect, use **Manage account → Disconnect** and revoke the authorization in Slack.

## Notion

Include `notion` in the [app list](#manual-installations). Add an account and authorize a workspace in the [Notion sign-in window](https://www.notion.com/help/notion-mcp). Use the same Caddy HTTPS origin. Waddleby registers the callback automatically. Connect another workspace separately.

## Optional webhooks

In **Settings → Connectors**, open the linked account. Allow scheduled reads and set the tool below to **Always allow**. For GitHub and Linear, enable automatic checks too. Expand **Webhook**, turn it on, then save. Copy the callback path. Ask your server administrator to publish just that path over HTTPS. Your local web client can stay private.

-   **GitHub** uses List notifications. In the repository’s [webhook settings](https://docs.github.com/en/webhooks/using-webhooks/creating-webhooks), choose JSON and select the events you care about, such as issues, pull requests and reviews. Use the public URL and enter the same unique random secret in GitHub and Waddleby.
-   **Linear** uses List issues. Have a workspace admin create a [webhook](https://linear.app/developers/webhooks) for issues and comments, then copy its signing secret into Waddleby. Signed events bring forward the next check of your assigned issues. They do not import the whole workspace.
-   **Notion** uses Notion Fetch. Create a [Notion webhook subscription](https://developers.notion.com/reference/webhooks) for the same workspace. This needs a Notion connection you can administer, separate from MCP sign-in. Choose page, database, data source or comment changes. After registering the public URL, choose **Get verification token** in Waddleby. Paste it into Notion, verify it there, then save permissions here within ten minutes. Only signed change notices enter the event system. Content reads still require tool access.

Save permissions after entering the secret. Check for **Enabled** and test delivery from the provider. Turn the webhook off and save to revoke its path. Remove the subscription at the provider too. GitHub and Linear continue normal checks if a webhook is missed.

## Manage connectors and skills

In web Settings, open **Connectors**. Search connectors by service or account. Find procedures on the separate Skills page. Select a connected service for permissions. Open its ••• menu to edit the account or link another one. Gmail, Google Calendar and Google Drive each have their own sign-in, tool permissions and polling controls.

When learning is on, Pip can use consistent project links and corrections to associate an account with an area. You can also say “My Gmail account Studio is for work” or “Keep Studio Gmail unclassified” in Main Chat. Mention the exact label and service. Ask Pip to return to automatic classification at any time.

Open a personal skill to review its instructions and the conversation it belongs to. Edit, enable, pause or delete it here. Ask Pip to suggest a skill when you repeat a workflow. Built-in skills and guides installed by the server operator are read-only here. A skill cannot grant tool access.

## Review a change

Slack, Google and Discord have built-in tools. Manage [Discord permissions](/docs/connectors/#discord) in the profile. For remote MCP servers, open the account and choose **Discover tools**. New or changed remote tools start **Blocked**. Expand a row to see the exact tool name and server description. Use the group menu to change all tools in that group. Mixed means different tools have different rules. Always allow is available only for reads. Always ask puts actions from the same reply into one review. Check each account and destination. You can edit Gmail, Slack and Discord message text before approving. A different recipient requires a new request. Open it in the original conversation, **For You** or web Settings.

Check the account, destination and content. For a Calendar RSVP, **Decline invitation** sends a negative response and **Don’t send** leaves the invitation unchanged. Expand Technical details for the exact arguments. With **Notify when I’m needed** enabled, a push opens the review on your paired Apple device. Opening a notification never authorizes an action. Pip reports the results in the original conversation. Pending requests survive a server restart and expire ten minutes after creation. A restart during submission can leave an uncertain result. If a result is uncertain, check the provider before repeating it. Blocking prevents future calls. It cannot undo completed actions or erase prior messages and observations.

## Choose an event source

[Discord](/docs/connectors/#discord) and [Slack](/docs/connectors/#slack) receive live events over outbound connections. The polling intervals below don’t apply to them.

Scheduled tasks can use allowed reads only when you turn on scheduled access for that account. A separate checkbox enables periodic checks. Calendar uses the Google Calendar API to check the next 48 hours on your primary calendar, Drive samples the 20 most recently modified files, GitHub checks notifications, Linear checks assigned issues and Home Assistant checks the current context when the server offers that tool. Notion supports optional webhooks. Generic MCP servers can be queried by scheduled tasks.

For Gmail, set **Search threads** to **Always allow** and enable scheduled reads. Automatic checks use the Gmail API with the same sign-in. Pip starts with new inbox arrivals and checks the sender and subject, leaving message bodies and attachments out of monitoring. Each reply counts separately. A message archived before the check may be missed. During setup, accounts with automatic checks enabled may also contribute up to ten recent inbox headers from the last 48 hours.

Open **Connectors**, select the account and turn on **Check for changes automatically**. The first complete check sets a quiet baseline. Refresh settings to see the last successful check, estimated next check and any retry delay for that service.

Active work accounts check every three minutes during work hours. Other sources start at five minutes and calendars at ten. Outside work hours, work accounts slow to fifteen minutes. Three unchanged checks also slow a source to fifteen minutes. During quiet hours the usual interval is thirty minutes.

Waiting for a reply? Choose **Check every minute for one hour**. You can cancel early. Notification preferences still apply. Provider limits can delay checks. Waddleby resumes where it left off after a restart and checks additional pages when available. It can still miss transient changes, archived mail or cancellations.

## Prepare for a meeting

For recurring Calendar meetings with automatic recaps, Pip checks earlier decisions from the same series and flags possible reversals with a quote. The next agenda can include open questions, outstanding commitments and changes to linked work. Suggested updates to minutes, project plans or follow-up messages stay drafts until you approve them. Standalone transcript uploads remain separate.

Enable automatic checks for **Google Calendar**. Under **After meetings**, select a Meet or Drive account with permission to read notes in the background. In Main Chat, ask for a brief before meetings. To change the lead time, say “Prepare me 20 minutes before meetings.”

Once Pip delivers a recap, the next occurrence of that Calendar series can show the last decisions, agenda questions, open promises and recent progress. Look in **For You → Suggested next steps** in the day before the meeting or in your meeting brief. Pip uses up to six previous recaps from the past 90 days. A matching title alone never joins meetings. Changing the connected account or access can start a fresh history.

For unscheduled Huddles or an imported transcript, share reviewed notes in the relevant topic. Ask Pip to prepare the next agenda there. These notes stay with that conversation. Follow-up messages remain drafts until you approve them.

## Add a lookup

Use **Connectors → Add → Add MCP server** for a trusted HTTPS endpoint. Set a unique lowercase name, optional bearer token and exact tool allowlist. Review the tools after discovery. A custom server controls its own behavior. Use restricted credentials and allow unattended reads only on servers you trust.
