---
title: "Quickstart"
---

Waddleby runs on your own server, and you chat with Pip in your browser. The web client is included.

## Before you start

:::plan
You need a Linux AMD64 or ARM64 host with Docker Compose v2.24.4 or newer, Python 3, the GitHub CLI and `sha256sum`. For AI replies you also need ChatGPT Plus, Pro, Business, Enterprise or Edu. [Check your plan](/docs/codex/#chatgpt-plans) before you install. If you already have a workspace, follow [Backups & upgrades](/docs/operations/) instead.
:::

:::codex
You need a Linux AMD64 or ARM64 host with Docker Compose v2.24.4 or newer, Python 3, the GitHub CLI and `sha256sum`. For AI replies you also need ChatGPT Plus, Pro, Business, Enterprise or Edu. [Check your plan and turn on device code login](/docs/codex/#chatgpt-plans) before you install. If you already have a workspace, follow [Backups & upgrades](/docs/operations/) instead.
:::

## Start with Docker Compose

1. [Download and verify the latest release](/docs/releases/#verify-the-downloads), then stay in the extracted directory.
2. Choose where you'll open the browser. If you'll connect from another device, set up HTTPS before starting the installer.

### On the Docker host

:::plan
Run the installer, then check the logs to read your temporary password privately.
:::

:::codex
Run the installer and follow the ChatGPT device sign-in prompt, then check the logs to read your temporary password privately.
:::

```sh
python3 deploy/install.py
docker compose logs chat
```

:::plan
Open [127.0.0.1:8080](http://127.0.0.1:8080) on the same computer. You’ll connect ChatGPT there. To look around without a plan, stop at that step and [connect later](/docs/codex/#sign-in).
:::

:::codex
Open [127.0.0.1:8080](http://127.0.0.1:8080) on the same computer. To try enrollment without a provider, add `--skip-login` to the installer command and stop at the ChatGPT step. You can [resume sign-in later](/docs/readiness/#first-start).
:::

### With HTTPS

:::plan
Follow [HTTPS setup](/docs/server/#https-with-caddy) to configure your hostname, certificate and installer. [Connect ChatGPT](/docs/codex/#sign-in) at a local address first, then open your server's HTTPS address.
:::

:::codex
Follow [HTTPS setup](/docs/server/#https-with-caddy) to configure your hostname, certificate and installer. Then open your server's HTTPS address.
:::

## First sign-in

:::plan
Enter the temporary password and replace it with your own within 30 minutes. Name your assistant, tell Pip what to call you and connect ChatGPT. Choose your reply preferences. You can skip connecting apps for now.
:::

:::codex
Enter the temporary password and replace it with your own within 30 minutes. Name your assistant, tell Pip what to call you and confirm the host login. Choose your reply preferences. You can skip connecting apps for now.
:::

## Meet Pip

Open Main Chat and try this message.

> Let’s plan a day in Bern on Thursday. Start a topic for the trip and remind me at 8 that morning to bring the tram tickets.

Open the topic from the reply and check the reminder time and time zone. Relevant conversation context goes to OpenAI. You can [review what gets shared](/docs/privacy/).

## What to try next

- [Find your way around Chat](/docs/first-chat/), [connect an account](/docs/connectors/) or [pair an Apple device](/docs/apps/#connect-to-your-host).
- [Plan a project](/docs/projects/), [set up routines](/docs/routines/) or [review your day](/docs/for-you/).
- For other setups, see [Kubernetes](/docs/helm/) or [build from source with the generator](/docs/source/). If setup stalls, check [troubleshooting](/docs/help/).
