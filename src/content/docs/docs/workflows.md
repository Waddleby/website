---
title: Workflows across apps
---

A workflow connects two to six actions in a project. [Connect the accounts](/docs/connectors/) first. You’ll review the plan and each action separately.

## Run a workflow across apps

Ask Pip for a plan in the project topic.

> Prepare a Google Doc with the workshop agenda, create a Calendar event with its link, then draft a Slack announcement.

1. Pip checks the available apps and proposes steps. Ask for changes in the topic, then open **Tasks → Review plan**.
2. Check the accounts, recipients and dates. Reorder or edit the steps. A later step can use a confirmed result, such as the link to the new document.
3. Choose **Start workflow**. Until then, the draft stays idle.
4. Review each request in the conversation or **For You**. Even an allowed read needs [approval](/docs/approvals/) within a workflow.

## Build a plan yourself

Open **Tasks → New workflow** in a topic. Start from a task list or ask Pip to outline the project. Choose an account and action for each step. Check any prefilled tasks and specify which earlier results to use.

For a step that makes a change, you can mark its task complete when the app confirms success. A read or a denied request never completes the task.

## Pause or revise a step

**Pause** withdraws a pending review. **Resume** prepares a fresh one. For **Needs input** or **Interrupted**, choose **Revise step…**, edit the details and select **Prepare again**. Review the new request. Completed steps stay complete.

## Restart unfinished work

A skipped, expired or uncertain action stops the remaining steps. A step that depends on a previous result expires if that result becomes unavailable, including after a server restart.

**Stop workflow** blocks further approvals. A submitted change can still finish. Check its receipt and verify uncertain actions in the original app before starting a new workflow with only the unfinished steps.

Stop active workflows before archiving a topic. [Scheduled project reviews](/docs/reviews/) have separate controls.
