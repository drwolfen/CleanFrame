# Fork notes

This repository is a fork of CleanFrame by Nathan Clark.

- Original: <https://github.com/nthnclrk/cleanframe>
- Original author: Nathan Clark (`nthnclrk`)
- Original licence: MIT (see [LICENSE](LICENSE))

Credit for the interface, the build and check tooling, the native Home helper and the documentation set belongs to the original author. This fork keeps that work intact and adds the changes listed below.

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
- A LAN log sink and diagnostic logging in the app
- Fork notes, credits and target-device records

## Tooling

Written with **DeepSeek-V4.1-Flash-1017-UNCENSORED** running in Hermes Agent, driving the browser check harness, the packaging script and `sdb` against the TV. The browser suite has 348 checks; the device behaviour above was confirmed on the TV named here.

## Upstream

Keep `nthnclrk/cleanframe` as upstream when rebasing. This fork does not track upstream automatically.
