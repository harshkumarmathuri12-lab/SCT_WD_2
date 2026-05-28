# ChronoFlow Stopwatch

ChronoFlow Stopwatch is a modern, GitHub Pages-ready stopwatch web application built with only HTML, CSS, and vanilla JavaScript. It uses optimized `requestAnimationFrame` timing, a smooth circular progress ring, lap tracking, local best-lap storage, theme switching, and keyboard controls.

## Features

- Premium mobile-inspired stopwatch UI
- Large animated SVG circular progress indicator
- Centered timer with hours, minutes, seconds, and milliseconds
- Start, pause, resume, reset, and lap controls
- Prevents multiple timer loops with guarded `requestAnimationFrame` logic
- Lap history with split times
- Best lap saved with Local Storage
- Sound effect toggle using the Web Audio API
- Theme switching: Dark, Blue, and Beige
- Dedicated dark mode toggle
- Smooth fade, scale, hover, and button feedback animations
- Mobile-first responsive layout for phones, tablets, and desktops
- Keyboard accessibility:
  - `Space`: start, pause, or resume
  - `L`: save a lap
  - `R`: reset
  - `T`: toggle dark mode

## Project Files

- `index.html` - semantic application structure
- `style.css` - responsive glassmorphism UI, themes, and animations
- `script.js` - stopwatch timing, controls, laps, local storage, sound, and themes
- `README.md` - project documentation

## Run Locally

Open `index.html` directly in a modern browser. No build tools, frameworks, package managers, or external assets are required.

## GitHub Pages

This project is compatible with GitHub Pages because all assets are static and use relative file paths.

To publish:

1. Push the repository to GitHub.
2. Open the repository settings.
3. Go to **Pages**.
4. Select the `main` branch and root folder.
5. Save and wait for the deployment URL.

## Technical Notes

- Timing uses `performance.now()` for precision.
- Rendering uses `requestAnimationFrame()` for smooth updates.
- The circular progress ring resets every 60 seconds to match the seconds cycle.
- Local Storage keys are namespaced with `chronoflow`.

## Repository

Repository name: `SCT_WD_2`
