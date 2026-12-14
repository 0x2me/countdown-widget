# Countdown widget

An iPhone home-screen widget for [Scriptable](https://scriptable.app) that counts down the days to the big things coming up.

## What it shows

- Birthdays (any calendar with "birthday" in its name, or "birthday" in the event title): 🎂
- Public holidays (any calendar with "holiday" in its name): 🎉
- Events tagged with ⭐ or `#cd` in the title: ⭐ (✈️ for a flight or trip). The tag is hidden on the widget.
- Every event in a shared calendar whose name matches `SHARED_CAL` in the script.

It looks 365 days ahead. Events 7 days away or less are highlighted. Small, medium and large sizes work.

## Install

1. Install Scriptable from the App Store.
2. In Scriptable, tap **+**, paste `countdown-loader.js` and name the script **Countdown**.
3. Run it once with ▶️ and allow calendar access.
4. Add a Scriptable widget to the home screen, then long-press it > **Edit Widget** > Script: **Countdown**.

The loader downloads the latest `countdown-widget.js` from `main` each time the widget refreshes, so a push here updates the phone. It keeps a local copy for when the phone is offline.
