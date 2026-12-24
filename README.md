# ZAZA

> **ENTER THE SIGNAL. EXPLORE THE UNKNOWN.**

An interactive retro-futuristic cyberpunk digital universe built from scratch with pure **HTML5**, **CSS3**, **Vanilla JavaScript**, **HTML Canvas API**, **Web Audio API**, and **LocalStorage**. Designed as a playable 198X alternate-universe arcade deck without any external frameworks or backend dependencies.

---

## Project Overview

**ZAZA** transforms a developer portfolio showcase into a living cyberpunk world. Visitors arrive at an animated 3D wireframe terrain landscape, navigate dimensional sectors with interactive puzzles and collectibles, compete across three playable arcade units, issue directives through a command-line Cyber Terminal, unlock persistent achievements, and customize their operator profile.

### Strict Colour System

| Token | Hex | Role |
| :--- | :--- | :--- |
| **Snow** | `#FFF3F2` | Primary text, crisp highlights & active signal cores |
| **Pastel Petal** | `#FFCAE4` | Headings, secondary labels & UI accents |
| **Electric Rose** | `#F10291` | Main neon accent, wireframe grid & active borders |
| **Dark Raspberry** | `#89235B` | Structural panels, borders & extruded shadows |
| **Rich Mahogany** | `#250209` | Primary void canvas & dark surfaces |

---

## Main Features

- **3D Wireframe Landscape & Atmospheric Canvas**: Real-time `requestAnimationFrame` synthwave wireframe mountain terrain, twinkling starfield with 4-point sparkles, shooting stars, upward-drifting neon particles, mouse parallax coordinate telemetry, CRT scanlines, and full `prefers-reduced-motion` support.
- **Explore Void — 4 Interactive Sectors**:
  - **01 — The Neon District**: Live oscilloscope harmonic tuner (`88 / 44 / 66`) & stray packet interceptor (`Neon Fragment`, `Lost Signal`).
  - **02 — The Lost Arcade**: 4-relay CRT power diagnostic matrix (`1-0-1-1`) to boot Cabinet #04 (`Digital Key`).
  - **03 — The Signal Garden**: Interactive particle constellation canvas connecting 5 drifting spore nodes (`Void Crystal`).
  - **04 — The Void Core**: Collectible-gated hidden chamber requiring both `Digital Key` and `Void Crystal`, featuring a 3-ring phase stabilizer to decrypt `ARCHIVE_00.LOG` (`Secret File`).
- **Arcade Mode — 3 Playable Mini-Games**:
  - **Unit 01 // Signal Smasher**: Fast-paced target destruction against a 30-second countdown (`1,500 PTS` target).
  - **Unit 02 // Void Runner**: Endless cyberpunk runner with procedural pixel-art runner, progressive speed, collision detection, keyboard (`Space`/`W`/`Up`) & mobile touch controls (`300m` milestone).
  - **Unit 03 // Memory Glitch**: Escalating illuminated symbol sequences with keyboard (`1`–`4`) and pointer/touch playback (`Level 5` milestone).
- **Interactive Cyber Terminal (`/`)**: Supports `help`, `about`, `status`, `play`, `explore`, `achievements`, `inventory`, `profile`, `date`, `clear`, `home`, `secret`, `glitch`, `sound`, and `exit`, with `ArrowUp`/`ArrowDown` history and `Tab` autocomplete.
- **Achievements, Inventory & Operator Profile**: 7 progressive achievements with animated progress bars, 5 collectible artifacts, editable operator callsign, dynamic rank calculation, toast notifications, `LocalStorage` persistence, and safe wipe confirmation.
- **Web Audio Synth & Glitch Mode**: Optional retro electronic SFX synthesized via Web Audio API (**OFF by default**) alongside pre-synthesized `.wav` audio assets, plus toggleable CRT Glitch Mode.

---

## Technologies Used

- **HTML5** (Semantic structure, ARIA attributes, accessible landmarks & dialogs)
- **CSS3** (Custom properties, CSS Grid/Flexbox, chamfered geometry, CRT scanlines, keyframe animations, responsive breakpoints)
- **Vanilla JavaScript (ES6+)** (Modular IIFE architecture, game loops, state store, terminal parser)
- **HTML5 Canvas API** (3D perspective wireframe terrain, particle systems, mini-games & sector labs)
- **Web Audio API** (Zero-latency retro chiptune sound synthesis)
- **LocalStorage** (Client-side save persistence for scores, inventory, settings, and achievements)

---

## Project Structure

```text
ZAZA/
├── index.html
├── style.css
├── script.js
├── assets/
│   ├── images/
│   │   ├── sector-arcade.svg
│   │   ├── sector-core.svg
│   │   ├── sector-district.svg
│   │   └── sector-garden.svg
│   ├── icons/
│   │   ├── favicon.svg
│   │   ├── item-crystal.svg
│   │   ├── item-file.svg
│   │   ├── item-fragment.svg
│   │   ├── item-key.svg
│   │   └── item-signal.svg
│   └── audio/
│       ├── achievement.wav
│       ├── click.wav
│       ├── gameover.wav
│       ├── hit.wav
│       ├── hover.wav
│       ├── terminal.wav
│       └── win.wav
├── README.md
└── .gitignore
```

---

## How to Run Locally

Because **ZAZA** uses pure static files with relative paths (`./`), no build tools or package installation are required:

### Option A — VS Code Live Server (Recommended)
1. Open the project folder in **Visual Studio Code**.
2. Install or open the **Live Server** extension.
3. Right-click `index.html` and select **Open with Live Server**.

### Option B — Any Local Static Server
```bash
# Using Node.js
npx --yes serve .
```
Or open `index.html` directly in a modern browser.

---

## Git & GitHub Pages Deployment Guide

Follow these steps to publish **ZAZA** on GitHub Pages:

1. **Initialize Git** inside the project root:
   ```bash
   git init -b main
   ```
2. **Create a new public repository** on GitHub (e.g., `zaza`), without adding a duplicate README or license if pushing existing files.
3. **Stage and commit all files**:
   ```bash
   git add .
   git commit -m "feat: initial ZAZA cyberpunk interactive experience"
   ```
4. **Link your remote and push to GitHub**:
   ```bash
   git remote add origin https://github.com/<your-username>/zaza.git
   git push -u origin main
   ```
5. **Enable GitHub Pages**:
   - Open your repository on GitHub and navigate to **Settings → Pages**.
   - Under **Build and deployment**, set **Source** to **Deploy from a branch**.
   - Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
6. **Verify the deployed website**:
   - Wait 1–2 minutes for the Pages workflow to finish.
   - Visit `https://<your-username>.github.io/zaza/` and verify that the 3D wireframe canvas, assets, navigation, arcade games, terminal (`/`), and LocalStorage persistence run cleanly with zero console errors.

---

## Screenshots

> Add captures of your live deployment here before submitting your portfolio:
> - Landing Hero & 3D Wireframe Terrain (`#home`)
> - Explore Void Dimensional Sectors (`#explore`)
> - Arcade Mode — Signal Smasher / Void Runner / Memory Glitch (`#arcade`)
> - Cyber Terminal & Operator Profile (`#profile`)

---

## Future Improvements

- Global opt-in leaderboard export/import via encoded save strings.
- Additional arcade units (e.g., synthwave rhythm grid or vector brick breaker).
- Procedural ambient synthwave drone track toggle layered cleanly under SFX.

---

## Author

Designed & engineered as a **3rd-Year Computer Science Engineering Portfolio Project**.
Built with pure web platform standards — zero frameworks, zero trackers, 100% signal.
