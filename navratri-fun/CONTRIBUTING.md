# Development and contribution guide

Thanks for your interest in Navratri.fun!

## Local setup

1. Install Node.js 20 or newer and npm.
2. Fork and clone the repository.
3. **Enter the nested application directory:** `cd navratri-fun/navratri-fun` after cloning the repository with its default folder name.
4. Run `npm ci` and `npm run dev`.
5. Configure optional local settings in a private `.env.local` file only if needed. No `.env.example` is currently included.

## Before creating a pull request

- Keep changes small and focused; describe the user problem being solved.
- Preserve accessibility, responsive behavior, and reduced-motion support.
- Never commit `node_modules/`, `dist/`, generated reports, credentials, or private environment files.
- Do not add commercial songs, cover art, fonts, photos, or other media without verified redistribution rights.
- Run `npm run build` and `npm test` when relevant.
- Add screenshots or a short description for user-interface changes.

## Permissions

This repository is publicly viewable but does **not yet provide an open-source license**. Until the maintainer approves and adds a license for the code, please seek explicit permission before reusing or distributing it. Contributions should not introduce code or assets the contributor lacks permission to submit.

## Pull requests

Explain your changes, link relevant issues, and wait for maintainer review.
