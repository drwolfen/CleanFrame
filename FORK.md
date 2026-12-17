# Fork notes

This repository is a fork of CleanFrame by Nathan Clark.

- Original: <https://github.com/nthnclrk/cleanframe>
- Original author: Nathan Clark (`nthnclrk`)
- Original licence: MIT (see [LICENSE](LICENSE))

Credit for the interface, the build and check tooling, the native Home helper and the documentation set belongs to the original author. This fork keeps that work intact and adds the changes listed below. See [CHANGELOG.md](CHANGELOG.md) for the categorized 0.7.1 history and [RELEASE_NOTES.md](RELEASE_NOTES.md) for the release summary.

## Target device

- Samsung The Frame 65" (2022), model `QE65LS03BAUXXH`, device code `22_PONTUSM_FTV`
- **Tizen 6.5 — Tizen, not Android.** The widget declares `required_version="6.5"`.
- Web widget (`.wgt`), signed with this TV's developer certificate
- Firmware version is not exposed by the TV's local API and is recorded as unknown

## Changes in this fork

- HDMI 1 and HDMI 4 entries in All apps that switch the TV input through the TV Window API and hand the picture to the TV's own viewer app (`org.tizen.tv-viewer`), with the `SMSourceAPP` control and a plain launch as fallbacks
- 24-hour clock, zero-padded, no AM/PM
- Focus highlights drawn as masked fills on the List plate, Dock plate and All apps tile, so the corners stay round on the TV's compositing where a plain `border-radius` renders square
- Rounded All apps focus plate, with rows inset from the grid edges so no corner is clipped
- All apps tile names laid out on an explicit width, plus the connected device (`TV`, `Google TV`) as a tag on the HDMI tiles
- Native TV screen routing for Tizen 6.5: TV settings opens `org.tizen.menu` below Tizen 7 with `coba.setting` fallback, Samsung Home uses the Smart Hub app-control route with plain launch fallback, and Art Mode launches `org.tizen.art-app` directly
- HDMI Back returns to the active HDMI input; multi-provider `VIDEOSOURCE` discovery preserves native records
- Optional Art Mode idle timer in Settings (off by default; 5, 10 or 30 minutes)
- Grid Home layout, up to 30 Home apps, Recently watched, App tile style, in-app Sound/Network/TV information pages, and measured Tizen 6.5 painting changes from the `sKlat-beep/CleanFrame` branch
- Startup holds the Home scene hidden until the first look is ready (max four seconds), and the Frame 2022 focus/paint speed pass from `elwoolfio/CleanFrame`
- Regional YouTube/Prime Video name matching and Samsung TV Plus filtering
- Separate source-only 2022 Frame native Home profile under `scripts/native-home/frame-2022/` (not applied to the TV by this checkout)
- A LAN log sink and diagnostic logging in the app
- Fork notes, credits and target-device records

## Tooling

Written with **DeepSeek-V4.1-Flash-1017-UNCENSORED** running in Hermes Agent, driving the browser check harness, the packaging script and `sdb` against the TV. The browser suite has grown past 550 checks; earlier device behaviour in this fork was confirmed on the TV named here, while the 16 December 2026 source changes require fresh visible TV verification. Offline checks do not replace device testing.

## Upstream

Keep `nthnclrk/cleanframe` as upstream when rebasing. This fork does not track upstream automatically.
