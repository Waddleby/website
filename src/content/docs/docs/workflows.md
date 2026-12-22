---
title: Workflows across apps
---

A workflow links two to six actions inside a project. [Connect the accounts](/docs/connectors/) first. You’ll review the plan and each action separately.

## Run a workflow across apps

Ask Pip for a plan in the project topic.

> Prepare a Google Doc with the workshop agenda, create a Calendar event with its link, then draft a Slack announcement.

1. Pip checks the available apps and proposes steps. Ask for changes in the topic if needed, then open **Tasks → Review plan**.
2. Check the accounts, recipients and dates, and reorder or edit the steps. A later step can reuse a confirmed result, such as the link to the new document.
3. Choose **Start workflow** when you're ready. Until then, the draft stays idle.
4. Review each request in the conversation or **For You**. Inside a workflow, even an allowed read needs [approval](/docs/approvals/).

## Build a plan yourself

Open **Tasks → New workflow** in a topic to start from a task list or ask Pip to outline the project. Pick an account and action for each step, review any prefilled tasks and specify which earlier results to reuse.

When a step makes a change, you can mark its task complete once the app confirms success. A read or a denied request never completes the task.

## Pause or revise a step

**Pause** withdraws a pending review, and **Resume** prepares a fresh one. For **Needs input** or **Interrupted**, choose **Revise step…**, edit the details and select **Prepare again**, then review the new request. Completed steps stay complete.

## Restart unfinished work

A skipped, expired or uncertain action stops the remaining steps. A step that depends on an earlier result also expires if that result becomes unavailable, including after a server restart.

**Stop workflow** blocks further approvals, though a submitted change can still finish. Check its receipt and verify any uncertain actions in the original app before starting a new workflow with only the unfinished steps.

Stop active workflows before archiving a topic. [Scheduled project reviews](/docs/reviews/) have separate controls.
