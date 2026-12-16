# Asset and rights review (before public release)

This checklist is intentionally conservative. A public GitHub repository makes its contents available to everyone; hosting a file on the live website does not automatically grant permission to redistribute it in source control.

- [ ] Confirm the background artwork in `public/bg-desktop.webp` and `public/bg-mobile.webp` is original or licensed for redistribution.
- [ ] Confirm the brand marks in `public/brand-icon.*` and `public/adobe-express-qr-code.svg` may be redistributed.
- [ ] Verify the Anek Gujarati font files in `public/fonts/` and include the required font license/attribution.
- [ ] Verify the particle SVGs in `public/particles/` are original or licensed.
- [ ] Add only a creator image the maintainer explicitly wants to publish; the private/original avatar was replaced with a generic placeholder in this draft.
- [ ] Add audio and cover-art URLs only when the maintainer has distribution rights or explicit permission. The sample track metadata currently has blank `audioUrl` and `coverUrl` fields.
- [ ] Review any new third-party dependency and its license before adding it.

Do not add a repository-wide license until the maintainer has confirmed that all included material can be distributed under that license.
