# Navratri.fun

An open-source Gujarati Navratri music-player and cultural web experience. The project is built with React and Vite, with a custom audio-player interface, queue, favorites, responsive layouts, visual effects, and a shareable Navratri pass experience.

**Website:** https://navratri.fun

> This repository is a community-development version. Streaming audio and remote cover-art URLs have intentionally been removed from the sample track data. Add only media that you own or are licensed to use. The original creator photograph has also been replaced with a neutral placeholder.

## Features

- Gujarati-first Navratri interface and responsive layout
- Custom player controls, progress seeking, volume and shuffle
- Queue and favorites
- Keyboard shortcuts
- Audio-reactive visual effects
- Shareable Navratri pass generator
- Optional live Playing Now counter via a configurable WebSocket endpoint
- Playwright browser tests

## Tech stack

- React 18
- Vite 6
- JavaScript and CSS
- Playwright for browser tests

## Getting started

Requirements: Node.js 20 or newer and npm.

```bash
git clone https://github.com/manas8b/navratri-fun.git
cd navratri-fun
npm ci
cp .env.example .env.local
npm run dev
```

Vite prints the local development URL in the terminal.

## Production build

```bash
npm run build
npm run preview
```

The production output is written to `dist/`. It is generated locally and should not be committed.

## Optional live presence

Set `VITE_PLAYING_NOW_WS_URL` in `.env.local` to a WebSocket endpoint implementing the project's `playing` / `playing-count` message protocol. Leave it empty to disable the live counter. Do not commit secrets or private environment files.

## Tests

Install the Chromium browser once, then run the Playwright suite:

```bash
npx playwright install chromium
npm test
```

## Media and asset policy

The repository does not grant rights to commercial songs, recordings, cover art, photographs, logos, fonts, or other third-party materials. Before adding an asset, confirm that you own it or have permission to redistribute it, and include its license/attribution where required. See [ASSET_REVIEW.md](ASSET_REVIEW.md).

## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) and follow the community standards in [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## License status

A license has not yet been added. Until the maintainer selects and adds a license after reviewing all included code and assets, all rights are reserved by their respective owners. Do not assume this repository is MIT-licensed or otherwise licensed for reuse.

## Maintainer

Created and maintained by [@manas8b](https://github.com/manas8b).
