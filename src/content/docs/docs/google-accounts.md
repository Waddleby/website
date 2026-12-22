---
title: Link a Google account
---

After [setting up Google Workspace](/docs/google/), connect each service and account separately. Give each account a distinct label you’ll recognize in chat, such as Personal or Work.

## Link your account

1. Open web settings at the HTTPS address you registered with Google.
2. Choose **Connectors → Add → Connect account** and select a service, such as Gmail. Label the account and leave sending and editing off to start.
3. Sign in with the Google account you want Pip to use and grant offline access. Go back to the original Waddleby tab and refresh it.
4. Open **Your connectors → Gmail → Permissions** to check which tools can run. Repeat for each service, including Calendar and Drive.

## Test access

Try “List my Work Gmail labels” or “What’s on my Personal calendar tomorrow?” By default, Pip can find mail by sender and subject, list events and find files. Pip needs your approval to read the body of a message or open a document. [Automatic checks](/docs/events/) are off by default.

If a tool is missing, expand the list of tools that need access. Choose **Grant additional Google permissions** and sign in with the same account. Select **Refresh permissions**, then review the tool rules and automatic checks again.

See [Tasks, files and contacts](/docs/google-tools/) for examples.

## Troubleshoot Google sign-in

- **Redirect mismatch**. Compare the protocol, hostname, port and path. Register the exact callback URL and download the JSON again.
- **Access denied**. Check the test user list and Workspace administrator policy. Public distribution of sensitive or restricted scopes may require Google verification.
- **Request rejected**. Open **Google Cloud setup** and check that the API is enabled in the project that owns the OAuth client.
- **Access expired**. Google [expires external Testing refresh tokens after seven days](https://developers.google.com/identity/protocols/oauth2#expiration) for these scopes. Choose **Sign in again** and review the tools.

If Google is missing, check that the generated file includes Google Workspace or your manual app list includes `google`. The export must contain a `web` client with the registered redirect URI.

Check `docker compose logs chat` privately and include `gateway` if [installed separately](/docs/readiness/#identify-your-installation). For generated files add `-f compose.waddleby.yaml` after `docker compose`. See Google’s [web server OAuth instructions](https://developers.google.com/identity/protocols/oauth2/web-server).
