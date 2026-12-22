---
title: "Codex setup"
---

For the default Compose installation, sign in to ChatGPT on the server to enable replies, planning and follow-ups. The agent keeps this session in a Docker volume, separate from any sign-in on your laptop.

## ChatGPT plans

You need ChatGPT Plus, Pro, Business, Enterprise or Edu. As of December 2026, [OpenAI’s plan overview](https://learn.chatgpt.com/docs/pricing) includes the Codex command line in these plans, along with GPT-6.3 Astra and GPT-6.2 Sol, the two models Waddleby uses by default. For Free and Go it only lists Codex in the ChatGPT desktop app, so don’t count on those plans.

Waddleby signs in with a device code. Turn on device code login in your ChatGPT security settings first. In a work or school workspace, an administrator may have to [allow it](https://learn.chatgpt.com/docs/auth) and give you access to Codex.

## Sign in

- **Prebuilt or manual source**. `python3 deploy/install.py` prompts for device sign-in on first start. Run subsequent commands from the installation directory with the original `.env`.
- **Generated source**. The first time you start Waddleby, [run the setup script](/docs/source/#start-the-server). For the commands below, run `export COMPOSE_FILE=compose.waddleby.yaml` in each new shell.
- **Kubernetes**. Follow [the chart’s provider instructions](/docs/helm/#fresh-credentials-and-installation). The default chart uses the ChatGPT plan connection for interactive replies.

Complete the official login on your device and keep the code private.

## Check the connection

```sh
docker compose exec agent codex login status
```

If you deferred sign-in or the session expired, run the following command, then retry the ChatGPT step or send a new question.

```sh
docker compose exec agent codex login --device-auth
```

## Choose a model

Open **Models** in the [generator](/configure/) and choose Recommended unless you want to tune individual roles. Waddleby checks which models, reasoning levels and speeds your account supports.

With Recommended, Wren uses GPT-6.2 Sol for the first pass and the other roles use GPT-6.3 Astra. Direct conversations in Main Chat and topics use Priority when available, while background work runs at standard speed. Pip, Wren and Owl use low reasoning. Robin, Kite and Lark use medium, with high reasoning for complex Kite investigations.

Open **Models → Advanced** to change a role’s model, reasoning or speed. The Lightweight preset uses Sol at standard speed. Thorough gives Robin and Lark more reasoning and raises Kite to High. You can change or disable Kite’s separate escalation profile. If you enter a custom model ID, it must be available to your account.

See [agent roles](/docs/roles/) for each role’s task and [usage and costs](/docs/usage/) for how calls are counted.
