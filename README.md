<div align="center">

# 🎶 Navratri.fun

**A Gujarati-first, community-development music-player experience**

[Live website](https://navratri.fun) · [Explore source](https://github.com/manas8b/navratri-fun/tree/main/navratri-fun) · [Contribute](navratri-fun/CONTRIBUTING.md) · [Asset review](navratri-fun/ASSET_REVIEW.md)

![React](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Playwright](https://img.shields.io/badge/Tests-Playwright-2EAD33?logo=playwright&logoColor=white)
![License](https://img.shields.io/badge/License-pending-lightgrey)

</div>

## About

Navratri.fun explores how modern web development can support a Gujarati Garba and Navratri listening experience. This repository contains a **community-development version** of the player, built with React, Vite, JavaScript, and CSS.

> **Important:** The public repository is not a complete copy of the live music catalogue. Audio and remote cover-art URLs were intentionally removed from the sample track data. Add only media you have permission to use.

## Highlights

- Gujarati-first responsive interface
- Custom playback controls, queue, favorites and keyboard shortcuts
- Visual effects and a shareable Navratri pass
- Optional live Playing Now counter via a configurable WebSocket
- Playwright browser tests

## Repository layout

```text
navratri-fun/
├── README.md                  # Repository overview (this file)
├── navratri-fun-public-draft.zip  # Historical draft archive; not required for setup
└── navratri-fun/              # Application source
    ├── src/
    ├── public/
    ├── tests/
    ├── index.html
    ├── package.json
    ├── CONTRIBUTING.md
    ├── CODE_OF_CONDUCT.md
    ├── SECURITY.md
    └── ASSET_REVIEW.md
```

## Run locally

**Requirements:** Node.js 20+ and npm.

```bash
git clone https://github.com/manas8b/navratri-fun.git
cd navratri-fun/navratri-fun
npm ci
npm run dev
```

Open the local URL shown by Vite. Some music and artwork in the live experience are deliberately absent from this public draft.

### Build and test

```bash
npm run build
npx playwright install chromium
npm test
```

The build output is generated in `dist/`. Do not commit generated build output or credentials.

### Optional Playing Now counter

The app documents a `VITE_PLAYING_NOW_WS_URL` setting for an optional compatible WebSocket service. If you configure it locally, keep private settings out of Git. A sample `.env.example` file is **not currently included**, so create a local `.env.local` manually only when needed.

## Contributing

Contributions, issue reports, and accessibility improvements are welcome. Please review [CONTRIBUTING.md](navratri-fun/CONTRIBUTING.md) and the [code of conduct](navratri-fun/CODE_OF_CONDUCT.md).

## Licensing and third-party assets

**No open-source software license has been granted yet.** Public visibility is not the same as permission to copy, modify, or redistribute the project. The maintainer must choose a license for code they are entitled to license before describing the repository as fully open-source.

Music, cover artwork, fonts, photographs, branding, and other third-party material may require independent permissions. See [ASSET_REVIEW.md](navratri-fun/ASSET_REVIEW.md) for unresolved checks. Please do not redistribute unverified assets.

## Maintainer

Developed and maintained by [@manas8b](https://github.com/manas8b) · [Navratri.fun](https://navratri.fun)
