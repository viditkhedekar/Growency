# Illuminate — Lantern

A standalone design concept published at https://www.trygrowency.com/lantern.

```shell
npm ci
npx vite lantern --host 127.0.0.1 --port 4317
```

Run these commands from the repository root and open http://127.0.0.1:4317/. The Growency production build includes the Lantern page and its namespaced assets.

- Six curved rows cycle through 320 fictional portraits. The lantern beam follows the pointer. A featured portrait rises above the wall and displays three example achievements.
- Hover, focus or tap an achievement bubble to expand it. When a featured portrait has keyboard focus, press Down Arrow to move into its bubbles. Press Escape to dismiss them.
- A one-time entrance forms the star lettering from left to right, then rolls the portrait columns into view. The title stays still after the reveal. With reduced motion, the hero shows its finished state immediately.
- Hover over or focus the wordmark for a glint, drag across the open sky to draw a fading constellation, or activate the small rooftop perch to release a flock of birds.
- The hero adjusts the portrait wall and lantern placement on ultrawide screens, and the customer-logo marquee repeats for wider viewports.
- The wordmark, YC badge, logo strip, and sections from the product links through the footer come from the [Lantern homepage](https://lantern.md/). Its published figures were carried over as written. Product assets and fonts are bundled locally.
- The continuation lives in `src/continuation.html`. The Vite configuration inserts it in both development and production HTML. `src/platform.js` handles the agent tabs and responsive illustrations. The continuation uses native FAQ accordions.
- Edit the hero examples in `src/profiles.js`, the lantern and portraits in `src/main.js`, and the star field in `src/stars.js`. Both entrance effects share the clock in `src/entrance.js`.

## Photography

The lantern is [Hurricane lamp in dark](https://commons.wikimedia.org/wiki/File:Hurricane_lamp_in_dark.jpg) by Anton Croos, licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The photo’s background was removed using ImageGen, and the resized cutout is delivered as a PNG with an alpha channel. The photo and the cutout retain that license. The rooftop plates and sample portraits were generated separately.
