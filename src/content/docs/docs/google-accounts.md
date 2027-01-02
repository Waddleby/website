---
title: Link a Google account
---

After [setting up Google Workspace](/docs/google/), connect each service and account separately. An app in [Personal mode](/docs/google/#set-up-personal-mode) only works for the account that created it. Give each account a distinct label you’ll recognize in chat, such as Personal or Work.

## Link your account

1. Open web settings at the HTTPS address you registered with Google.
2. Choose **Connectors → Add → Connect account** and select a service, such as Gmail. With several apps, choose the **Google app** that this account created. Label the account and leave sending and editing off to start.
3. Sign in with the Google account you want Pip to use and grant offline access. Go back to the original Waddleby tab and refresh it.
4. Open **Your connectors → Gmail → Permissions** to check which tools can run. Repeat for each service, including Calendar and Drive.

## Test access

Try “List my Work Gmail labels” or “What’s on my Personal calendar tomorrow?” By default, Pip can find mail by sender and subject, list events and find files. Pip needs your approval to read the body of a message or open a document. [Automatic checks](/docs/events/) are off by default.

If a tool is missing, expand the list of tools that need access. Choose **Grant additional Google permissions** and sign in with the same account. Select **Refresh permissions**, then review the tool rules and automatic checks again.

See [Tasks, files and contacts](/docs/google-tools/) for examples.

## Troubleshoot Google sign-in

- **Redirect mismatch**. Compare the protocol, hostname, port and path. Register the exact callback URL and download the JSON again.
- **`client_user_mismatch`**. The app is in Personal mode, and another Google account created it. Choose the right **Google app**, or sign in with the other account. For a new account, [add an app](/docs/google/#use-several-google-accounts).
- **Google hasn’t verified this app**. This is normal for your own published app. Check its name, then choose **Advanced** and go on.
- **Access denied**. For a work account, ask the Workspace administrator to allow the app. If your app is still in Testing, [publish it](/docs/google/#end-the-seven-day-limit-on-an-existing-app).
- **Request rejected**. Open **Google Cloud setup** and check that the API is enabled in the project that owns the OAuth client.
- **Access expired**. Choose **Sign in again** and review the tools. If this happens every week, your app is in Testing. [End the seven-day limit](/docs/google/#end-the-seven-day-limit-on-an-existing-app). Google also [ends a sign-in](https://developers.google.com/identity/protocols/oauth2#expiration) after six months without use, or if you change your password and the sign-in includes Gmail.

If Google is missing, check that the generated file includes Google Workspace or your manual app list includes `google`. The export must contain a `web` client with the registered redirect URI.

Check `docker compose logs chat` privately and include `gateway` if [installed separately](/docs/readiness/#identify-your-installation). For generated files add `-f compose.waddleby.yaml` after `docker compose`. See Google’s [web server OAuth instructions](https://developers.google.com/identity/protocols/oauth2/web-server).
