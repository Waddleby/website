# Website

- Checks cover generated setup files, secret isolation, input validation and release selection. Do not check page wording or that removed text stays removed.
- Commit a check only for a realistic bug we would drop work to fix. Add it to an existing setup in `tools/check.mjs` before you add another Compose run. No new check is a normal result.
