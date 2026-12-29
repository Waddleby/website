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

2. If you use Caddy, nothing answers on that port yet. Run this in the backend folder on your server. It opens a temporary local address, and Ctrl-C closes it again. The generator’s `setup.sh` does this for you.

   ```sh
   docker compose run --rm --no-deps -p 127.0.0.1:8080:8080 \
     caddy caddy reverse-proxy --from :8080 --to chat:8080
   ```

3. Open [127.0.0.1:8080](http://127.0.0.1:8080), sign in to Waddleby and choose **Connect ChatGPT**.

For a generated installation, first run `export COMPOSE_FILE=compose.waddleby.yaml`. On Kubernetes, use [port forwarding](/docs/helm/#install-the-chart).

**Upgrading from v0.1.0-beta.11 or earlier?** Connect once after the upgrade, because the old Codex sign-in isn’t used anymore. You can delete the `codex_home` volume when you no longer need to go back.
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

Open **Models** in the [generator](/configure/) and choose Recommended unless you want to tune individual roles.

With Recommended, Wren uses GPT-6.2 Sol with medium reasoning for the first pass, and so do calls and the browser. The other roles use GPT-6.3 Astra. Pip and Owl use low reasoning. Robin, Kite and Lark use medium. Kite uses low when sources disagree and high when it combines research. Calls have no setting of their own.

Open **Models → Advanced** to change a role’s model or reasoning. The Lightweight preset uses Sol with low reasoning for every role in the generator. Calls and the browser stay at medium. Thorough gives Robin and Lark more reasoning and raises Kite to High. You can change or disable Kite’s separate escalation profile. If you enter a custom model ID, it must be available to your account.

See [agent roles](/docs/roles/) for each role’s task and [usage and costs](/docs/usage/) for how calls are counted.
