# ThreeJSParticleSwarm

**Live demo:** https://particleswarm.three.sudarshantechlabs.com

![License: MIT](https://img.shields.io/badge/license-MIT-green) ![three.js r170](https://img.shields.io/badge/three.js-r170-black) ![WebGL](https://img.shields.io/badge/platform-WebGL-blue)

> About a million glowing particles that drift like smoke, gather into any word you type, and scatter when you sweep the pointer through them, rendered live with three.js.

ThreeJSParticleSwarm is a single-page WebGL piece. Over a million points of light flow through curl noise like smoke. Type a word and every particle flies to its own spot inside the letters; brush through the word with the mouse or a finger and it breaks apart, then pulls itself back together. It is for anyone who wants to see what a GPU can move in one frame.

## Screenshots

![ThreeJSParticleSwarm screenshot 1](screenshots/screenshot-1.jpg)
![ThreeJSParticleSwarm screenshot 2](screenshots/screenshot-2.jpg)
![ThreeJSParticleSwarm screenshot 3](screenshots/screenshot-3.jpg)
![ThreeJSParticleSwarm screenshot 4](screenshots/screenshot-4.jpg)
![ThreeJSParticleSwarm screenshot 5](screenshots/screenshot-5.jpg)

## Overview

Moving a million particles on the CPU every frame is too slow, so the simulation runs on the GPU. Each particle's position and velocity are stored as one pixel in two float textures, and fragment shaders update every pixel each frame. The word is drawn to a hidden 2D canvas, and its filled pixels become each particle's target. There is no model file, no npm install and no build step.

## Features

- 1,048,576 particles in blue, violet and cyan, drawn with additive blending so dense areas glow.
- Smoke-like motion from curl noise, which swirls without bunching up.
- A text box at the bottom (up to 14 characters, default "swarm"): the particles form whatever you type, and go back to smoke when it is empty.
- Mouse or touch: drag through the particles to push them out and swirl them; they return to the word after you stop.
- A hamburger button opens the settings: **Particles** (262,144 or 1,048,576, for slower machines), and sliders for **Flow**, **Pull**, **Brush** and **Size**.
- Reduced-motion support: with `prefers-reduced-motion`, the smoke flow stops.
- A plain message instead of a blank screen when WebGL 2 or float textures are not available.

## Usage

Open `index.html` in a browser, or serve the folder:

```sh
git clone https://github.com/SUDARSHANCHAUDHARI/ThreeJSParticleSwarm.git
cd ThreeJSParticleSwarm
python3 -m http.server 8080
# open http://localhost:8080
```

Requirements: a current browser with WebGL 2 and float render targets, and an internet connection. three.js and the fonts load from a CDN.

## How It Works

- **GPU simulation.** `GPUComputationRenderer` holds position and velocity in two float textures (1024 × 1024 by default). A velocity shader adds forces, and a position shader adds velocity × time step.
- **Curl noise.** The smoke force is the curl of a 3D simplex-noise field, which gives a flow with no sources or sinks, so particles swirl instead of clumping.
- **Forming the word.** `fillTargets` draws the word on a 2D canvas, picks a random filled pixel for each particle, and scales the word to fit 82% of the view width or 50% of its height. A spring pulls each particle toward its target, and damping rises while the word is formed so it settles.
- **The brush.** Near the pointer, each particle gets an outward push plus a sideways swirl that fade with distance, set by **Brush**.
- **Drawing.** `THREE.Points` reads each particle's position from the texture in the vertex shader and colours it by speed.

## Tech Stack

- [three.js](https://threejs.org/) r170, loaded as ES modules from jsDelivr through an import map
- `GPUComputationRenderer`, `THREE.Points` with custom shaders, additive blending
- WebGL 2 and GLSL
- HTML, CSS and a 2D canvas for the word, no framework and no build step
- Fonts: Unbounded and DM Mono from Google Fonts

## Deployment

Served by the shared **threejs-sites** Cloudflare Worker at
**https://particleswarm.three.sudarshantechlabs.com**. A push to `main` does not deploy: after a change, redeploy from the `stl-edge` repo.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Framework preset | None |
| Build command | (empty, there is no build) |
| Build output directory | `/` |

`_headers` adds the security headers. There is no `_redirects`: it is one page with no routes.

**Visit counter.** `functions/api/visits.js` is a Cloudflare Pages Function at `/api/visits` (GET reads, POST adds one). The page counts one visit per browser per day and shows the total in the bottom-right corner. The count is stored in the shared D1 database `sudarshantechlabs-visits`, bound to the Pages project as `DB`, in the row `particleswarm`; the table creates itself. Without the binding, or on a local server, the counter simply stays hidden.

## License

MIT © 2026 Sudarshan Kishor Chaudhari (SudarshanTechLabs) — see [LICENSE](LICENSE).

---

## About

I'm Sudarshan Kishor Chaudhari, a Senior Quality Engineer, Test Automation specialist, and AI systems builder based in Bangkok, Thailand.

I have 13+ years of experience in software quality engineering, working across SaaS, fintech, gaming, web, mobile, cloud, and digital signage platforms. My background combines hands-on test automation with QA leadership, test strategy, CI/CD, release quality, production investigation, and cross-platform validation.

Alongside my professional QA career, I run [SudarshanTechLabs](https://sudarshantechlabs.com/), my independent engineering and product lab where I design, build, test, and ship software across Android, web, AI, cybersecurity, developer tooling, and cross-platform applications.

### What I work on

- ⚙️ **Quality Engineering & Test Automation** — Playwright, Selenium, Cypress, Appium, API testing, automation frameworks, end-to-end testing, CI/CD, release gates, GitHub Actions, risk-based testing, and production validation
- 🤖 **AI Systems & Automation** — AI agents, multi-agent orchestration, MCP servers, AI-assisted QA, prompt tooling, developer workflows, automation systems, and Claude Code plugins
- 📱 **Mobile & Cross-Platform Applications** — Android applications built with Kotlin and Jetpack Compose, Google Play releases, automated build and publishing pipelines, and cross-platform development spanning iOS, web, Windows, and macOS
- 🌐 **Web Applications & Platforms** — Full-stack applications using Next.js, TypeScript, Firebase, Cloudflare, REST APIs, and modern web infrastructure
- 🛠️ **Developer Tooling & CLI Engineering** — Rust, Python, TypeScript, CLI utilities, multi-repository tooling, build automation, release tooling, and engineering productivity systems
- 🛡️ **Cybersecurity & Observability** — Threat detection, log analysis, security auditing, vulnerability assessment, monitoring, and security-focused developer tools
- 📺 **Digital Signage & Device Platforms** — Content validation, playback testing, device compatibility, production investigation, monitoring, and QA across diverse hardware and operating-system environments

My work sits at the intersection of quality engineering, automation, AI, and software development. I approach products with a QA mindset from the beginning: understanding failure modes, designing for testability, automating repetitive work, and building release confidence into the engineering process.

Through SudarshanTechLabs, I also build products and tools from idea to production, covering architecture, development, testing, CI/CD, release automation, monitoring, and ongoing maintenance.

🌐 [sudarshantechlabs.com](https://sudarshantechlabs.com/) · 💼 [LinkedIn](https://linkedin.com/in/sudarshan-chaudhari) · 🐙 [GitHub](https://github.com/SUDARSHANCHAUDHARI) · ✉️ [sunny.sudarshan@gmail.com](mailto:sunny.sudarshan@gmail.com)
