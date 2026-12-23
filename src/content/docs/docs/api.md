---
title: "Owner API v1"
---

This table follows the [generator source revision](/configure/). For a packaged server, select its release tag on GitHub. Use the [client contract](https://github.com/Waddleby/backend/tree/71669701e7e04b2486e068b9fcb8c5a4877a8831/contracts/client/v1/) for authentication, WebSocket requests, error handling and test vectors. The [OpenAPI specification](https://github.com/Waddleby/backend/blob/71669701e7e04b2486e068b9fcb8c5a4877a8831/contracts/client/v1/openapi.json) defines the HTTP operations.

| Method | Path | Operation |
| --- | --- | --- |
| `POST` | `/v1/settings/journeys` | travel |
| `POST` | `/v1/settings/review` | deviceReview |
| `POST` | `/v1/settings/home` | shareHomeDevices |
| `POST` | `/v1/settings/people` | reviewPeople |
| `POST` | `/v1/settings/meet` | meetTranscript |
| `GET` | `/v1/settings/setup` | setupProgress |
| `POST` | `/v1/chat/calls` | saveCall |
| `GET` | `/v1/chat/calls/{id}` | readCall |
| `POST` | `/v1/chat/calls/{id}/pictures` | uploadCallPicture |
| `GET` | `/v1/chat/calls/{id}/pictures` | listCallPictures |
| `DELETE` | `/v1/chat/calls/{id}/pictures` | deleteCallPictures |
| `GET` | `/v1/chat/calls/{id}/pictures/{picture}` | readCallPicture |
| `DELETE` | `/v1/chat/calls/{id}/pictures/{picture}` | deleteCallPicture |
| `POST` | `/v1/settings/passkey/login` | passkeyLogin |
| `POST` | `/v1/settings/passkey/verify` | passkeyVerify |
| `POST` | `/v1/settings/passkey/register` | passkeyRegister |
| `POST` | `/v1/settings/passkey/create` | passkeyCreate |
| `POST` | `/v1/settings/passkey/remove` | passkeyRemove |
| `POST` | `/v1/settings/passkey/revoke` | passkeyRevoke |
| `GET` | `/v1/settings/passkeys` | listPasskeys |
| `GET` | `/v1/settings/plan` | planStatus |
| `POST` | `/v1/settings/plan` | planLogin |
| `GET` | `/v1/settings/gateway` | gatewaySettings |
| `POST` | `/v1/settings/gateway` | gatewayChange |
| `GET` | `/v1/settings/skills` | settingsSkills |
| `POST` | `/v1/settings/password` | settingsPassword |
| `GET` | `/v1/settings/login` | settingsEnrollment |
| `POST` | `/v1/settings/login` | settingsLogin |
| `GET` | `/v1/settings` | settingsSnapshot |
| `POST` | `/v1/settings` | editSettings |
| `GET` | `/v1/settings/devices` | listDevices |
| `POST` | `/v1/settings/devices` | manageDevice |
| `DELETE` | `/v1/settings/devices` | lockSettings |
| `POST` | `/v1/pair` | pairDevice |
| `GET` | `/v1/chat` | chatHistory |
| `POST` | `/v1/chat` | chatSend |
| `POST` | `/v1/chat/work` | workChange |
| `POST` | `/v1/chat/memory` | memoryChange |
| `GET` | `/v1/chat/today` | planToday |
| `GET` | `/v1/chat/decisions` | decisionsList |
| `GET` | `/v1/chat/records` | recordsList |
| `GET` | `/v1/chat/documents/{id}` | documentGet |
| `GET` | `/v1/chat/investigations/{id}` | investigationGet |
| `GET` | `/v1/chat/sources/{id}` | sourcesList |
| `GET` | `/v1/chat/trace/{id}` | traceGet |
| `GET` | `/v1/chat/usage` | usageSummary |
| `GET` | `/v1/chat/apps` | appsList |
| `GET` | `/v1/chat/activity` | activityList |
| `GET` | `/v1/chat/lab` | labReview |
| `POST` | `/v1/chat/files/put` | filePut |
| `POST` | `/v1/chat/files/get` | fileGet |
| `POST` | `/v1/chat/push` | pushRegister |
| `POST` | `/v1/chat/voice/settings` | voiceSettings |
| `POST` | `/v1/chat/voice/preview` | voicePreview |
| `GET` | `/v1/chat/voice` | voiceStatus |
| `POST` | `/v1/chat/voice` | voiceStart |
| `GET` | `/v1/chat/socket` | chatSocket |
