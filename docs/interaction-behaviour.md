# Interaction behaviour — 0.7.1

## Home

- Dock: Left/Right scrolls the apps without wrapping. Up enters the top-right controls, starting with Art Mode or the last selected control. Left/Right moves between Art Mode, All apps and Settings. Down or Back returns to the selected app. The clock is at the top left.
- List: Up/Down scrolls the apps without wrapping. Right enters the bottom-right controls, aligned with the clock above. Up/Down moves between Art Mode, All apps and Settings. Left or Back returns to the selected app. The list fades at both ends as it scrolls.
- Grid: one vertical-scrolling view. Recently watched cards, newest first, sit above the Home apps in rows of seven. Left/Right moves within a row without wrapping. Up/Down moves between rows, scrolls so the focused row stays visible, crosses into the Recently watched cards and, from the top row, enters the top-right controls. Down or Back returns from the controls. OK on a card or tile launches that app. When nothing has been launched yet, the Recently watched row is hidden and Up from the first app row goes straight to the controls. Recently watched lists the last apps you launched (up to four shown, six kept), not individual shows: the TV gives a launcher no way to open a specific title inside another app, so a card reopens the app and it resumes where it left off if it supports that.
- OK opens the selected item. Focus alone never launches an app.
- Icons-only apps and controls reveal their names when focused. App presentation and control presentation are independent.
- Back from the app list or Dock returns to the HDMI input the TV reports under CleanFrame when one is active; otherwise it opens the choice to stay or open Samsung Home.
- A panel keeps focus within its own controls. Back closes one panel at a time.
- Returning to the running launcher keeps the selected app or panel item. There is no auto-return timer. Held OK and Back keys act once until the key is released.

## Settings and appearance

Settings opens a grouped overview: Background, Layout, Typography, Focus, Apps on Home, Art Mode and Samsung. OK opens a group. Appearance groups use a two-pane screen with visible choices on the left and the committed Home preview on the right.

| Group | Choices |
| --- | --- |
| Background | Photo, Light, Dark; Wallpaper and Rotation when Photo is active |
| Layout | List, Dock or Grid; App tile style (Glass or App colour); independent Text, Icons or Both choices for apps and Home controls |
| Typography | Manrope, Neue Montreal, Mori, Pangram Sans, Geist and Newsreader, when available |
| Focus | Type or Glass; Soft, Frost or Clear tint material |
| Apps on Home | Membership and arrangement editor |
| Art Mode | Never automatic, After 5 minutes, After 10 minutes, After 30 minutes |
| Samsung | Samsung Home, TV settings, Inputs, Sound, Network and TV information |

Up/Down moves between rows. Left/Right moves between choices in a horizontal row. Focus alone changes neither the preview nor saved preferences in these appearance groups. Wallpaper has its own temporary photo preview, described below. OK applies the focused value. A checkmark identifies the applied value; the filled plate identifies remote focus. Applying the current value does not write again.

Material applies to a photographic Dock, or Glass focus on a photographic List. Inactive material choices remain visible with an explanation and are skipped during navigation. Their stored value is retained. Wallpaper and rotation are also inactive on flat backgrounds.

A font or photo change applies only after its resources are ready and storage succeeds. A load or storage failure keeps the previous appearance and checkmark, with a Try again action. Back cancels a pending change, leaves the group and keeps completed changes. Late load callbacks cannot apply a cancelled choice. There is no Save button. Returning to a group restores its last choice focus; returning to Settings restores its category focus. Rotation is nested within Background, and Back returns to its Rotation row.

The selected font applies to Home app names, the clock and Home controls, including Newsreader. Settings, All apps, the Home editor and status text retain Manrope. The preview shows the committed Home appearance and its clock continues to update. Pangram faces are available in Nathan's private build when the local files are present; their binaries are not included in the public source. An unavailable optional face is omitted. If the baseline font is slow or missing, Home remains usable with a local fallback and can recover when the font loads.

## App tile style

