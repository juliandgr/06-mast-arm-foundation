# Mast Arm & Foundation — Blue Hour Diorama

Interactive 3D structural and geotechnical visualization illustrating conceptual wind-load overturning demand, harmonic tip sway, baseplate anchor-bolt uplift, and reinforced concrete drilled-shaft (caisson) embedment at a signalized urban intersection.

> **Disclaimer:** Conceptual educational visualization only. Not intended for mast-arm structural design, drilled-shaft sizing, AASHTO load-rating approval, or PE sign-off. Always follow project plans, geotechnical reports, and a licensed Professional Engineer (PE).

## Features

- **Urban Dusk / Blue Hour Biome:** Cool twilight lighting with warm corner storefront windows, glowing crosswalks and stop bars, yellow ADA detectable warning pad, signal controller cabinet, lane-correct oncoming traffic (headlights, cones, contact shadows), and live cycling LED traffic signal heads.
- **Translucent Drilled-Shaft Cutaway:** Shows the reinforced concrete caisson and internal 8-bar steel rebar cage descending into layered soil strata (`Shaft View` toggle).
- **Wind-Load & Overturning Telemetry:** Simplified velocity pressure (`q_z`), overturning moment (`M_u`), Broms-inspired conceptual shaft resistance (`M_r`), Demand/Capacity ratio (`D/C`), harmonic tip sway, and damped base tilt.
- **Free-Orbit Camera Views:** One-shot smooth transitions between **Overview**, **Shaft**, and **Tip Sway** views that yield immediately when dragging/zooming.
- **US Customary / SI Metric Units:** Live toggle (`ft/mph/sf/psf/k-ft/in` ↔ `m/km/h/m²/kPa/kN·m/mm`).
- **Performance & Mobile-First UX:** Cached shadow map (`shadowMap.autoUpdate = false`), capped Retina DPR (`1.5`), zero live-HUD backdrop blurs, loading screen, click-to-minimize FPS pill, single-row mobile telemetry bar, and compact bottom-sheet drawer.
- **Showcase Video Export:** Built-in `MediaRecorder` compositor (`R` shortcut or discreet footer `Rec` trigger) supporting **1:1** / **16:9** at **1080p / 2K / 4K**.

## Local Development

```bash
npm install
npm run dev
```

Build for static deployment (`base: './'`):

```bash
npm run build
npm run preview
```

## Tech Stack

- Vanilla JavaScript (ES Modules)
- [Three.js](https://threejs.org/) (`WebGLRenderer`, `OrthographicCamera`, `OrbitControls`, `PCFSoftShadowMap`, `ACESFilmicToneMapping`)
- [Vite](https://vite.dev/) (`base: './'`)
