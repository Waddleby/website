---
title: "Connect ChatGPT"
---

:::plan
Pip answers with your own ChatGPT plan. Connect it once in the browser. The agent keeps the connection in the `plan_home` volume on your server, separate from any ChatGPT sign-in on your laptop.
:::

:::codex
For the default Compose installation, sign in to ChatGPT on the server to enable replies, planning and follow-ups. The agent keeps this session in a Docker volume, separate from any sign-in on your laptop.
:::

## ChatGPT plans

:::plan
You need ChatGPT Plus, Pro, Business, Enterprise or Edu. Waddleby uses GPT-6.3 Astra and GPT-6.2 Sol by default, so your plan has to include both. Don’t count on Free or Go.

In a work or school workspace, an administrator may have to allow the connection.
:::

:::codex
You need ChatGPT Plus, Pro, Business, Enterprise or Edu. As of December 2026, [OpenAI’s plan overview](https://learn.chatgpt.com/docs/pricing) includes the Codex command line in these plans, along with GPT-6.3 Astra and GPT-6.2 Sol, the two models Waddleby uses by default. For Free and Go it only lists Codex in the ChatGPT desktop app, so don’t count on those plans.

Waddleby signs in with a device code. Turn on device code login in your ChatGPT security settings first. In a work or school workspace, an administrator may have to [allow it](https://learn.chatgpt.com/docs/auth) and give you access to Codex.
:::

## Sign in

:::plan
OpenAI sends you back to `127.0.0.1` after you approve. That’s why this step works only at a local address and never at your HTTPS address.

1. If your server is another computer, forward its port first. Run this on the computer with your browser and keep it open.

   ```sh
   ssh -L 8080:127.0.0.1:8080 your-server
   ```

2. Open [127.0.0.1:8080](http://127.0.0.1:8080), sign in to Waddleby and choose **Connect ChatGPT**.

For a generated installation, first run `export COMPOSE_FILE=compose.waddleby.yaml`. On Kubernetes, use [port forwarding](/docs/helm/#install-the-chart).

**Upgrading from v0.1.0-beta.11 or earlier?** Connect once after the upgrade, because the old Codex sign-in isn’t used anymore. You can delete the `codex_home` volume when you no longer need to go back.
:::

:::joined
**Do you use HTTPS with Caddy?** Then nothing answers on that port yet. Run this in the backend folder on your server. It opens a temporary local address, and Ctrl-C closes it again. The generator’s `setup.sh` does this for you.

```sh
docker compose run --rm --no-deps -p 127.0.0.1:8080:8080 \
  caddy caddy reverse-proxy --from :8080 --to chat:8080
```
:::

:::codex
- **Prebuilt or manual source**. `python3 deploy/install.py` prompts for device sign-in on first start. Run subsequent commands from the installation directory with the original `.env`.
- **Generated source**. The first time you start Waddleby, [run the setup script](/docs/source/#start-the-server). For the commands below, run `export COMPOSE_FILE=compose.waddleby.yaml` in each new shell.
- **Kubernetes**. Follow [the chart’s provider instructions](/docs/helm/#fresh-credentials-and-installation). The default chart uses the ChatGPT plan connection for interactive replies.

Complete the official login on your device and keep the code private.
:::

## Check the connection

:::plan
This asks for one short reply and uses a little of your plan.

```sh
docker compose run --rm -T --no-deps worker verify-agent
```

If it fails, connect ChatGPT again. If your plan lacks a model or reasoning level you chose, the reply fails too. Go back to Recommended to rule that out.
:::

:::codex
```sh
docker compose exec agent codex login status
```

If you deferred sign-in or the session expired, run the following command, then retry the ChatGPT step or send a new question.

```sh
docker compose exec agent codex login --device-auth
```
:::

## Choose a model

:::web
Open **Settings → Server → Models for each kind of work** in the web app. **Recommended** is the default. Each kind of work has a model and a thinking level, and a change applies from the next answer. The list shows the models of your plan.
:::

:::env
Open **Models** in the [generator](/configure/) and choose Recommended unless you want to tune single kinds of work.
:::

With Recommended, topics and scheduled follow-ups use GPT-6.2 Sol with low reasoning. Sorting updates, calls and the browser use Sol with medium. Everything else uses GPT-6.3 Astra: low for Main Chat, memory and sources that disagree, medium for research, checks and briefs, and high for long project reviews and combined research. Calls have no setting of their own. Long project reviews follow the model you set for topics.

:::env
Open **Models → Advanced** to change the model or reasoning for one kind of work. The Lightweight preset uses Sol with low reasoning for everything in the generator. Calls and the browser stay at medium. Thorough uses Astra with high reasoning for topics, briefs, and research and checks. You can change or turn off the separate model for sources that disagree. If you enter a custom model ID, it must be available to your account.
:::

See [kinds of work](/docs/roles/) for what each one covers and its setting name, and [usage and costs](/docs/usage/) for how calls are counted.
