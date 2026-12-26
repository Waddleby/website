---
title: "GitHub"
---

Pip can read your issues, pull requests, commits and releases, watch your notifications and prepare comments for you to approve. Waddleby connects to GitHub’s [official remote server](https://github.com/github/github-mcp-server/blob/main/docs/remote-server.md) with a personal access token.

## 1\. Create a token

Create a classic token if you want automatic checks. GitHub’s notifications API [doesn’t accept fine-grained ones](https://docs.github.com/en/rest/activity/notifications).

| Token | Use it for | Limits |
| --- | --- | --- |
| [Classic](https://github.com/settings/tokens/new?description=Waddleby&scopes=repo,notifications) | Everything on this page, including automatic checks | Covers every repository you can open |
| [Fine-grained](https://github.com/settings/personal-access-tokens/new) | Questions about repositories you pick | No notifications, so no automatic checks or webhooks |

- For a **classic** token, select `notifications` and `repo`. Leave `repo` out if you only need public repositories. Add `read:org` to look up teams. GitHub has no read-only scope for private repositories, so `repo` also grants write access. Waddleby still uses GitHub’s read-only endpoint unless you change that in step 2.
- For a **fine-grained** token, choose the repositories and give read access to Contents, Issues, Pull requests and Commit statuses. Add write access to Issues or Pull requests only if Pip should prepare changes there.

If your organization uses SAML single sign-on, choose **Configure SSO** beside the classic token and authorize it. Your organization can also block either type of token.

## 2\. Connect your account

1. Make GitHub available on your server. In the [generator](/configure/), select **Tools → GitHub**. For manual Compose, include `github` in the [app list](/docs/connectors/#manual-installations). With Helm, set `connectors.github: true` and `network.gatewayHTTPS: true`.
2. Open **Settings → Connectors → Add → Connect account** and choose GitHub.
3. Enter a label you’ll recognize in chat and paste the token. Leave **Connect to the read/write endpoint** off unless you want Pip to prepare comments, issues or pull requests.
4. Review the tools Waddleby finds, then save.

Try “Which pull requests are waiting for my review?” or “Summarize what changed in the last release of studio/tickets.”

## Starting permissions

| Starts as | Tools |
| --- | --- |
| **Always allow** | Your profile and notifications, and reading issues, pull requests, commits, branches, tags and releases |
| **Always ask** | Reading files, searching code, and looking up collaborators, teams and users |
| **Always ask**, read/write only | Commenting, creating or editing issues, and creating, updating or reviewing pull requests |
| **Blocked** | Everything else, including merging, deleting, pushing files and managing repositories |

Pip may see code changes when it reads a pull request. Waddleby can send anything Pip reads to your configured model. To let Pip read files without asking, set **Get file contents** to **Always allow**. You can’t set tools that make changes to Always allow.

## Check for changes

Automatic checks need v0.1.0-beta.4 or newer. Pip reads your GitHub notifications. To change what it notices, change your [notification settings](https://github.com/settings/notifications) on GitHub.

1. Open the account’s permissions and turn on **Let scheduled tasks use allowed reads**.
2. Turn on **Check for changes automatically** and save. Pip records the current state on the first check and only tells you about changes after that.

Assignments and review requests also appear in **Tasks → From connected apps**. See [how often Pip checks](/docs/events/#set-the-check-frequency).

From v0.1.0-beta.9, Pip notices a new notification within about a minute, day and night, with no extra setup. GitHub can’t push personal notifications, so Waddleby asks once a minute whether anything is new. GitHub made this request for frequent use and doesn’t count it against your limit while nothing has changed. Pip only runs the full check when there’s something to read.

### Add a repository webhook

You rarely need this. A webhook can start the check a little sooner for one repository, and you need admin rights there. You still only hear about events that GitHub notifies you about.

1. Turn on automatic checks, then expand **Webhook**, turn it on and save. Copy the callback path and make sure [GitHub can reach it](/docs/events/#let-services-reach-your-server).
2. In the repository, open **Settings → Webhooks → Add webhook**. Enter the public URL and choose **application/json**.
3. Enter the same unique random secret of at least 16 characters in GitHub and Waddleby.
4. Select events such as issues, issue comments, pull requests and pull request reviews. Save in both places.

GitHub sends a test ping when you save. Look for it under **Recent Deliveries**.

## If something is missing

- **Automatic checks aren’t offered or keep failing.** The token can’t read notifications. Use a classic token with `notifications`, then choose **Refresh tools**.
- **New notifications take longer than a minute.** Check the gateway’s log for a message about the token. After an error, Waddleby waits longer before it asks again. Your own actions don’t create notifications, so ask someone to mention you when you test.
- **Pip can’t find a private repository.** Check the token’s repository access or `repo` scope, and SSO authorization for the organization.
- **Pip can’t comment or edit.** Turn on the read/write endpoint for the account, choose **Refresh tools** and set the tool to **Always ask**. A classic token also needs `repo`.
- **Sign in again.** The token has expired or someone revoked it. Edit the account and paste a new one.

To disconnect, remove the account in Waddleby and [delete the token](https://github.com/settings/tokens) on GitHub.
