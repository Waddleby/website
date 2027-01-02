---
title: "Kinds of work and glossary"
---

Pip is the assistant you talk to, in Main Chat, in topics and in calls. Behind the scenes the work is split into parts that share an installation and provider account. Each part gets only the context for its task. You can [change the model each one uses](/docs/codex/#choose-a-model).

:::web
The apps and **Settings → Server** show the work. The setting name appears only in logs, metrics and `waddleby plan check`.
:::

:::env
The apps and the generator show the work. The setting name appears only in `.env` and Helm values, logs and metrics.
:::

| Work | What Pip does there | Setting name |
| --- | --- | --- |
| Main Chat | Answers you and brings together work across topics. | `pip` |
| Topics and follow-ups | Answers in a topic from that topic and your general notes, and follows up on scheduled tasks. | `robin` |
| Sorting updates | Decides which changes from your connected apps matter. | `wren` |
| Research and checks | Investigates evidence, researches questions and works on tasks. | `kite`, and `kite-complex` when sources disagree or research is combined |
| Memory | Reviews preferences and notes, and [looks for patterns](/docs/learning/#review-learned-suggestions). | `owl` |
| Briefs | Prepares daily briefs and meeting agendas. | `lark` |
| Browser | Operates websites in the optional shared browser. | `jay` |

## Terms you’ll see

- A **topic** is a dedicated conversation. A **project** is a plan tracked in a topic, with tasks, decisions and sometimes a budget.
- A **task** tracks work, while a **commitment** tracks a promised outcome. A **reminder** brings something back at the time you set.
- An **app** is a service you use. A **connector** links your account to Waddleby, and a **tool** lets Pip do one thing with it, such as search your mail. Find linked accounts under **Settings → Connectors** on the web or **Artifacts → Linked Apps** in the Apple client.
- A **brief** collects updates, and a **routine** tells Pip when to check for them. [Delivery settings](/docs/notifications/#when-updates-arrive) determine when you hear about them.
