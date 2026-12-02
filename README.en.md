[Türkçe](README.md) | [English](README.en.md)

# AISTA Welcome Page

**A fully offline start page that turns your browser's new tab into a personal dashboard. Shortcuts, tasks, notes, clock and search on one glass-style screen.**

![License: MIT](https://img.shields.io/badge/license-MIT-ff007a)
![Version](https://img.shields.io/badge/version-3.0.0-00e5ff)
![No install](https://img.shields.io/badge/install-none-00ff7f)
![Vanilla JS](https://img.shields.io/badge/JavaScript-Vanilla-141413)

**[Live Demo: sta-logic.github.io/AISTA-Welcome-Page](https://sta-logic.github.io/AISTA-Welcome-Page/welcomepage.html)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./screenshots/awp-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="./screenshots/awp-light.png">
  <img alt="AISTA Welcome Page interface" src="./screenshots/awp-dark.png">
</picture>

> **Double-click to run.** No install, no build, no server, no Node.js or Python. Download the folder, double-click `welcomepage.html`, that's it.

AISTA Welcome Page is a new tab dashboard written in plain HTML, CSS and vanilla JavaScript that runs entirely on the client. It was deliberately built without a framework, a CDN or a runtime build step. Fonts and icons ship with the project; all of your data stays in your browser's local storage (`localStorage`) and is never sent to a server.

## Features

- **Shortcut collections:** top bar, footer bar, AI tiles, engine buttons, middle widgets and a hub tile.
- **Edit mode:** use the pencil icon to add, edit and delete shortcuts, and drag and drop them to reorder within their group.
- **Icon picker:** search 191 curated icons and the whole Font Awesome Free 6.4.0 set in English or Turkish, paste an `<i class="...">` snippet as is, or upload your own PNG, JPG, WebP or SVG image.
- **English and Turkish interface:** detected from the browser, switchable in Settings with one click.
- **Background engine:** dynamic ambient, solid colour or gradient, wallpaper image. A default wallpaper is included.
- **Clock and date, TASKBOARDZ and MOODBOARDZ:** a large neon clock, a persistent task list and quick notes.
- **Smart search bar:** type an address such as `youtube.com` to open the site; everything else is searched on Google.
- **Navigation menu editor:** edit the top menu with the visual editor or as raw JSON.
- **Link behaviour:** a global "Open in new tab" setting with a per-shortcut override.
- **Backup:** exports only this app's data and also accepts backups from older versions.
- **Light and dark mode.**

See the [Feature Reference](./docs/features.md) (Turkish) for every detail.

## Quick Start

Open the [live demo](https://sta-logic.github.io/AISTA-Welcome-Page/welcomepage.html) to try it right away. On your own computer there are three ways to use it:

1. **Double-click:** download the repository as a zip (**Code > Download ZIP**) and extract it. With Git, `git clone https://github.com/sta-logic/AISTA-Welcome-Page.git` works too. Then double-click `welcomepage.html`.
2. **Start page:** in your browser settings, set the full path of `welcomepage.html` as the startup page or home page.
3. **New tab extension (Chrome, Edge, Brave):** on `chrome://extensions` (`edge://extensions` for Edge) turn on **Developer mode**, click **Load unpacked** and select the project folder. Every new tab now opens the dashboard.

Step by step instructions are in the [Usage Guide](./docs/usage.md) (Turkish).

> **Fully offline:** Tailwind CSS ships prebuilt, Font Awesome and the fonts ship as local files. Opening the page sends no request to a CDN or the internet.

## Technology

The core is plain HTML5 and ES6+ JavaScript split into plain script files; there is no framework. Modules talk to each other through the `window.AWP` object, and ES modules and `fetch` are avoided so the page also works under `file://`.

- [Tailwind CSS](https://tailwindcss.com): as a single prebuilt CSS file
- [Font Awesome Free 6.4.0](https://fontawesome.com): local CSS and webfont files
- [Inter](https://github.com/rsms/inter) and [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) fonts (SIL OFL 1.1)

License details are in [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).

## Project Structure

```
AISTA-Welcome-Page/
├── welcomepage.html             # App entry point and UI skeleton
├── manifest.json                # Chrome/Edge/Brave new tab extension definition (MV3)
├── favicon.png                  # App icon
├── assets/
│   ├── css/                     # Prebuilt Tailwind, Font Awesome and font CSS
│   ├── fonts/                   # Inter and JetBrains Mono woff2 files
│   ├── webfonts/                # Font Awesome woff2 files
│   └── images/                  # Logo and default wallpaper
├── js/
│   ├── core.js                  # Safety helpers (escaping, URL and colour checks)
│   ├── storage.js               # localStorage, migration from old versions, backup read/write
│   ├── i18n.js                  # Language detection and translation engine
│   ├── locales/                 # tr.js and en.js dictionaries
│   ├── data/icons.js            # Generated icon index
│   ├── icon-utils.js            # Icon search, code extraction, image resizing
│   ├── icon-picker.js           # Three-tab icon picker
│   ├── render.js                # Shortcut, task and note rendering
│   ├── settings.js              # Settings panel, background, logo, language
│   ├── main.js                  # Event wiring and start-up
│   └── ...                      # dialogs, edit-modal, dragdrop, menu-editor, backup, clock etc.
├── docs/
│   ├── overview.md              # Architecture, modules and localStorage schema
│   ├── features.md              # Feature reference
│   └── usage.md                 # Step by step usage guide
├── screenshots/                 # Interface screenshots
├── src/input.css                # Tailwind source styles
├── scripts/                     # Icon index, font and icon update scripts
├── tests/                       # Unit tests for the Node test runner
├── CHANGELOG.md                 # Version history
├── LICENSE                      # MIT License
└── THIRD-PARTY-NOTICES.md       # Third-party licenses and brand assets
```

`src/`, `scripts/`, `tests/` and `package.json` are for development only; you do not need them to use the app.

## Documentation

The detailed documents are in Turkish.

1. [Architecture and Overview](./docs/overview.md): modules, load order, `localStorage` keys, migration from old versions and the backup file format.
2. [Feature Reference](./docs/features.md): collections, edit mode, icon picker, settings and backup details.
3. [Usage Guide](./docs/usage.md): install options, adding shortcuts and icons, backup and development.

## Privacy

Your data never leaves your device. With the default settings the page makes no network request when it opens; there are only two things you trigger yourself: going to Google when you search and the links you click. The only exception is a remote address you choose: if you point the wallpaper or the logo at an https image URL, the browser fetches that image when the page loads. Before clearing your browser data, take a backup with **Export** in Settings.

## License

The code is distributed under the [MIT License](./LICENSE). Copyright (c) 2026 Stalogic. The brand assets (logo and favicon) and the default wallpaper (`assets/images/background.jpg`) are outside the MIT license; see [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md).

## Contact

- Web: [stalogic.net](https://stalogic.net)
- Email: [contact@stalogic.net](mailto:contact@stalogic.net)
