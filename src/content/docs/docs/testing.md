---
title: "Local testing"
---

Try the whole setup on your Mac with Docker Desktop, or on a Linux host. Sign in to ChatGPT when setup prompts you.

## Keep your existing server separate

Start with a fresh copy of the backend that has no `private/` or `.env`. Before extracting the ZIP, check out the revision that matches the generator.

```sh
git clone https://github.com/Waddleby/backend.git waddleby-test
cd waddleby-test
git checkout --detach WADDLEBY_SOURCE_REV
```

Map `pip.test` to your test host in local DNS or your hosts file. In the [generator](/configure/), enter `pip.test`, enable **Use Caddy’s private CA** and choose an unused HTTPS port such as 8443 under **Server → Advanced**. Extract the ZIP into your test checkout. For Google sign-in, use a domain you own with a public suffix instead of `.test`.

Run these commands in your test checkout. The project name keeps test containers and volumes separate, so set it again whenever you open a new shell.

```sh
export COMPOSE_PROJECT_NAME=waddleby-test
docker compose -f compose.waddleby.yaml config --quiet
sh setup.sh
docker compose -f compose.waddleby.yaml ps
curl --cacert ./Waddleby-root.crt -i https://pip.test:8443/readyz
```

## Check sync

Once you see HTTP 204, trust the [public root](/docs/server/#https-with-caddy). Open `https://pip.test:8443/`, finish web setup and send a message. Reopen the conversation in another signed-in browser to confirm it syncs. If you have private preview access, you can also [pair a Mac](/docs/apps/).

## Check AI and delivery

Set a short quiet window when generating your test bundle. Check that Pip’s reply appears in the conversation.

> Remind me in two minutes to pack my tram pass.

Send this during quiet hours, at least three minutes before they end. Check the time on the schedule card and look for a deferred run in Activity. When quiet hours end, look for a morning brief in Chat. Try an [optional connector](/docs/home/) after these checks pass.

## Stop the test

```sh
docker compose -p waddleby-test -f compose.waddleby.yaml down
```

This keeps your test data. Use the same directory and project name to start it again.
