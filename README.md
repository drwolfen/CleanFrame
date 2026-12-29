# CleanFrame

> **Fork.** This is a fork of [nthnclrk/cleanframe](https://github.com/nthnclrk/cleanframe) by Nathan Clark, MIT. The original interface, tooling and documentation are his work. See [FORK.md](FORK.md) for credits, the target TV (Samsung The Frame 65" 2022, QE65LS03BAUXXH, Tizen 6.5 — not Android) and what this fork changes. See [CHANGELOG.md](CHANGELOG.md) and [RELEASE_NOTES.md](RELEASE_NOTES.md) for the 0.7.1 history.

A quieter home screen for Samsung The Frame. Your apps, a photograph and the time, with an interface made for the TV remote.

![CleanFrame browser preview using the bundled Manrope font](docs/images/cleanframe-dock.jpg)

I built CleanFrame for one TV: my own Samsung The Frame, running Tizen. I'm sharing the code and setup notes as a starting point for other people to build on.

**Use it at your own risk.** The upstream web launcher targets Tizen 5.0 and later for installation, with [owner reports](docs/compatibility.md) across several models; this fork's `app/config.xml` sets `required_version="6.5"` for the 2022 Frame target. That minimum is not a promise that every device flow is verified. The TV setup scripts and native Home helpers still reflect specific computers and firmware, so adapt them and test on your own hardware.

I highly recommend forking it and building on top of it, ideally with a coding agent that can help you understand and adapt the setup. Start with the browser preview, make the interface your own, then work through TV installation when you're ready. Native Home/startup changes need particular care; the setup guide covers the risks and recovery steps.

## Hardware & Software Requirements

### Target Hardware

| Component | Requirement |
| --- | --- |
| TV platform | Samsung The Frame TV running **Tizen 5.0+** (upstream floor). This fork's manifest declares `required_version="6.5"` and targets **Samsung QE65LS03BAUXXH** (65" 2022, device code `22_PONTUSM_FTV`, **Tizen 6.5 — NOT Android**). |
| Reference hardware | Upstream reference: Samsung QA55LS03DAWXXY / LS03D, firmware `2130.0`, Tizen 9.0, 32-bit ARM. Fork target: Samsung QE65LS03BAUXXH, Tizen 6.5 (firmware not exposed by local API). |
| TV network & ports | Same LAN as the development host, with Developer Mode enabled for TV work. Samsung REST/WebSocket and developer ports: `8001` (HTTP `/api/v2/` info), `8002` (WSS `samsung.remote.control`), and `26101` (SDB developer debugging). |

### Host & Development Software

Verified against `package.json`, `docs/development.md` and `docs/testing.md`:

| Tool | Requirement | Purpose |
| --- | --- | --- |
| Node.js | `>=22.13.0` (22 LTS) or `>=24` (`"engines": { "node": "^22.13.0 \|\| >=24" }`) | Tooling, ESLint, synthetic device tests, Playwright checks |
| npm | Bundled with Node.js (`npm ci`) | Dependency installation and scripts |
| Python | `3.10+` | Local preview server, source checks, packaging, public export and TV scripts |
| Playwright Chromium | Optional (`npx playwright install chromium`) | Offline headless browser regression checks (`check:browser`, `check:performance`) |
| Samsung Tizen Studio CLI | `tizen` and `sdb` (configured via `.local/signing.json`) | Required only for `.wgt` signing, deployment and TV inspection (not needed for browser preview or offline checks) |

## Usage & Verification Instructions

### 1. Clone and Run the Browser Preview

```sh
git clone https://github.com/drwolfen/CleanFrame.git
cd CleanFrame
npm ci
npm run dev:public
```

Open [localhost:4795/home/](http://localhost:4795/home/). Use the arrow keys, Enter and Escape, or click the controls. App launches and Samsung screens require a TV; the preview reports that limitation when you select them.

The public preview uses the included Manrope, Geist and Newsreader fonts.

### 2. Offline Verification & Unsigned Public Export

Run these checks locally before changing UI code or preparing an export. None of them contact a TV or require signing credentials:

```sh
# Source checks: ESLint (ES5 runtime), manifest/resource checks, synthetic device-adapter tests
npm run check

# Signing, configuration, identity overlay and private-file policy tests (fake SDK, isolated temp dirs)
npm run check:tools

# Public-source / Git history audit against private-file policy and credential patterns
npm run check:public

# Optional headless Chromium regression checks (requires Playwright Chromium)
npx playwright install chromium
CLEANFRAME_PUBLIC_FONTS=1 npm run check:browser

# Build unsigned public-font widget at dist/CleanFrame-public-unsigned.wgt
npm run export:public
```

`npm run check`, including its `check:device` command, runs only source checks and synthetic device-adapter tests. It never connects to a TV. The browser checks use isolated Chromium profiles and a loopback preview. They never contact a TV. The public export creates `dist/CleanFrame-public-unsigned.wgt`, with public fonts and notices. It needs your own identity and signing before installation. It does not certify asset redistribution rights or device compatibility.

See [testing](docs/testing.md) for performance checks (`CLEANFRAME_PUBLIC_FONTS=1 npm run check:performance`), Linux Playwright dependencies (`npx playwright install --with-deps chromium`), and physical TV check criteria.

### 3. Use a Coding Agent

Open this repo in a local coding agent and give it a bounded change:

```text
Read AGENTS.md, docs/development.md and docs/interaction-behaviour.md.
Help me adapt CleanFrame. Start with the public-font browser preview.
My first change is: <describe one change>.
Preserve remote navigation, saved preferences and the ES5 runtime.
Run the source checks and relevant browser checks. Show the result.
This task is browser-only: do not connect to a TV, sign or install a
package, or change Home/startup settings.
```

See [working with an agent](docs/for-agents.md) for the TV setup prompt and the distinction between UI work, app installation and native Home changes. An agent needs local computer access for TV work; a hosted chat cannot reach your TV merely by reading this repo.

### 4. Put It on a TV (Optional, Requires Tizen Studio CLI)

Use the staged [Samsung The Frame setup guide](docs/agent-tv-setup-guide.md) to understand the process used on the reference TV and adapt it to yours. It covers the remote's Developer Mode sequence, official Samsung tools, your own certificates and app identity, installation, visible checks and recovery.

For rolling CleanFrame out to more TVs, including other brands with the same look and feel, and for the Windows build/sign/install commands, see [deployment and expansion](docs/deployment-and-expansion.md). In short: the whole interface is platform-neutral and all platform-specific code is isolated in `app/device.js`, so more Samsung TVs are a straightforward per-TV repeat, while other brands (LG webOS, Android/Google TV, and others) each need their own device adapter and packaging, and some (Roku, Vizio) do not allow a third-party launcher at all.

The [latest release](https://github.com/drwolfen/CleanFrame/releases/latest) includes an unsigned, public-font widget for inspection and adaptation. For your installation, build from source using your own identity in `.local/signing.json` and sign with your own certificates. The download is not a ready-to-install signed package.

Signing supports an ignored `.local/signing.json` based on `signing.example.json`: select your SDK, existing certificate profile and your own SDK-generated app identity. See [local signing setup](docs/development.md#local-tv-tools-and-signing). The TV installation commands and native Home helper still contain reference-machine assumptions. Your agent must check the installed-app IDs and each device stage with you. Installing the app and assigning the remote Home button are separate steps.

Once `.local/signing.json` and `.local/device.json` are configured on a host with Tizen Studio CLI (`tizen`, `sdb`) and LAN access to ports `8001`/`8002`/`26101`:

```sh
npm run package     # Build and sign dist/CleanFrame.wgt using .local/signing.json
npm run tv:info     # Query TV device info (connects to TV)
npm run tv:install  # Upload and install via vd_appinstall (connects to TV)
npm run tv:launch   # Launch installed app (connects to TV)
```

Announce any installation or launch before running it, as it interrupts whoever is watching the TV.

## What You Can Change

- Choose a List, Dock or Grid layout, with icons, names or both, and Glass or App colour tiles.
- Use a photograph, light or dark background, with a simple clock (24-hour zero-padded in this fork; see [FORK.md](FORK.md)).
- Adjust typography, focus and glass materials through the same Settings interface.
- Choose and reorder Home apps; discover installed apps on the TV.
- Select from fifteen wallpapers and save your preferences locally.
- Open Settings → Samsung → Inputs to choose a discovered HDMI source.

The glass and blur are rendered ahead of time. The TV loads the finished images and uses transforms and opacity for focus feedback.

## Device Evidence & Limits

| Area | Evidence and limits |
| --- | --- |
| Upstream reference hardware | Samsung QA55LS03DAWXXY / LS03D, firmware 2130.0, Tizen 9.0, 32-bit ARM |
| Fork target hardware | Samsung QE65LS03BAUXXH / 65" 2022 Frame (`22_PONTUSM_FTV`), Tizen 6.5 (not Android); firmware not exposed by local API |
| App installation | Upstream signed installation and launch commands succeeded through 0.6.1. Latest rendering and remote feel still need physical observation. |
| App launch and Home | Upstream: Netflix/YouTube launch and physical Home from Netflix were confirmed on the reference setup. Fork: see [FORK.md](FORK.md) and [tv-status.md](docs/tv-status.md) for Tizen 6.5 observations and pending checks. |
| Still open | Normal power-on after streaming/Art Mode, corrected Smart Hub escape and native Art Mode destinations need definite physical checks. |
| Other TVs | Upstream web installation target: Tizen 5.0+ (fork manifest requires 6.5). See the attributed [device reports](docs/compatibility.md) for tested flows and omissions. Android TV, Google TV, LG webOS and Roku need separate implementations. |

The optional [2020 LS03T profile](scripts/native-home/frame-2020/README.md) and [2022 LS03B profile](scripts/native-home/frame-2022/README.md) supply experimental owner-configured native source. They leave the reference helper unchanged and are not unattended installers.

The detailed [device record](docs/tv-status.md) separates observed results from SDK responses. Native Home/startup uses undocumented, guarded helpers; it is optional and can fail after firmware changes. Keep a recovery baseline before attempting that work. The app can be opened manually without it.

## Repository Map

| Location | Purpose |
| --- | --- |
| `app/` | Current packaged UI and runtime assets |
| `scripts/` | Preview, validation, asset generation and reference TV tools |
| [Development](docs/development.md) / [testing](docs/testing.md) | Runtime map, preferences, checks and device boundaries |
| [Deployment and expansion](docs/deployment-and-expansion.md) | Per-TV rollout (Windows commands), native Home, soundbars, and porting to other brands |
| [Assets](docs/assets.md) / [third-party notices](THIRD_PARTY_NOTICES.md) | Rendering recipes, font separation and asset provenance |
| [Asset sources](docs/asset-sources.md) | Photo credits and verification of the bundled third-party assets |
| [FORK.md](FORK.md) / [CHANGELOG.md](CHANGELOG.md) | Fork target device, changes from upstream and 0.7.1 release history |
| `.local/`, `dist/` | Ignored private setup, recovery data, generated files and packages |

## Contribute

Fork it, experiment and build something that suits your TV. If you find a useful fix or improve the setup instructions, contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) before a larger change. Reports should include model, firmware and the observed result, with private identifiers removed.

## Licence and Credits

CleanFrame is a fork of [nthnclrk/cleanframe](https://github.com/nthnclrk/cleanframe) by Nathan Clark. Original code and documentation use the [MIT licence](LICENSE). Fonts, photographs and logos retain their own terms; read [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). Paid Pangram binaries are excluded from Git and public exports. A local package may include them, so keep personal builds separate from public downloads.

The [release review](docs/public-release.md) records the publication checks. Third-party assets retain the terms listed in their notices. CleanFrame is an independent project with no Samsung or streaming-service affiliation.

[TV Detox](https://github.com/Ansub/tv-detox) is a useful example of making an agent-assisted TV project approachable. Its Android setup is a different implementation; the prompts and instructions here are written for CleanFrame and Tizen.
