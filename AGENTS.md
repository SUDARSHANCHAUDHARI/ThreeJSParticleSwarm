# ThreeJSParticleSwarm Repository Instructions

## Scope

ThreeJSParticleSwarm is a single static page, `index.html`, with no build step. Its runtime is three.js r170 (ES modules from jsDelivr through an import map, pinned to an exact version) and Google Fonts. Do not add a framework, bundler, backend or analytics unless the project owner explicitly asks.

## Behavior contracts

- Particle state lives on the GPU: position and velocity are float textures in `GPUComputationRenderer`, one texel per particle. Do not move the simulation to the CPU.
- `fillTargets` places every particle on a filled pixel of the word mask, centred on the origin, scaled to fit 82% of the visible width or 50% of the visible height, whichever is smaller.
- With an empty word, particles return to free curl-noise smoke.
- The pointer brush pushes particles out and swirls them within the **Brush** radius; its strength fades out within about a second after the pointer stops moving.
- Switching **Particles** between 262,144 and 1,048,576 rebuilds the simulation and disposes the old one.
- The hamburger button opens and closes the settings with correct `aria-expanded`.
- `prefers-reduced-motion` stops the smoke flow.
- When WebGL 2 or float textures are unavailable, the page shows the `#nogl` message instead of a blank screen.
- The owner approved the current look on 2026-11-11. Change it only when asked, one part at a time.

## Deployment and visit counter

The site is served by the shared `threejs-sites` Cloudflare Worker, deployed from the `stl-edge` repository. The Worker answers `/api/visits` and holds the D1 binding `DB` (database `sudarshantechlabs-visits`); this page counts in the row `particleswarm`. `functions/api/visits.js` is the older Cloudflare Pages version of the endpoint, kept but not deployed: changing it does not change the live site.

## Verification

Syntax-check the module script before committing:

```sh
awk '/<script type="module">/{f=1;next}/<\/script>/{f=0}f' index.html > /tmp/particleswarm-check.mjs && node --check /tmp/particleswarm-check.mjs
```

Then run the Node check and its controls from the repository root. It cuts `wordPixels` and `fillTargets` out of `index.html` and needs no vendor files:

```sh
node checks/word-check.mjs                    # exit 0: empty word gives no targets; the mask's bounding box is right; targets are centred, sit on filled pixels and fit 82% of the width or 50% of the height
node checks/word-check.mjs --control          # exit 1: the 82% width fit widened to 100%
node checks/word-check.mjs --control-centre   # exit 1: the horizontal centring removed
```

Run it when `wordPixels` or `fillTargets` changes. Keep both as top-level functions whose closing brace is at the start of a line, which is how the check finds them.

A shader or WebGL error does not show up in these checks. It only appears in the browser console, so serve the folder (`python3 -m http.server -b 127.0.0.1`) and ask the owner to confirm the render. The bind address is not optional: `http.server` listens on every interface by default and serves dot-directories, so without it anyone on the same network can read the whole repository folder, generated local state and caches included. Do not use browser automation, screenshots, recordings or traces unless the project owner explicitly authorizes that exact action in the current request.

## Repository safety

- Use `SUDARSHANCHAUDHARI <sunny.sudarshan@gmail.com>` for Git operations.
- Stage files explicitly; do not use `git add .`.
- Never commit `.env*`, credentials, private keys, host-local state, or generated caches.
- This repository is **public**: the project owner approved public visibility on 2026-12-04. Everything committed here is world-readable, so never add anything that should not be.
- Do not add GitHub Actions workflows.
