# AutoSanitize — Automatic Hand Sanitizer Website

A single-page marketing site for the Automatic Hand Sanitizer product, built with **GSAP 3** and **Three.js** for 3D and animations.

## Features

- **3D hand sanitizer model** (Three.js) — built from primitives: body, pump, nozzle, base, liquid, sensor strip
- **GSAP** — hero entrance animations and scroll-triggered section reveals
- **Mouse parallax** on the 3D model in the hero
- Dark theme with teal accent, clean typography (Syne + Outfit)

## How to run

1. Open `index.html` in a modern browser (Chrome, Firefox, Safari, Edge), or  
2. Serve the folder with any static server, e.g.:
   - `npx serve .`
   - `python3 -m http.server 8000` then visit `http://localhost:8000`

No build step or npm install required; GSAP and Three.js load from CDN.

## Sections

- **Hero** — headline, CTA, 3D sanitizer
- **Features** — instant dispense, 99.9% effective, battery/USB
- **How It Works** — 3 steps
- **Specs** — capacity, response time, doses, IPX4
- **CTA** — contact sales / call
- **Footer**

## Tech

- HTML5, CSS3 (custom properties, grid, flexbox)
- Vanilla JS
- [Three.js r128](https://threejs.org/) (CDN)
- [GSAP 3.12 + ScrollTrigger](https://greensock.com/gsap/) (CDN)
# Handsanitizer
