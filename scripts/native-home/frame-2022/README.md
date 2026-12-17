# Experimental LS03B / 2022 Frame native Home profile

This is a separate owner profile for the reported 2022 Frame on firmware
**T-PTMDEUC-1720.7** and Tizen 6.5. Read
[the device report](../../../docs/tv-status.md) and
[the staged setup guide](../../../docs/agent-tv-setup-guide.md) first. The
maintained reference helper and its `T-PTMDUABC-0090-2130.0` guard stay
unchanged.

This directory contains source preparation and offline checks only. It does
not sign, install, or write TV settings. Source preparation does not authorise
device access. Apply and restore are undocumented native writes; only run
them as a separate owner-authorised device task after capturing your own
original values.

## Prepare owner-specific source offline

The TV ships .NET Core 3.1.3 only, so the helper targets `netcoreapp3.1` with
`RollForward=Major`. Use your own SDK-generated package/application identity
and keep it in ignored `.local/frame-2022.json`. The example identity is
synthetic.

```sh
mkdir -p .local
cp scripts/native-home/frame-2022/profile.example.json .local/frame-2022.json
# Edit profile.json for your model and launcher identity.
python3 scripts/native-home/frame-2022/prepare.py --config .local/frame-2022.json
```

Preparation validates the exact reviewed firmware, identity, model and
source anchors. It writes adapted `Control.cs`, `Control.csproj` and `run.py`
under `.local/frame-2022/` and refuses existing or symlinked output. Keep those
generated files and build output private.

Build with a newer SDK targeting the installed runtime:

```sh
dotnet build .local/frame-2022/Control.csproj -c Release -o .local/frame-2022/out
```

The helper reads/writes the native Home operation, `db/appfw/home_appid`, the
startup keys, and autostart through `libaul`, `libcapi-appfw-app-operation-tv`
and `libvconf`. It refuses a different firmware, UID, architecture, missing
baseline, changed configuration or ineligible launcher. The reviewed LS03B
reports show that the Home operation and `home_appid` are enough for the Home
button; `first_screen/type` and a separate router package are not changed by
this helper.

## Authorised device sequence

Do not run this until you have:
- the TV in Developer Mode and connected over SDB,
- your own signing identity and installed launcher,
- `.local/device.json` pointing at the TV,
- a private copy of the generated `.local/frame-2022/` source and its build output.

```sh
python3 .local/frame-2022/run.py inspect
python3 .local/frame-2022/run.py query
# Save the query JSON privately as the original-value baseline, then:
python3 .local/frame-2022/run.py apply
python3 .local/frame-2022/run.py restore
python3 .local/frame-2022/run.py query
```

Confirm Home from apps and Samsung Home, then restore, confirm Samsung Home
returns, and only then reapply if desired. The helper is firmware-locked; a
firmware update can make restore refuse to run. Disable automatic updates
while applied and re-capture/re-verify your own baseline after any update.
Original values must be non-empty; this profile does not supply a route for
an empty or absent Home value.

## Offline checks

```sh
python3 -B scripts/native-home/frame-2022/check.py
```

The offline check validates identity/profile fields, private output, overwrite
and symlink refusal, exact generated helper guards and runner model guard. It
does not compile, contact the TV, or prove native behaviour.
