# CleanFrame 0.7.1

Fork release for Samsung The Frame 65" (2022), `QE65LS03BAUXXH`, Tizen 6.5.
Based on CleanFrame 0.7.0 by Nathan Clark. The source manifest requires Tizen
6.5 and keeps the `nClrkHome1` / `nClrkHome1.FrameHome` identity; see
[CHANGELOG.md](CHANGELOG.md) for the full categorized history.

## Highlights

- **2022 Frame native screens:** TV settings uses `org.tizen.menu` below Tizen 7
  with `com.samsung.tv.coba.setting` fallback; Samsung Home uses the Smart Hub
  app-control route with plain-launch fallback; Art Mode launches
  `org.tizen.art-app` directly. Refused routes fall back; timeouts do not open a
  second screen.
- **New Home layouts and apps:** Grid layout with Recently watched, App tile
  style (Glass or App colour), and up to 30 Home apps with a scrolling editor and
  windowed Dock rendering.
- **Art Mode idle timer:** Settings → Art Mode optionally opens Art Mode after
  5, 10 or 30 idle minutes on visible Home. Default is off.
- **In-app TV pages:** Sound, Network and TV information pages with feature
  detection, unavailable states and no DUID display, alongside native TV settings
  and Inputs.
- **HDMI improvements:** Back from Home returns to the active HDMI input;
  multi-provider `VIDEOSOURCE` records are merged while preserving native source
  objects.
- **Startup and painting work:** Home stays hidden until the first look is ready
  (max four seconds); measured Tizen 6.5 painting stages, baseline JPEG
  wallpapers, eager first wallpaper decode, font request from the page head, and
  the Frame 2022 translate-only focus pass.
- **Catalogue cleanup:** regional YouTube/Prime Video name matching, normalised
  app names and Samsung TV Plus filtering.
- **2022 Frame native Home profile source:** separate offline
  `scripts/native-home/frame-2022/` profile for firmware `T-PTMDEUC-1720.7`
  (`netcoreapp3.1`, `RollForward=Major`, exact firmware/identity guards). It is
  source-only; applying native Home remains an explicit owner-authorized TV task
  with a captured original-value baseline and tested restore.

## Verification

- `npm run check`: 22 device-adapter tests pass.
- `CLEANFRAME_PUBLIC_FONTS=1 npm run check:browser`: 558 checks pass.
- `npm run check:tools`: 15 tests pass.
- `npm run check:performance`: 86 checks, 0 failures.
- `npm run check:public`: 230 public-source files pass.
- `python3 -B scripts/native-home/frame-2022/check.py`: 3 profile tests pass.

Browser and adapter tests mock the Tizen boundary. Physical TV compositor,
remote feel, visible Samsung destinations, Art Mode idle timer, startup timing
and native Home behavior still need visible confirmation on the target set. Not
included: live HDMI/source preview, local idle slideshow, USB photo source, and
upstream 0.8/0.9 features (Horizon, inset frame, expanded wallpaper gallery).

## Install and upgrade notes

- Package identity is preserved for in-place updates: `nClrkHome1.FrameHome`.
- Build from source with your own SDK-generated identity/certificates in ignored
  `.local/signing.json`. Do not install another owner's signed widget.
- Preferences stay at schema version 3; `artIdle` defaults to `off`, missing
  `look.tiles` defaults to `glass` and missing `watched` is empty.
- Native Home/startup is not changed by this release's web app installation.
  Keep any private native Home recovery baseline and restore it before changing
  app identity or uninstalling.

## Credits

Upstream CleanFrame by Nathan Clark (`nthnclrk`), MIT. This fork release adapts
work and findings from `sKlat-beep/CleanFrame`, `elwoolfio/CleanFrame`,
`Leskos/CleanFrame`, `klein0r/CleanFrame`, `doctor-io/CleanFrame`,
`deju145/CleanFrame`, `pyed/CleanFrame`, `P6A9/CleanFrame` and
`Themoeman/CleanFrame`. Third-party asset terms remain in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
