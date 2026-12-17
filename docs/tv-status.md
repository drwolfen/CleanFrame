# Reference TV and verification status

Recorded through 20 October 2026. These results describe the maintainer's TV. Other models, firmware and operating systems need their own checks. Repo-only work must not contact the TV.

Reports from other owners are listed separately in [TV compatibility evidence](compatibility.md). They do not change the reference results below.

## 2022 Frame fork status

Updated 16 December 2026 for the `drwolfen/CleanFrame` fork targeting
`QE65LS03BAUXXH` (2022 Frame, Tizen 6.5, firmware version not exposed).

The following are source/browser-checked changes, not physical-TV results for
this fork:
- Native screen routing from the 2022 Frame reports: TV settings uses
  `org.tizen.menu` below Tizen 7 with `com.samsung.tv.coba.setting` fallback;
  Samsung Home uses the Smart Hub app-control route with plain launch fallback;
  Art Mode uses a plain `org.tizen.art-app` launch.
- HDMI Back returns to the TV's active HDMI input; multi-provider `VIDEOSOURCE`
  records are merged; regional YouTube/Prime names are recognised and Samsung
  TV Plus is filtered.
- Merge of the measured Tizen 6.5 performance/UI work: Grid layout, 30-app Home,
  Recently watched, App tile style, Sound/Network/TV information pages, lazy
  `webapis.js`, baseline JPEG wallpapers, startup painting changes and speed
  passes. Those measurements came from other owners' TVs, not this Frame.
- Optional Art Mode idle timer (default off; 5/10/30 minutes), saved as
  `artIdle`. It has only simulated browser timing coverage.
- Cold start keeps the Home scene hidden until the first look is ready or four
  seconds pass. Physical cold-boot feel remains unverified.
- A separate source-only [2022 Frame native Home profile](../../scripts/native-home/frame-2022/README.md)
  exists for firmware `T-PTMDEUC-1720.7`. No helper has been built, staged, or
  applied on this fork's TV from this checkout.

Run `npm run check` and `CLEANFRAME_PUBLIC_FONTS=1 npm run check:browser` for the
current offline source checks. Before claiming a device result, test Settings,
Samsung Home, Art Mode, HDMI Back, Art Mode idle timer, startup and any native
Home profile visibly on the TV with its own recovery baseline.

## Hardware and OS

| Item | Reference setup |
| --- | --- |
| TV | Samsung 55-inch The Frame, QA55LS03DAWXXY / LS03D |
| Firmware | 2130.0; displayed firmware string T-PTMDUABC-0090-2130.0 |
| OS and architecture | Tizen 9.0.0, ARMv7 / 32-bit ARM, confirmed by developer capability and native probe |
| Native helper environment | SDK user UID 901, .NET 6 runtime and required native libraries confirmed on this TV |
| Web engine | Exact Chromium/WebKit version has not been recorded; keep runtime ES5-compatible |

Developer Mode is enabled. The developer connection needed a full mains power cycle after enabling it. Network address, device identifier, signing material and diagnostic dumps are private local configuration.

## Source switching and clock, verified 30 October 2026

Build 0.6.10 was installed and exercised on the TV. Selecting HDMI 1 or HDMI 4 in All apps switched the TV to that input and left it there; the TV Window API `show` and `setSource` both reported success, the window was hidden and the TV's own viewer app (`org.tizen.tv-viewer`) took the input over. Pressing Home from the input brought CleanFrame back both times. The caption clock showed local time in 24-hour form throughout (`13:42`, `14:22`, `15:02`).

Debug logging from the app needs the host's inbound rule `sudo ufw allow from 192.168.41.0/24 to any port 45994 proto tcp`; without it the app's XHR posts never arrive and the TV looks silent. The log sink is `scratch/tvlog.py` on port 45994. The TV's shell transport only accepts `applist`, `execute`, `appinstall` and `vd_appinstall`; `echo`, `ls` and `cat` return nothing, and backtick command substitution inside an `appinstall tpk` package name fails with `closed`.

## Current app and identity

CleanFrame 0.6.1 was signed, installed in place and launched on 20 October. The SDK reported installation complete, retained the app in its installed list and returned a successful launch. The author certificate and application identity stayed stable. The original Home/startup recovery snapshot and previous signed 0.6.0 package remain local.

- Package: `nClrkHome1`
- Application: `nClrkHome1.FrameHome`
- Display name: `CleanFrame` (earlier builds used `Frame Home Test`)

The current interface has List and Dock, independent appearance choices, an app editor, grouped Settings and fifteen wallpapers. Public builds contain Manrope, Geist and Newsreader. The public-source cleanup changed neither the installed widget nor the native configuration.

## Physically confirmed

The maintainer confirmed that the custom interface appears, opens Netflix and YouTube using the normal remote, and opens Other apps. The physical Home button from Netflix returns to CleanFrame. Netflix handles repeated Back inside its own app; an exit destination was not observed.

Netflix uses `org.tizen.netflix-app`. YouTube uses `9Ur5IzDKqV.TizenYouTube`, with `com.samsung.tv.cobalt-yt` as a fallback. These IDs came from this TV's installed-app list. Other TVs must discover their own IDs.

## Pending physical checks

The 0.6.1 installation and launch responses are command evidence. Current rendering, fonts, expanded catalogue, Settings and remote feel still need physical observation. Also pending are native Art Mode's destination, TV settings, corrected Samsung Home escape through `com.samsung.tv.csfs`, and normal power-on after streaming or Art Mode. An earlier report of startup after Netflix was provisional.

Browser and package checks establish source behaviour and archive contents. CPU-throttled Chromium timings are development comparisons; they are not TV benchmarks. Current browser checks are described in [testing](testing.md).

## Native Home and recovery

Native Home/startup was configured separately on 19 October. A guarded one-shot helper ran as the SDK user. Original typed values were saved privately before apply; exact-value restore/readback and reapply passed. The latest recorded readback assigns CleanFrame to Home, startup and boot-backup, with Home autostart enabled. The first-screen type still names Samsung Home.

Preserve this configuration and `.local/native-home/original.json`. Restore the original Home/startup values before uninstalling CleanFrame or changing its identity. The maintained command is `python3 scripts/native-home/run.py restore`; use it only in an explicitly authorised TV task. The earlier last-app-resume menu experiment does not describe the current native assignment.

The helper uses undocumented native operations, guarded for the reference identity and firmware. Its source is in `scripts/native-home/`; compiled tools, original values and diagnostics stay private. See [development](development.md), the [setup guide](agent-tv-setup-guide.md) and the [native helper notes](../scripts/native-home/README.md).

Implementation reference: [S90D firmware 2130 native Home work](https://github.com/splitcipher/couchroot/blob/83906b468836869933012da03a4018fb339462b3/docs/devices/s90d/README.md). That is a different model; it does not establish compatibility with another TV.
