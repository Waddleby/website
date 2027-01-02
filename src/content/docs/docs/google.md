---
title: Google Workspace setup
---

Waddleby talks directly to Google's APIs, through an app that you create in Google Cloud and that belongs only to you. This takes about ten minutes. If that's already done on your server, [link your Google account](/docs/google-accounts/) now.

## Choose the kind of app

**Use Personal mode.** There's no verification, no list of test users, no warning when you sign in, and no [limit of seven days](#end-the-seven-day-limit-on-an-existing-app).

Its one rule: [only the Google account that created the app can sign in](https://support.google.com/cloud/answer/15549945). So if Pip should use a private and a work account, create one app with each of them. Waddleby can hold several from v0.1.0-beta.21 on.

| Pip should use | Create |
| --- | --- |
| One account | [One Personal app](#set-up-personal-mode) |
| Several accounts | [One Personal app with each account](#use-several-google-accounts) |
| Several accounts, with a server up to v0.1.0-beta.20 or a work account that can't create projects | [One External app](#set-up-one-app-for-several-accounts), published |

Choose before you start: you can't change a Personal app into another kind later, or the other way round.

## Set up Personal mode

1. Sign in to Google with the account Pip should use. If you're signed in to several, check the picture at the top right of every page.
2. Open [Personal mode](https://console.cloud.google.com/auth/overview/personal?clientType=web). Keep **Create a new project**. Give it a name that you'll recognize, such as `waddleby-private`. Waddleby shows it if you have several apps.
3. Choose **Web application** and give it a name, such as Waddleby.
4. Under **Authorized redirect URIs** choose **Add URI** and enter your [callback](#register-the-callback), such as `https://pip.example.com/oauth/google/callback`.
5. Leave **Use this client for an AI-powered agent** off. Waddleby doesn't need it. Accept the terms and choose **Continue**.
6. Choose **Download JSON** right away. Google shows the secret only this once.
7. Select the new project at the top of Google Cloud Console and [turn on the APIs](#turn-on-the-apis). If sign-in later says that a permission isn't allowed, add it under **Data Access**.

Continue with [Configure your server](#configure-your-server).

A Google Workspace account can use Personal mode too, but its administrator may still have to allow the app.

## Use several Google accounts

1. Repeat the steps above with each account. Use a private browser window for every account, so that Google doesn't mix them up. All apps get the same callback.
:::web
2. Add each file under **Settings → Server → Google apps**, with a name that says which account it belongs to.
3. When you [link an account](/docs/google-accounts/), choose its app under **Google app**.

You can add another app at any time. Accounts that are already linked keep working. Removing an app ends the sign-ins that used it.
:::

:::env
2. Put the downloaded files one after another into one file:

   ```sh
   cat private.json work.json > private/google_oauth.json
   ```

3. [Configure your server](#configure-your-server).
4. When you [link an account](/docs/google-accounts/), choose its project under **Google app**.

To add another account later, append its file, set the permissions again and recreate the service with `docker compose up -d --force-recreate gateway`. Accounts that are already linked keep working.
:::

## Set up one app for several accounts

1. Select or create a project in [Google Cloud Console](https://console.cloud.google.com/). A personal account can own it and still connect work accounts, if their administrators allow it.
2. [Turn on the APIs](#turn-on-the-apis).
3. In **Google Auth Platform → Branding**, set the app name, support email and developer contact.
4. Under **Audience**, choose **External**. Choose **Internal** only if every account belongs to the Workspace organization that owns the project. Then skip step 6.
5. In **Data Access → Add or remove scopes**, select the [permissions you need](#turn-on-the-apis).
6. Under **Audience**, choose **Publish app**. The status changes from Testing to **In production**, which ends the seven-day limit. Publishing doesn't list your app anywhere, and nobody gets access to your data.
7. Open **Clients → Create client → Web application**, enter your [callback](#register-the-callback) under **Authorized redirect URIs**, save and download the JSON.

You don't need Google's verification for your own accounts. Without it, Google warns that it **hasn't verified this app** when you sign in. Choose **Advanced**, then the link that goes on to your app. An app like this can have [100 users in total](https://support.google.com/cloud/answer/15549945). Only continue if the page shows the name you gave your own app.

## Turn on the APIs

Turn on the APIs you need in **APIs & Services → Library**. The scopes are the permissions behind them, and Waddleby asks only for those of the service you connect. Each one starts with `https://www.googleapis.com/auth/`. For example, use `https://www.googleapis.com/auth/gmail.readonly` to read Gmail.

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

Google sends you back to this address after you sign in:

`https://pip.example.com/oauth/google/callback`

- Use your own [Caddy hostname and HTTPS port](/docs/server/#https-with-caddy) and leave off the trailing slash. It has to match exactly.
- Even with private DNS, use a domain you control with a public suffix. IP addresses, `.local` and `.test` won't work.
- To change it later, edit it under **Clients** and download the JSON again.

## Configure your server

:::web
1. Open **Settings → Server** in the web app.
2. Next to **Google apps** choose **Add**. The form shows the callback address of your server, which has to match the one you entered at Google.
3. Enter a name and choose the JSON file you downloaded. Save.

The app works at once. Gmail, Google Calendar and the other services now appear under **Settings → Connectors**. Delete the downloaded file, and never put it into a chat.
:::

::::env
In the backend folder, run `python3 deploy/prepare.py` and save the downloaded JSON as `private/google_oauth.json`. [Several files](#use-several-google-accounts) go into the same one. Keep the directory owner-only. Never paste the JSON into chat or the public generator.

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
::::

When the server is ready, [link the first account](/docs/google-accounts/). Then set up [Google events](/docs/google-events/) if you want Pip to notice changes right away.

:::web
[Instant updates for Gmail and Meet](/docs/google-events/#gmail) also need a service account in the Google Cloud project of the same app. Every app can have its own.
:::

:::env
[Gmail events](/docs/google-events/#gmail) and [event-driven Meet recaps](/docs/meet-events/) also need a separate service account. It belongs in the Google Cloud project of your app. With several apps, these events only work for the accounts of one project. Pip checks the others regularly instead.
:::

## End the seven-day limit on an existing app

If Pip asks you to sign in to Google every week, your app is still in **Testing**.

- **Quickest:** open [Audience](https://console.cloud.google.com/auth/audience) in the project of your app and choose **Publish app**. Then sign in once more for every Google service. Sign-ins from before still end after seven days.
:::web
- **Personal mode:** Google can't convert an app, so [create new ones](#set-up-personal-mode) and add them under **Settings → Server → Google apps**. Then open each Google account in **Settings → Connectors**, choose **Edit**, pick its **Google app**, turn on **Sign in again to refresh access** and save. If you use instant updates for Gmail or Meet, create their topic, subscription and key again in the new project. Remove the old app once everything works.
:::

:::env
- **Personal mode:** Google can't convert an app, so [create new ones](#set-up-personal-mode), replace `private/google_oauth.json` and recreate the service with `docker compose up -d --force-recreate gateway`. Then open each Google account in **Settings → Connectors**, choose **Edit**, pick its **Google app**, turn on **Sign in again to refresh access** and save. If you use Gmail or Meet events, create their topic, subscription and key again in one of the new projects. Delete the old app once everything works.
:::
