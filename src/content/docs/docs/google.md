---
title: "Google Workspace"
---

Use one Google Cloud project for the installation. Waddleby uses the Google APIs directly. No Google MCP service, AI agent option or service account is required. You can own it with a personal account and invite another account, including a work account if its administrator allows the app. You don’t need a Cloud project in each mailbox.

## Create a Google Cloud project

1.  In [Google Cloud Console](https://console.cloud.google.com/), select or create your project. Under APIs & Services → Library enable the [Tasks API](https://console.cloud.google.com/apis/library/tasks.googleapis.com), [Gmail API](https://console.cloud.google.com/apis/library/gmail.googleapis.com), [Google Calendar API](https://console.cloud.google.com/apis/library/calendar-json.googleapis.com), [Google Drive API](https://console.cloud.google.com/apis/library/drive.googleapis.com), [People API](https://console.cloud.google.com/apis/library/people.googleapis.com), [Docs API](https://console.cloud.google.com/apis/library/docs.googleapis.com), [Sheets API](https://console.cloud.google.com/apis/library/sheets.googleapis.com), [Slides API](https://console.cloud.google.com/apis/library/slides.googleapis.com) and [Google Meet REST API](https://console.cloud.google.com/apis/library/meet.googleapis.com) for the services you need. Alternatively run the command below in Cloud Shell after selecting your project.
2.  In Google Auth Platform → Branding, set the app name, support email and developer contact. In Audience, select **External** to use personal and work accounts across organizations. While Testing, add every address you plan to link under Test users.
3.  Under Data Access → Add or remove scopes, add the scopes you plan to request with the prefix `https://www.googleapis.com/auth/`. For Tasks use `tasks.readonly` or `tasks` to enable changes. For Gmail use `gmail.readonly`, or `gmail.modify` to manage mail. Filters also need `gmail.settings.basic`. Calendar uses `calendar.calendarlist.readonly`, `calendar.events.freebusy` and either `calendar.events.readonly` or `calendar.events`. For Meet add `meetings.space.readonly`. For Contacts add `contacts.readonly`. Other Contacts and the Workspace directory are optional and use `contacts.other.readonly` and `directory.readonly` respectively. Drive uses `drive.readonly` plus optional `drive.file` for changes to files available to this app.
4.  Open Clients → Create client → **Web application**. Register `https://pip.example.com/oauth/google/callback` as an authorized redirect URI. Use the exact [Caddy hostname and HTTPS port](/docs/server/#https-with-caddy). Google requires a domain with a public suffix, even with private DNS. Use a domain you control instead of an IP, `.local` or `.test`. Do not add a trailing slash.
5.  Download the web client JSON after saving the callback. Run `python3 deploy/prepare.py` in the backend folder, then place the export at `private/google_oauth.json`. Keep the parent directory owner-only. Never paste the contents into chat or the public generator.

```sh
gcloud services enable gmail.googleapis.com calendar-json.googleapis.com drive.googleapis.com meet.googleapis.com people.googleapis.com tasks.googleapis.com docs.googleapis.com sheets.googleapis.com slides.googleapis.com
```

## Configure your server

For a generated stack, select **Tools → Google Workspace** and run the generated setup script after preparing the JSON. The script checks for the file and sets its permissions. Continue with [linking the account](#link-your-account).

For manual installs, use the following example in the backend’s private `.env`. Keep existing overlays and include `google` in your [app list](/docs/connectors/#manual-installations).

```dotenv
COMPOSE_FILE=compose.yaml:private/apps.json:deploy/compose/caddy.yaml
WADDLEBY_HOST=pip.example.com
WADDLEBY_GOOGLE_REDIRECT_URI=https://pip.example.com/oauth/google/callback
```

Run the permission commands below. For a new server, continue with [Quickstart](/docs/) after setting permissions.

```sh
chmod 600 .env
chmod 700 private
chmod 444 private/google_oauth.json
```

For an existing installation run `docker compose config --quiet`, then `docker compose up -d --wait`. Add `--build` for a source build.

## Link your account

Open the web settings on the registered origin. Choose **Connectors → Add → Connect account**, select Gmail, Google Calendar, Google Contacts, Google Tasks, Google Docs, Google Sheets, Google Slides, Google Meet or Google Drive, label it Personal and leave sending and editing off to start. Continue to sign in, select the correct account and grant offline access. Return to the original tab and refresh. Repeat with a distinct label such as Work.

Open **Gmail → Permissions** under Your connectors. The tools are ready when you link an account. By default Pip can find mail by sender and subject, list events and find files. Opening message bodies or documents requires approval. Scheduled checks start off. Link Calendar and Drive separately. To unlock tools, expand the list of tools needing access. Choose **Grant additional Google permissions**, select the access you need and sign in with the same account. Return to **Refresh permissions** and review your tool rules and automatic checks again. Try “List my Work Gmail labels” and “What’s on my Personal calendar tomorrow?” Each account and service needs its own permission choices.

## Google Tasks

For Google Tasks, enable background reads, automatic checks and **List tasks** on the account you want to include. The default list appears in **Tasks → From connected apps**, alongside recent Linear assignments and GitHub assignment or review notifications. Choose a row to prepare a question in Main Chat. Ask Pip to check a different list by name. Approve creating, completing and reopening tasks individually. Similar titles never close a local promise.

## Work with Google files

Enable the Google Docs, Sheets and Slides APIs in the same project. Under Data Access, use the same scope prefix with `documents.readonly`, `spreadsheets.readonly` and `presentations.readonly`. For editing, add the corresponding scope without `.readonly`. Connect each service separately. Choose the account and check the file ID before approving.

Ask Pip to create minutes from a recap, analyze Budget!B2:C10 or create a presentation from an outline. In Docs and Slides, text replacements affect all exact matches. If the revision changed, review again. In Sheets, check the before and after value of every cell. Avoid simultaneous edits to those cells. A change made between the last check and the write could be lost. Formula cells are protected. If creation stops halfway through, check Drive for a blank file before retrying.

## Recognize people across apps

Open **Activity → People** for reported discussions, shared issues, open commitments and priority signals. You can label, link or separate sources within a topic. Confirmed links can group Gmail and Slack reports automatically when the necessary background reads are enabled.

Connect Google Contacts. Leave Other Contacts and the Workspace directory off unless you need them. Under **Settings → Connectors → Google Contacts**, set **Search contacts** to **Always allow** and save. Open **People and links** from the account menu. Search for a saved contact by name or email.

Pip suggests an exact address found in a recent Gmail sender or Calendar attendee lookup. Check the source account and address before choosing **Confirm link**. A name alone never triggers a match. You can also select a saved contact, choose a specific account and enter a Slack member ID, GitHub username, Linear user ID or email address. Choose **Unlink** to undo. Your Google address book stays unchanged.

In chat, Pip uses confirmed links to recognize the same person across permitted lookups. Linking never grants access, changes a notification rule or approves a message. The review list uses the last 30 minutes of lookups. Confirmed links persist until removed or the grant changes.

## Troubleshoot Google sign-in

For a redirect mismatch compare protocol, host, port and path, register the exact URL and download the JSON again. For access denied, check the test user and Workspace administrator policy. If Google rejects a request, open **Google Cloud setup** and check that the API is enabled in the project that owns the OAuth client. Google [expires external Testing refresh tokens after seven days](https://developers.google.com/identity/protocols/oauth2#expiration) for these scopes. Use Sign in again to renew access, then review tools again. Public distribution of sensitive or restricted scopes may require Google verification.

If Google is missing, check that the generated file includes Google Workspace or your manual app list includes `google`. The export must contain a `web` client with that exact redirect. Check `docker compose logs chat` privately and include `gateway` if [installed separately](/docs/readiness/#identify-your-installation). For generated files add `-f compose.waddleby.yaml` after `docker compose`. See Google’s [web server OAuth instructions](https://developers.google.com/identity/protocols/oauth2/web-server).
