# The Lost Ale Trail

A fond, fictional, pass-and-play keepsake of one long night in Cordial Falls, a made-up river city on the Ohio inspired by Louisville, Kentucky
(pop. 612,004 & two mules). Ten invented bars, ten cartoon mascots, ten bartenders, ten beers that don't exist, and a
stamped passport at the end.

**Play:** https://mchoi95.github.io/lost-ale-trail/

- 2–8 players on one phone, portrait. About 15–25 minutes for the default 7-stop trail.
- Players take turns picking the next bar. Every bar has its own event: tap mini-games,
  navigator choices, group votes, and a pop quiz about the night's stories.
- Ends with last call, a sunrise walk to the Old Hoop Bridge, superlatives, a written recap,
  memory boxes, and a shareable postcard PNG. Finished trails are saved on the device.

Plain HTML/CSS/JS. No build step, no backend, no accounts, no tracking. All art is drawn in
code (SVG + Canvas). Progress lives in `localStorage`.

Run locally: `python3 -m http.server` in this folder, then open http://localhost:8000.

Fonts (self-hosted in `assets/fonts`): Rye, Alfa Slab One and IM Fell English (SIL Open Font
License), Special Elite (Apache License 2.0), all via Google Fonts.

Every bar, person and beer here is made up. See `BUILD_LOG.md` for how it was built and which
numbers are placeholders.
