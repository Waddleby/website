---
title: Google Workspace setup
---

Use one Google Cloud project for the whole installation. If Google Workspace is already configured on your server, you can [link your Google account](/docs/google-accounts/) now.

Waddleby talks directly to Google APIs. A personal account can own the project and invite other accounts, including work accounts if their administrators allow it. You’ll need a web client for standard setup. Only [Gmail events](/docs/google-events/#gmail) and [event-driven Meet recaps](/docs/meet-events/) need a separate service account.

## Create a Google Cloud project

1. Select or create a project in [Google Cloud Console](https://console.cloud.google.com/).
2. In **APIs & Services → Library**, enable the APIs you need from the table below.
3. In **Google Auth Platform → Branding**, set the app name, support email and developer contact.
4. Under **Audience**, choose **External** for accounts across organizations. While the app is in Testing, add each address under **Test users**.

## Choose APIs and permissions

In **Data Access → Add or remove scopes**, select the permissions you need. Each scope below starts with `https://www.googleapis.com/auth/`. For example, use `https://www.googleapis.com/auth/gmail.readonly` to read Gmail.

| API | Scopes |
| --- | --- |
| [Gmail](https://console.cloud.google.com/apis/library/gmail.googleapis.com) | `gmail.readonly` or `gmail.modify` to manage mail. Filters also need `gmail.settings.basic`. |
| [Calendar](https://console.cloud.google.com/apis/library/calendar-json.googleapis.com) | `calendar.calendarlist.readonly`, `calendar.events.freebusy` and either `calendar.events.readonly` or `calendar.events`. |
| [Tasks](https://console.cloud.google.com/apis/library/tasks.googleapis.com) | `tasks.readonly` or `tasks` for changes. |
| [Drive](https://console.cloud.google.com/apis/library/drive.googleapis.com) | `drive.readonly` plus `drive.file` for changes to files available to this app. |
| [Docs](https://console.cloud.google.com/apis/library/docs.googleapis.com) | `documents.readonly` or `documents` for editing. |
| [Sheets](https://console.cloud.google.com/apis/library/sheets.googleapis.com) | `spreadsheets.readonly` or `spreadsheets` for editing. |
| [Slides](https://console.cloud.google.com/apis/library/slides.googleapis.com) | `presentations.readonly` or `presentations` for editing. |
| [People](https://console.cloud.google.com/apis/library/people.googleapis.com) | `contacts.readonly`. Add `contacts.other.readonly` for Other Contacts or `directory.readonly` for the Workspace directory. |
| [Meet](https://console.cloud.google.com/apis/library/meet.googleapis.com) | `meetings.space.readonly`. |

To enable all nine APIs at once, run this in Cloud Shell with your project selected.

```sh
gcloud services enable gmail.googleapis.com calendar-json.googleapis.com drive.googleapis.com meet.googleapis.com people.googleapis.com tasks.googleapis.com docs.googleapis.com sheets.googleapis.com slides.googleapis.com
```

## Register the callback

1. Open **Clients → Create client → Web application**.
2. Add `https://pip.example.com/oauth/google/callback` as an authorized redirect URI. Use your own [Caddy hostname and HTTPS port](/docs/server/#https-with-caddy) and leave off the trailing slash. Even with private DNS, use a domain you control with a public suffix. IP addresses, `.local` and `.test` won’t work.
3. Save and download the web client JSON. In the backend folder, run `python3 deploy/prepare.py` and save the export as `private/google_oauth.json`. Keep the directory owner-only. Never paste the JSON into chat or the public generator.

## Configure your server

If you’re using the generator, select **Tools → Google Workspace**. Once the JSON is in place, run the generated setup script. The script checks for the file and sets its permissions. Continue with [linking the account](/docs/google-accounts/).

For manual installs, use the following example in the backend’s private `.env`. Keep existing overlays and include `google` in your [app list](/docs/connectors/#manual-installations).

:::plan
```dotenv
COMPOSE_FILE=compose.yaml:private/apps.json:deploy/compose/caddy.yaml
WADDLEBY_HOST=pip.example.com
```

The callback follows from `WADDLEBY_HOST`. With a proxy other than Caddy, set `WADDLEBY_WEB_ORIGIN` to your HTTPS address.
:::

:::codex
```dotenv
COMPOSE_FILE=compose.yaml:private/apps.json:deploy/compose/caddy.yaml
WADDLEBY_HOST=pip.example.com
WADDLEBY_GOOGLE_REDIRECT_URI=https://pip.example.com/oauth/google/callback
```
:::

Run these commands to set file permissions. If this is a new server, continue with [Quickstart](/docs/) afterwards.

```sh
chmod 600 .env
chmod 700 private
chmod 444 private/google_oauth.json
```

If Waddleby is already installed, run `docker compose config --quiet`, then `docker compose up -d --wait`. Add `--build` for a source build.

When the server is ready, [link the first account](/docs/google-accounts/). Then set up [Google events](/docs/google-events/) if you want Pip to notice changes right away.