Settings → Layout → App tile style chooses Glass (a translucent plate with the app mark, the default) or App colour (a solid-to-darker gradient in the app's brand colour, with the mark and name). The choice applies live and is saved with the other appearance choices. Brand colours come from a small table of approximate colours in `app/main.js` (`BRAND_COLOURS`); no brand artwork is bundled. An app with no entry, such as one you added yourself, gets a neutral muted colour derived from its id. The style applies to Grid tiles and Recently watched cards; Dock and List keep their existing plates and ignore it. Neither style uses live blur.

## Art Mode timer

Settings → Art Mode chooses Never automatic (default), After 5 minutes, After 10 minutes or After 30 minutes. When enabled, no key press, pointer input or focus/visibility return for the selected time while Home is visible starts native Art Mode through the Art Mode route. `minuteMs` in the browser harness can shorten the interval in tests. A pending launch, open panel, other app or hidden launcher pauses the timer; after Art Mode or another app returns, the idle period starts again. The choice is saved as top-level `artIdle` in the existing preference key.

## Streaming apps

The nine default apps (Home can hold up to 30) keep their known native IDs. Other installed consumer apps can also be added to Home. Launching uses the public `tizen.application.launch` API with the app's native ID. Missing apps and denied launches produce a real error. No web player, placeholder success page or account credential is embedded.

## All apps

The panel reads `tizen.application.getAppsInfo` on entry and shows the filtered consumer apps alphabetically. Samsung's visibility flag alone also exposes system utilities, so EP packages, background services, ad players, account utilities, placeholders and duplicates are omitted. Known brands use bundled marks. Other apps use their local installed icon, with initials as a fallback.

The five-column grid scrolls with remote focus. Every tile shows the app name, or the port name for an HDMI source, below its icon, laid out on an explicit 292px width so the TV's WebKit gives the label real width; HDMI tiles also carry the connected device (`TV`, `Google TV`) in the top right corner so the port and the device are both readable at a glance. Focus is drawn as its own masked fill rather than as a background on the transformed element: a 48px-radius glow inside the grid tile with the rows inset from the grid edges, a 100px pill fill on the Dock plate, and a 38px fill on the List plate. Each fill is masked with corner circles plus edge bands, which keeps the corners round on the TV's compositing where a plain `border-radius` renders square. OK launches an app; its On Home badge shows membership. Up from the first row reaches Apps on Home, which opens the editor. An API failure shows a retry and keeps saved Home choices. Browser previews report that installed-app discovery and launching require the TV.

## Apps on Home

Open the editor from Settings or All apps. On Home shows the current order on the left. Not on Home shows Recently removed first, followed by other installed apps on the right. Home holds one to 30 apps. The On Home column scrolls with remote focus, so every row is reachable.

- Reorder: OK on an app name picks it up. Up/Down moves it. OK places it and saves the order. Back puts an unplaced app back without saving that move.
- Remove: Right from an app name reaches Remove from Home. OK saves the removal and moves focus to the same app in Recently removed. The app stays installed.
- Add: OK on an app in Not on Home adds it and saves. A recently removed app returns to its previous position within the editing session; another app is added at the end. Focus follows the app to its Remove from Home control, so another OK can reverse the addition.
- Undo reverses a completed addition, removal or reorder from the current editing session. Done or Back closes the editor and keeps completed changes. Undo history ends when the editor closes.

Removing the last Home app or adding a 31st app is prevented, with a message that states the limit. A failed storage write keeps the committed choices and order, with a retry message. Saved native app IDs and names survive a restart or a failed catalogue refresh.

## Art Mode and Samsung screens

Art Mode uses a plain `tizen.application.launch` of the installed `org.tizen.art-app` on the 2022 Frame, where the app-control route reported success but did not open Art Mode. Native Samsung Home uses the Smart Hub app-control route (`com.samsung.tv.csfs`, `entry_point=smarthub_key`, `switch_page=d/media.category`) and falls back to a plain launch when the route is refused. TV settings tries `org.tizen.menu` before `com.samsung.tv.coba.setting` below Tizen 7, and reverses that order from Tizen 7 or when the platform version is unknown; each fallback runs only after a refusal, not after a timeout, so two menus cannot both open.

On the Tizen 6.5 2022 Frame, `com.samsung.tv.coba.setting` reports success without showing anything, while `org.tizen.menu` opens the visible settings menu. Sound, Network and TV information remain available directly in Settings → Samsung. Exact on-device destinations are recorded in [TV status](tv-status.md); launch callbacks alone are not visual proof. There is no blind power-key fallback.

All calls have bounded response handling. A failure leaves CleanFrame usable. No simulated device success views remain. Browser validation cannot confirm the visible Samsung destination.

Installed-app discovery allows up to 20 seconds for large TV catalogues; launch controls retain an 8-second limit. Opening All apps or the editor refreshes the catalogue while retaining saved Home choices. No discovery polling runs during hidden startup.

## HDMI inputs

Settings → Samsung → Inputs opens the HDMI chooser. The adapter reads the TV’s actual connected and disconnected source records, including sleeping devices that may be listed as disconnected. When the firmware exposes `getPropertyValueArray('VIDEOSOURCE')`, every provider is queried and merged by port while preserving each native source object; otherwise the single-property route is used, with a two-second fallback if the provider array is unavailable or empty. It does not guess a universal port count or add a fourth default Home control. Missing APIs, denied access and discovery failure produce an unavailable/error state rather than invented ports. The active source comes from the synchronous `tvwindow.getSource()` return value.

Up/Down selects an input. OK requests that exact source; Back returns to Samsung Settings. Retry after a failed load rereads the available sources. A routing error remains an error, and a failed handoff leaves the launcher usable. Timed-out or cancelled requests cannot start a later routing or viewer action; a native request already sent to the TV may itself be uncancellable.

Selecting a source, opening Samsung’s viewer, seeing the expected HDMI picture and waking a CEC device are separate results. The portable implementation does not import firmware-specific viewer payloads or claim to wake a sleeping device. No input discovery or polling runs during hidden startup.

## TV settings: Sound, Network and TV information

Settings → Samsung also opens three pages that read the TV. Each page probes its API when it opens, so a TV that lacks or rejects one shows "<name> is unavailable on this TV." with a Try again row, and the other pages are unaffected. In the browser preview the message says the TV is needed. Back returns to Samsung. Nothing is polled at startup, and the pages read again when CleanFrame returns to the screen.

- Sound uses `tizen.tvaudiocontrol` and is only shown as usable when `tizen.systeminfo.getCapability('http://tizen.org/feature/tv.audio')` is not false. Volume is a 0 to 100 slider: Left and Right change it in steps of five, without wrapping. Mute toggles with OK. The audio output format (PCM, Dolby and so on) is shown read-only when the TV reports it. The page follows changes made elsewhere through the volume change listener, which is removed when the page closes. The listener reports volume only, so a mute change made elsewhere shows after the next read.
- Network uses `webapis.network`: connection type, TV name, IP, MAC, DNS, gateway and, on Wi-Fi, network name and signal level out of 5. A getter that throws (for example `InvalidStateError` with no connection, or Wi-Fi getters on Ethernet) leaves its line out. With no connection only the connection state appears.
- TV information uses `webapis.productinfo` and `webapis.avinfo`: model, model code, firmware, panel (4K UHD, 8K or OLED, when the TV says so) and HDR support. The DUID, a private device identifier, is never read or shown.

Read-only lines are not focusable; remote focus stays on the Back control or the interactive rows. Nothing is written except volume and mute, and no new preference is saved: the TV is the source of truth, so a reload simply reads it again. Picture, sound-mode, output selection, power, network setting, language and reset controls are deliberately absent because no public API exists for them on a retail app.

## Preferences and wallpaper

The launcher stores appearance (including layout and App tile style), Home order, recently removed apps, the apps most recently launched (Recently watched, up to six), the last launched Home app, wallpaper, rotation and the optional Art Mode idle interval locally. List and Dock share these preferences. The existing `cleanframe.home.v1` key is retained, with a fallback read from `cleanframe.shore.v1`. Legacy List maps to Dark + List + Type; Glass Dock and Glass Grid map to Photo + Dock + Glass. App order, wallpaper, rotation, the last Home app and any missing new fields keep safe defaults.

The gallery contains 15 bundled wallpapers. Settings → Background → Wallpaper keeps the two-pane Settings frame. Up/Down browses a vertical thumbnail list without wrapping; the right-hand Home preview shows the candidate while the surrounding Settings backdrop stays on the applied photo. OK applies the focused photo and stays in Wallpaper. The tick marks the applied photo and preview status distinguishes unsaved browsing. Back restores the latest applied photo, cancels pending loading and returns to Background’s Wallpaper row. Photo and material assets change as one complete bundle; a failed load restores the applied preview and offers retry. Preview loading waits briefly for remote focus to settle. OK during loading queues application for that photo; another browse move or Back cancels it. Browsing never saves, and repeated OK on the applied photo does not write again.

Settings → Background → Rotation offers Fixed, Each time Home opens, Every 5 minutes, Every 15 minutes and Every hour. Each time Home opens advances once when the launcher loads; a return to the already-running launcher does not advance it. Timed rotation counts only visible Photo Home time in either List or Dock. Panels, flat backgrounds and time spent in other apps pause the cycle. Changing the photo or rotation mode starts a new interval.

Launcher wallpaper is separate from native Art Mode. Runtime photos, materials and available fonts are local assets; they do not require the Mac or a network download.

## Sources

- [Samsung Application API](https://developer.samsung.com/smarttv/develop/api-references/tizen-web-device-api-references/application-api.html): installed-app discovery and application control.
- [Samsung TV Window API](https://developer.samsung.com/smarttv/develop/api-references/tizen-web-device-api-references/tvwindow-api.html): switching the main window to a connected HDMI input.
- [Samsung application termination guide](https://developer.samsung.com/smarttv/develop/guides/fundamentals/terminating-applications.html): exiting is not treated as a deterministic Samsung Home route.

All apps lists HDMI 1 and HDMI 4 after the installed apps, marked with the HDMI icon. Choosing one asks the TV Window API for the current `VIDEOSOURCE` list, matches the entry whose type is `HDMI` and whose number is the port in the tile id, shows the `MAIN` window full screen at the front, and calls `tizen.tvwindow.setSource` with that entry and the `MAIN` type. The privilege `http://tizen.org/privilege/tv.window` and the `http://tizen.org/feature/tv.pip` feature are declared. After a successful switch the window is hidden and the input is handed to the TV's own viewer app (`org.tizen.tv-viewer`) through the same `source` control data, so the viewer takes the foreground and Home can re-launch CleanFrame fresh. If the viewer cannot be launched the app exits instead, which reaches Home the same way. Any key or a return of focus also hides the window, covering the case where neither happened. If the TV Window API is missing, the port is not listed, or show or setSource fails, the app falls back to the `SMSourceAPP` control with the source name, then to launching `SMSourceAPP`, which opens the source menu instead of switching directly.

The native Home operation and startup configuration from 19 October remain separate from this app update. Home from Netflix was confirmed for that configuration; power-on after Netflix remains provisional. Streaming apps retain their own Back navigation. Netflix did not exit on repeated Back in the observed test, so there was no app-exit destination to verify. No global Back interception or key-filter hook was installed. See [TV status](tv-status.md) for device evidence; this behaviour specification is not an installation or visual-verification record for 0.6.0.

## Clock and rendering

Both layouts show the TV's local time in 24-hour format, without seconds. It updates at the minute boundary and on return to the launcher. No date or clock panel is shown.

Photographic materials and blurred panel backgrounds are generated before packaging and stay aligned with the full-screen image. Photo colour and contrast metadata are also prepared offline. Navigation does not sample image pixels, run an optics engine or apply live backdrop blur. Flat backgrounds use matching light or dark panel colours. Focus feedback uses transforms and opacity; reduced motion removes animated scaling and movement while retaining opacity feedback.

Hidden prelaunch can install a fully loaded wallpaper bundle without waiting for an animation frame. A valid loaded image remains usable if detached-image decoding rejects. A failed startup bundle retries when the launcher becomes visible; an active wallpaper preview keeps its candidate. Font recovery clears fallback measurements and cached markup. At cold start Home stays hidden until the first look is ready or four seconds pass, so the TV paints the finished screen once; while hidden, remote keys still update state. These paths have browser regression coverage; physical cold-boot behaviour still needs owner observation.

## Saved preference format

Saved preferences move to `version: 3`. New fields are `look.tiles` (`glass` or `color`, default `glass`) and `watched` (an ordered list of app ids, newest first, at most six). Saved data without them loads with `glass` and an empty Recently watched row. A saved Home written by the previous app version (`version: 2`) is switched to the Grid layout once, on first start; its apps, order, wallpaper and other choices are unchanged, and a later layout choice is kept. Older saves with no version number keep their stored layout.
