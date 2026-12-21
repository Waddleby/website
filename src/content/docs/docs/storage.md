---
title: Owner file storage
---

PostgreSQL tracks file versions. The content volume stores the files themselves. Always [back them up together](/docs/content/).

## Layout

Files live under `/var/lib/waddleby/content` inside the chat and worker containers. Each name uses the SHA-256 digest of the exact bytes. Identical content in the same directory shares one file.

| Directory | Authoritative bytes | How to edit |
| --- | --- | --- |
| identity | Assistant name and color in Markdown | Edit Assistant or [IDENTITY.md](https://github.com/Waddleby/backend/blob/WADDLEBY_SOURCE_REV/deploy/profiles.md) |
| memory | One Markdown file per distinct note, including voice, background, standing preferences, examples and suggestions | Memory or [a named Markdown checkout](https://github.com/Waddleby/backend/blob/WADDLEBY_SOURCE_REV/deploy/profiles.md) |
| skills | Personal guides with their titles in Markdown | Review, edit or pause in Memory |
| documents | Current and earlier Markdown editions with titles | Open the document, edit or restore a version |
| attachments | Exact original uploaded bytes | Attach a new version in chat |
| excerpts and previews | Extracted text and JPEG previews | Generated during upload |

PostgreSQL commits visibility, links, current file keys, versions, document decision annotations, skill activation, clocks, chat, rules, approvals and job state. It stages incomplete uploads. Operational records such as original messages, delayed notifications and submitted input can independently contain the same text. Bundled role instructions and built-in skills ship with the release.

## Inspect the index

For an offline directory listing use `docker compose run --rm -T --no-deps archive -cf - . | tar -tf -`. Treat the listing as private too. To match names and editions to files, inspect the index locally. For example:

```sh
docker compose exec -T postgres psql -X -U postgres -d assistant <<'SQL'
SELECT book, category, revision, content_key FROM assistant.memory_records;
SELECT title, rev, content_key FROM assistant.personal_skills;
SELECT title, rev, content_key FROM assistant.chat_documents;
SELECT name, 'attachments/' || digest || '.bin' FROM assistant.chat_files;
SQL
```

## File versions and cleanup

Published revisions are immutable. A save writes a temporary file, syncs it and publishes it under its digest before committing the reference. Missing or damaged bytes cause an error. Never overwrite a digest file. Use the editing paths above to preserve review, Undo and cross-device sync. Unreferenced files from rollback or withdrawal are eligible for worker cleanup once the file is five minutes old. Historical document editions and other live references keep their bytes. Forget does not erase independent copies in messages, exports or backups.
