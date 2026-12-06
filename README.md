# ENV EE Christmas Party 2026

A mobile-first, static HTML/CSS/JavaScript party page. There is no build step or server dependency; GitHub Pages can serve the repository root directly.

## Run / deploy

Open `index.html` directly for a local preview, or enable GitHub Pages for the repository root (the `main` branch). The app uses relative paths and works on a project Pages URL.

## Organizer settings

Edit `data/config.js` to update `MINI_GAME_URL`, `PARTICIPANTS`, and `PRIZES`. Each draw picks one configured participant and one configured prize at random. A prize image can be omitted; the prize name will still be shown.

## Artwork assets

Place the supplied artwork in these paths (file names and capitalization matter):

- `assets/background.png` — full-screen event artwork
- `assets/spoonbill-up.png` and `assets/spoonbill-down.png` — pointer wing states
- `assets/prizes/grand-prize.png` — example configured prize artwork

The page includes a visual fallback if the spoonbill PNG is not present. The background falls back to a colored sky gradient; add the event artwork to show the intended wetland and building scene. `light-ring.png` may be included as source artwork if desired; the animated wheel light ring is rendered independently in Canvas.

## Features

- Home page links to mini games or opens the lucky draw.
- Canvas wheel dynamically renders participants, with a separate continuously blinking Canvas light ring.
- 2.2-second draw animation, animated spoonbill pointer, winner/prize modal, and festive Canvas confetti.
- Responsive layout capped at 430px, safe-area padding, reduced-motion support, keyboard-accessible controls, and no external runtime dependencies.
