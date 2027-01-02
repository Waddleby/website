---
title: "Places & Travel"
---

Let Pip look up trains, weather, routes and public holidays, and tell you when a journey you watch changes.

## Add a profile

These connectors need v0.1.0-beta.3 or newer. Open **Settings → Connectors** on the web. Add a profile for each place, region or journey you want to use. These four connectors run in the gateway without an extra Compose service. The name you give a profile helps Pip tell places apart.

For automatic updates, open **Permissions**, set the relevant tool to **Always allow**, enable scheduled reads and turn on automatic checks. The first check establishes a baseline. Later changes go through the same notification rules as other connected apps. Editing a profile pauses automatic checks until you enable them again.

## SBB

1. Add an SBB profile. You can leave the stops blank and use [transport.opendata.ch](https://transport.opendata.ch/) without a key. A [Swiss OJP 2.0](https://opentransportdata.swiss/en/) key switches the profile to that service. Use exact stop names with OJP.
2. Open **Settings → Places & Travel** on the web or **Connections → Places & Travel** on Apple. Pick the profile and search for your trip. An arrival deadline includes your arrival buffer, ten minutes by default.
3. To follow a connection, enable automatic checks for **Check journeys** and choose **Watch journey**. Each profile holds one watch. You can replace it or stop it at any time. Monitoring starts within 24 hours of departure and ends at scheduled arrival. Delays, platform changes and transfer risks depend on provider coverage. Check SBB Mobile if Pip cannot confirm a service.

To save a purchase, choose a text receipt or a PDF with selectable text. Your device extracts the text and sends it to your own server for a preview. Check the details before saving. **Clear manual imports** removes the saved ticket summaries for that profile. Layout support is limited, especially outside German. A day pass or an EasyRide receipt never starts a watch.

To find tickets in your email, open **Settings → Places & Travel** on the web, pick your SBB profile and choose a mailbox under **Find tickets in my email**. It lists your connected Gmail accounts. Changing the mailbox pauses automatic checks for this profile until you turn them on again. Allow **Search threads** and **Get message** on that mailbox, and **List tickets** on SBB. Background import also requires scheduled reads on both accounts. Pip checks up to ten matching messages from the last 90 days and extracts supported plain-text receipts. This is a rolling view. Choose **Off** to stop at any time.

Waddleby does not sign in to SwissPass, purchase tickets or provide a ticket for inspection. Keep your original ticket in SBB Mobile.

## Know when to leave

From v0.1.0-beta.9, Pip can tell you when to leave for an appointment in your calendar.

1. In your SBB profile, enter a **Start address** such as your home, with street, number and town. Leave the OJP key empty.
2. Turn on **Tell me when to leave for appointments** and save.
3. Open the profile’s permissions. Set **Find journeys** to **Always allow**, turn on scheduled reads and automatic checks, then save.
4. Make sure automatic checks are on for your Google Calendar too.

About ten minutes before you have to go, Pip writes something like “Leave at 13:44 for Dentist at 14:15. 101 from Bern, Schanzenstrasse at 13:53. You arrive at 13:59.” It looks at the timetable again right before that. Your arrival buffer is included.

- The appointment needs a time and a full address. Pip skips video calls and room names, and stays silent if the timetable finds a different place.
- If another appointment with an address ends shortly before, the journey starts there. Otherwise it starts at your start address, wherever you are.
- During quiet hours the message appears in Chat, but you don’t get a push.
- This covers public transport in Switzerland. The addresses go to [transport.opendata.ch](https://transport.opendata.ch/). Your model never sees them.

## Weather

From v0.1.0-beta.9, ask “What’s the weather in Lucerne tomorrow?” and the reply comes with a card: the current weather, the next hours, the week and any warnings. You can ask about any place. Your saved place is used when you don’t name one.

The data comes from Open-Meteo, or from [Apple Weather](https://weatherkit.apple.com/legal-attribution.html) if your server has an [Apple key](#use-apple-weather-and-apple-maps).

To save a place, enter coordinates or search for one. [Open-Meteo](https://open-meteo.com/) receives the coordinates and returns hourly temperatures, precipitation probabilities and gusts. Use the free service for noncommercial use or supply a customer key. Optional [MeteoAlarm](https://meteoalarm.org/) warnings match published Swiss polygons on your server. Check official warnings directly for safety decisions.

## Maps

From v0.1.0-beta.9, ask “How do I walk from the station to the Lion Monument?” and the reply shows the way on a map, with time and distance. **Open in Apple Maps** continues there with the same start, destination and travel mode. In the Apple apps you can move the map in the chat. In the browser you can do that if your server has an Apple key. Otherwise the card draws the shape of the way.

Use [Swiss federal map search](https://map.geo.admin.ch/) to choose a location. Only submitting a search sends the query. You can also enter latitude and longitude directly. For travel times, add an [openrouteservice key](https://openrouteservice.org/) and destination. Walking, cycling and driving estimates use OpenStreetMap data without live traffic. Both endpoints go to the routing provider.

## Use Apple Weather and Apple Maps

With a key from a paid Apple developer account, the Weather and Maps connectors use Apple. This adds places and routes outside Switzerland and an estimated time for public transport. Apple shares no trains, stops or delays with other apps, so journeys still need the SBB connector.

1. In [Identifiers](https://developer.apple.com/account/resources/identifiers/list), register a **Maps ID** such as `maps.com.example.pip` and a **Services ID** such as `com.example.pip.weather`.
2. In [Keys](https://developer.apple.com/account/resources/authkeys/list), create a key with **Maps** and **WeatherKit**. For Maps, choose **Configure** and select your Maps ID. Download the `.p8` file. You can also add both to a key you already use for push.
:::web
3. Open **Settings → Server → Apple Weather and Maps**, choose the file and enter the team ID, the key ID and the Services ID.
:::

:::env
3. With Docker Compose, save the file as `private/apple_maps_key` and set `WADDLEBY_APPLE_TEAM`, `WADDLEBY_APPLE_KEY_ID` and `WADDLEBY_APPLE_WEATHER_SERVICE` (the Services ID). Then add `apple` to your [enabled apps](/docs/connectors/). With Helm, set `connectors.apple` and add the file to the Secret as `apple_maps_key`.
:::

The key stays on your server. Apple receives the places you ask about. If Apple Weather answers `NOT_ENABLED`, check that the Services ID exists and that WeatherKit is turned on for the key.

## Public holidays

Enter a country or subdivision such as `CH-BE` for Bern. [OpenHolidays](https://www.openholidaysapi.org/) supplies upcoming observances. Turn on **I take full public holidays here off** to let matching full-day holidays change your day mode. School breaks, local-only dates and optional observances stay informational. Your manual day correction takes priority.
