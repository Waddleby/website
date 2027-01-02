---
title: "Slack"
---

Waddleby connects as you through Slack’s Web API. You’ll need permission to install an app in the workspace you want to connect. You can sign in without live events, and you don’t need a Slack MCP service, bot or public webhook.

## 1\. Create your Slack app

1.  Choose your [Caddy hostname](/docs/server/#https-with-caddy) and use it in place of `pip.example.com` throughout. Include the HTTPS port if it differs from 443.
:::web
2.  Create the manifest with the command below, or take `slack-manifest.json` from the ZIP of the [generator](/configure/). The [example manifest](/assets/slack-manifest.json) needs your own callback hostname.
:::

:::env
2.  In the [generator](/configure/), select **Tools → Slack**. Extract `slack-manifest.json` from the ZIP or use **Preview files → Slack JSON**. The [example manifest](/assets/slack-manifest.json) needs your own callback hostname. For a manual install, generate the same JSON with the command below.
:::

3.  Open [Your Apps](https://api.slack.com/apps) in Slack. Choose **Create New App → From a manifest**, select the workspace, paste the JSON, review permissions and create the app. Request workspace approval if prompted.
4.  Under **OAuth & Permissions** verify `https://pip.example.com/oauth/slack/callback`. Keep token rotation off. Under **Basic Information → App Credentials** locate the Client ID and Client Secret.

```sh
python3 deploy/slack-manifest.py --origin https://pip.example.com > slack-manifest.json
```

## 2\. Configure your server

:::web
1. Open **Settings → Server** in the web app and choose **Add** next to **Slack apps**.
2. Enter a name, such as the workspace, and the Client ID and Client Secret.
3. For live events, check in Slack that [Socket Mode](https://docs.slack.dev/apis/events-api/using-socket-mode/) is on. Under **Basic Information → App-Level Tokens**, generate a token with `connections:write` and enter it as **App-level token**.
4. Save. Slack now appears under **Settings → Connectors**.

An app works for one workspace. For another one, create another app and add it here too. When you link an account, you choose its app. Never put these values into a chat.
:::

::::env
Edit the private `.env` beside your Compose file. For a manual installation, include `slack` in the [app list](/docs/connectors/#manual-installations) and keep existing overlays. For a generated installation, add only the two client credentials and the optional live token. The generated Compose file already includes the HTTPS callback.

:::plan
```dotenv
COMPOSE_FILE=compose.yaml:private/apps.json:deploy/compose/caddy.yaml
WADDLEBY_HOST=pip.example.com
WADDLEBY_SLACK_CLIENT_ID=replace-with-client-id
WADDLEBY_SLACK_CLIENT_SECRET=replace-with-client-secret
# Optional live events
# WADDLEBY_SLACK_APP_TOKEN=xapp-replace-with-app-level-token
```

The callback follows from `WADDLEBY_HOST`. With a proxy other than Caddy, set `WADDLEBY_WEB_ORIGIN` to your HTTPS address.
:::

:::codex
```dotenv
COMPOSE_FILE=compose.yaml:private/apps.json:deploy/compose/caddy.yaml
WADDLEBY_HOST=pip.example.com
WADDLEBY_SLACK_REDIRECT_URI=https://pip.example.com/oauth/slack/callback
WADDLEBY_SLACK_CLIENT_ID=replace-with-client-id
WADDLEBY_SLACK_CLIENT_SECRET=replace-with-client-secret
# Optional live events
# WADDLEBY_SLACK_APP_TOKEN=xapp-replace-with-app-level-token
```
:::

For live events, verify [Socket Mode](https://docs.slack.dev/apis/events-api/using-socket-mode/) is on. Under **Basic Information → App-Level Tokens**, generate a token with `connections:write` and use it for the last variable in the example. Keep secrets out of the public generator and manifest.

Run `chmod 600 .env`. If you used the generator, run `sh setup.sh`. To enable Slack and Google together in a manual install, include both `google` and `slack` in `--apps` and configure both callbacks.

If you’re updating a packaged installation, run `docker compose up -d --no-build --wait`. For an existing source build, run `docker compose config --quiet` followed by `docker compose up -d --build --wait`. On a fresh host, follow [Quickstart](/docs/).
::::

## 3\. Link and verify your workspace

Open **Settings → Connectors → Slack** at your registered HTTPS address. On Mac or iPhone, **Settings → Connections → Apps → Sign in with Slack** opens the browser. Enter a label such as Work, choose **Continue to sign in → Sign in with Slack**, review access and authorize the intended workspace. Return to your original tab and choose **Refresh connections**.

Try “List my joined Slack channels on Work.” Pip can list conversations, read a channel or thread, look up a profile and check reactions immediately. Sending a message or replying as you requires approval every time. Review each tool under **Permissions**.

If you enable **Receive DMs, mentions, thread replies and reactions**, Pip can use background reads. Message excerpts and reaction context may reach your configured models. To test this, try a new DM and allow for any delay in your notification rules.

## If Slack is missing or silent

:::web
If Slack is missing under **Connectors**, add an app under **Settings → Server** first. If only the live toggle is missing, edit the app and add the app-level token.
:::

:::env
Check the Compose overlay and both credentials. If only the live toggle is missing, check the app-level token and recreate the [connector service](/docs/readiness/#identify-your-installation) (`chat` or `gateway`).
:::

If sign-in fails, verify the exact redirect, workspace approval and user scopes. If you’re missing updates, check Socket Mode, user event subscriptions, outbound WebSocket access and scheduled permissions for channel and thread reads.

To disconnect, use **Manage account → Disconnect** and revoke the authorization in Slack.
