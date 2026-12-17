# Changelog

All notable changes to this fork of CleanFrame are recorded here. This fork is
based on [nthnclrk/CleanFrame](https://github.com/nthnclrk/CleanFrame) 0.7.0 and
targets Samsung The Frame 65" (2022), `QE65LS03BAUXXH`, on Tizen 6.5.

## [0.7.1] - 2026-12-17

### Added

- **Tizen 6.5 native screen routing.** TV settings now opens `org.tizen.menu`
  below Tizen 7, with a fallback to `com.samsung.tv.coba.setting`. Samsung Home
  opens through the Smart Hub app-control route (`com.samsung.tv.csfs`,
  `entry_point=smarthub_key`, `switch_page=d/media.category`) with a plain-launch
  fallback. Art Mode launches `org.tizen.art-app` directly. Fallbacks run only
  after a refusal, not after a timeout, so two system menus cannot open together.
- **Grid Home layout.** A vertical-scrolling seven-column Home view with an
  optional Recently watched row above the app grid. Recently watched keeps the
  last six launched apps (four shown) and reopens the app; it does not claim to
  launch an individual show or episode. See `docs/interaction-behaviour.md`.
- **Up to 30 Home apps.** The previous nine-app limit is raised to 30. The On
  Home editor column scrolls with focus, and Dock rendering windows tiles near
  the visible range so a 30-app Home stays responsive.
- **App tile style.** Settings → Layout → App tile style selects Glass (the
  default translucent plate) or App colour (a brand-colour gradient with a
  neutral fallback for unknown apps). Applies to Grid and Recently watched; Dock
  and List keep their existing plates.
- **Settings → Art Mode idle timer.** Off by default; optionally opens native Art
  Mode after 5, 10 or 30 idle minutes on visible Home. Input, pointer movement,
  focus return or visibility return resets the timer. A pending launch, open
  panel or hidden launcher pauses it. Saved as top-level `artIdle`.
- **Settings → Samsung TV pages.** In-app Sound (volume slider, mute, output
  format), Network (connection, TV name, IP/MAC/DNS/gateway, Wi-Fi name and
  signal) and TV information (model, model code, firmware, panel, HDR) pages.
  Each feature-detects its API and shows an unavailable state rather than a
  fabricated value. The DUID is never read or displayed. Sound and Network/TV
  information use `tizen.tvaudiocontrol` and lazy-loaded `webapis` APIs.
- **Back returns to the active HDMI input.** On Home, Back checks the TV's
  current source with `tvwindow.getSource()`; when an HDMI input is active it
  switches back through the same source/viewer route. On other sources it keeps
  the existing stay/Samsung Home choice.
- **Multi-provider HDMI discovery.** When `getPropertyValueArray('VIDEOSOURCE')`
  is available, every provider is queried and merged by port while preserving
  each native source object, with a two-second fallback to the single-property
  route. Existing connected and sleeping/disconnected handling is retained.
- **Regional app matching and filtering.** YouTube and Prime Video are matched
  by display name when regional package IDs differ, installed app names are
  whitespace-normalised, and Samsung TV Plus
  (`HEPsqFNie0.tvplusstandalone`) is filtered from All apps.
- **2022 Frame native Home profile source.** New separate
  `scripts/native-home/frame-2022/` profile with offline preparation, tests and
  README for firmware `T-PTMDEUC-1720.7`. It generates a private
  `netcoreapp3.1` / `RollForward=Major` helper with exact firmware, identity and
  package-directory guards, plus a model-guarded runner. Preparation never
  connects to or writes a TV.
- **Measured Tizen 6.5 performance tooling.** Added `scripts/tv-perf.mjs` (timing
  recorder, scripted cold starts, traces, suite comparison, install/backup/restore
  helpers) and `scripts/visual-diff.mjs` (reproducible desktop screen diff), with
  deployment documentation in `docs/deployment-and-expansion.md`.
- **Changelog and release notes.** Added this changelog and refreshed
  `RELEASE_NOTES.md` for the fork release.

### Changed

- **Startup painting.** On cold start the Home scene remains hidden until the
  first look is ready or four seconds pass, avoiding repeated fallback paints
  while still allowing remote input to update state. The first wallpaper is
  installed eagerly and decoded with its first frame; changing wallpaper keeps
  the normal decode-before-swap path.
- **Frame 2022 speed pass.** Focus and press animation uses translate only where
  scaling re-rasterised on the TV; Type/Glass scale states snap; the sliding Dock
  shelf gradient mask is removed and partly visible tiles are dimmed; Dock edge
  hiding measures the start and settled positions instead of forcing a layout
  every frame; focus status skips its layout query when there is no status.
- **Measured painting changes.** Adopted the 10-stage Tizen 6.5 work: boxed
  full-stage corner glows, Grid/Dock/List layer stacking above the Home controls,
  kept photo/overlay layers, kept List/focus-lens painted tiles with
  `will-change`, baseline JPEG wallpapers (same pixels, faster TV decode), drawing
  TV Settings pages before reading them, avoiding Settings repaint work, asking
  for the interface font from the page head, and stopping unchanged Home photo
  repaints.
- **Native TV settings row restored.** Settings → Samsung now includes TV
  settings again alongside Samsung Home, Inputs, Sound, Network and TV
  information, using the Tizen 6.5-aware routing above.
- **App catalogue and settings copy** updated for the Grid layout, 30-app Home,
  Recently watched, App tile style, Art Mode timer and new TV pages.
- **Manifest and package version** updated to `0.7.1`. The installed identity
  remains `nClrkHome1` / `nClrkHome1.FrameHome`, and `required_version` remains
  `6.5`. New privileges for the in-app TV pages are
  `http://tizen.org/privilege/tv.audio`,
  `http://developer.samsung.com/privilege/network.public` and
  `http://developer.samsung.com/privilege/productinfo`; the existing internet
  and TV Window privileges remain.
- **Preference schema** remains version 3. New `artIdle` defaults to `off`;
  missing `look.tiles` defaults to `glass`; missing `watched` defaults to empty.
  Version 2 saves switch to Grid once on first start, as introduced by the
  merged Grid work; existing apps, order, wallpaper and other choices survive.

### Fixed

- TV settings no longer appears to do nothing when `com.samsung.tv.coba.setting`
  reports success without showing a screen on Tizen 6.5 / 2022 Frame.
- Native Samsung Home and Art Mode use routes reported working on the 2022 Frame
  generation instead of launch paths that can silently do nothing.
- HDMI source discovery handles firmware exposing multiple `VIDEOSOURCE`
  providers without losing the native source records needed by `setSource`.
- All apps no longer shows duplicate/regional YouTube or Prime entries under
  unexpected IDs, and Samsung TV Plus no longer clutters the catalogue.
- The previous 9-app Home limit, stale README/behaviour descriptions, and
  original upstream-only release notes are removed or updated for this fork.

### Performance notes

These measurements were recorded in the merged Tizen 6.5 work on a Samsung
`QN75Q60BAFXZA` (Chromium 85, software painting), not on this fork's 2022 Frame:

- Cold start photo on screen: 2,630 ms → 1,137 ms in the final measured series.
- Home press restart first frame: 767 ms → 491 ms.
- Arrow press: Grid 67 → 47 ms, Dock 81 → 50 ms, List 333 → 50 ms,
  Home controls 105 → 39 ms.
- Open Settings 187 → 99 ms; leave Settings for Home 912 → 51 ms.

The `elwoolfio` Frame 2022 pass reported desktop CPU x8 main-thread work per
press falling from 17.7 ms to about 14 ms, and identified animated scale
re-rasterisation on a Frame 2022. Re-measure on the target TV before relying on
specific timings there.

### Native Home and recovery

The 2022 Frame profile is source-only in this release. It prepares adapted
helper source under ignored `.local/frame-2022/` after the owner supplies a
profile identity. Applying native Home writes undocumented TV settings and is
not part of the release checks or source installation. Requirements:

- exact target firmware (`T-PTMDEUC-1720.7` in this profile), model, SDK user and
  launcher identity checks;
- a private original-value baseline captured before any write;
- tested `restore` on the same firmware;
- awareness that a firmware update can make the helper refuse restore; disable
  automatic updates while native Home is applied and re-verify after updates.

### Verification and limits

Offline verification for this release:

- `npm run check`: 22 device-adapter tests pass.
- `CLEANFRAME_PUBLIC_FONTS=1 npm run check:browser`: 558 browser checks pass.
- `npm run check:tools`: 15 tool tests pass.
- `npm run check:performance`: 86 performance checks pass, 0 failures.
- `npm run check:public`: public-source checks pass for 230 files.
- `python3 -B scripts/native-home/frame-2022/check.py`: 3 profile tests pass.

The tests mock the Tizen boundary. They do not prove a physical TV compositor,
remote feel, visible Samsung destinations, Art Mode destination, Art idle timer,
startup timing or native Home behavior on a particular set. Confirm those
visibly on the target TV. Not included in this release: live HDMI/source preview,
local idle photo slideshow or USB photo source, and upstream 0.8/0.9 features
such as Horizon/inset frames/expanded wallpaper gallery.

## [0.7.0] - 2026-11-02 (upstream base)

Initial upstream base merged into this fork: CleanFrame 0.7.0 by Nathan Clark,
including Tizen 5.0 installation floor, discovered HDMI inputs, experimental
2020 LS03T native profile, repository hardening and contributor compatibility
reports. See the upstream release notes for the detailed 0.7.0 history.

[0.7.1]: https://github.com/drwolfen/CleanFrame/releases/tag/v0.7.1
[0.7.0]: https://github.com/nthnclrk/CleanFrame/releases/tag/v0.7.0

## Credits

Fork maintainer: `drwolfen`. Upstream CleanFrame: Nathan Clark
(`nthnclrk`), MIT licence. This release incorporates or adapts work and findings
from:

- `sKlat-beep/CleanFrame` — measured Tizen 6.5 painting stages, Grid layout,
  30-app Home, Recently watched, App tile style, Sound/Network/TV information
  pages, lazy `webapis.js`, TV timing/visual-diff tools and deployment docs.
- `elwoolfio/CleanFrame` — Frame 2022 focus/paint speed pass.
- `Leskos/CleanFrame`, `klein0r/CleanFrame`, `doctor-io/CleanFrame` — Tizen 6.5
  native screen routing and 2022 Frame native Home findings.
- `deju145/CleanFrame` — multi-provider `VIDEOSOURCE` preservation.
- `pyed/CleanFrame` — active-HDMI Back return and startup paint reference.
- `P6A9/CleanFrame` — regional app-name recognition and normalisation.
- `Themoeman/CleanFrame` — Samsung TV Plus filtering.

Third-party assets retain their own terms; see `THIRD_PARTY_NOTICES.md`.
