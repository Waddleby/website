---
title: "News feeds"
---

Pip can follow the RSS and Atom feeds of sites you read, answer questions about new articles and add a news section to a brief. This needs v0.1.0-beta.9 or newer.

## Add your feeds

1. Open **Settings → Connectors → Add** and choose **News feeds**.
2. Enter up to five feed addresses. Many sites link theirs as “RSS” in the footer. Only public `https://` addresses work.
3. To narrow a busy feed, list words under **Only articles about**, separated by commas. An article needs one of them in its title or summary.
4. Open the profile’s permissions. Set **List articles** to **Always allow**, turn on scheduled reads and **Check for changes automatically**, then save.

Pip checks once an hour. Add a second profile if you want separate subjects.

## Get the news in a brief

Ask Pip in Main Chat, and say what interests you.

> Every weekday at 8, send me a news brief about open source and public transport.

Pip picks up to six articles that fit and links them. If nothing fits, you don’t get a brief. Without a subject, you get the six newest articles. Each article appears only once. You can also add news to an existing brief: “Add news to my morning brief.”

You can ask at any time too, for example “What’s new in my feeds about ferries?”

## Good to know

- New articles never interrupt you. They only appear in a brief or when you ask.
- Pip knows the title and the short summary, not the article itself. Open the link to read it.
- Your server contacts the sites directly, so they see its address. With a subject, your configured model sees the titles.

## If a feed doesn’t work

- **Waddleby rejects the address.** It has to start with `https://` and be reachable from the internet. Feeds on your home network aren’t supported.
- **There are no articles.** Waddleby shows the last seven days in chat and the last two days in a brief. Check that the address opens a feed and not a web page.
