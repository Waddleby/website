---
title: "Validation and custom skills"
---

These commands require a [backend source checkout](/docs/source/#get-the-matching-source). Use a disposable project for installation and recovery tests. Release archives omit the test scripts.

## Custom skills

To teach Pip a local procedure, add a trusted `skills/<name>/SKILL.md` in the backend directory. The agent reads changes between turns. Keep private details and keys out of guides. They can reach the model and cannot grant new permissions. Run `go run ./cmd/waddleby eval --skills-dir ./skills` from the backend checkout to check the synthetic examples without using model quota.

## Build a local chart

From the same checkout, build both Linux images and preload the tags on every eligible test node. The source chart expects these tags with `pullPolicy: Never`.

```sh
docker build --target chat -t waddleby-chat:local .
docker build --target agent -t waddleby-agent:local .
```

## Validate a source chart

Run `python3 deploy/helm/test.py` with Helm and PyYAML installed. For Kubernetes schema checks, pipe `helm template pip deploy/helm/waddleby -f my-values.yaml` to `kubeconform -strict -summary -kubernetes-version 1.33.0`. These checks do not exercise the cluster's storage driver or network plugin.

## Rehearse from source

In a clean backend checkout, `python3 deploy/install-test.py` exports the Git index into a temporary directory, boots an isolated project, exercises fictional Google configuration, enrolls a synthetic owner and verifies sign-in after restart. It deletes only its own test project. No model, OAuth or account calls are needed. Docker can download images and build dependencies.

Use `python3 deploy/install-test.py --soak-minutes 1440` for a 24-hour idle test outside CI. Each sample prints time, container name, CPU, memory usage and limit, and process count, then checks readiness ten times. This tests low-load health, not throughput or model quality. Run `sh deploy/smoke.sh` from a separate disposable checkout for the upgrade and paired restore checks.
