---
title: "Mac & iPhone"
---

The web client ships with the backend and works on its own. The native apps require access to the separate `Waddleby/apple` repository. There is no public app download linked here yet.

## Build the apps

In the Apple source folder, open `Waddleby.xcodeproj` in Xcode 27.2. Select the Waddleby scheme and run on your Mac or iPhone simulator.

To build and verify both local bundles from the Apple folder, run

```sh
sh build-local.sh
```

## Connect to your host

Choose **Pair device** in web settings. Check the server address before creating your setup code. Use the same trusted [Caddy HTTPS address](/docs/server/#https-with-caddy) on Mac, iPhone and iPad. Paste the code into the app, verify the destination and connect. The app saves its own device key in Keychain.

To switch servers, choose **Settings → Server → Disconnect**. Your conversation history stays on the server. If the connection drops, the app retries automatically and keeps unsent drafts on your device.
