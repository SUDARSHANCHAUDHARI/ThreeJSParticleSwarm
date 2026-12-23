// Known-answer check for the two word functions in index.html: wordPixels (which pixels of the drawn
// word are targets, and their bounding box) and fillTargets (where each particle is sent).
//
// Both functions are cut out of the page and run as they are; nothing is retyped here. wordPixels gets a
// stub 2D context that "draws" a mask of known shape, so no browser or three.js is needed.
//
// Usage, from checks/: node word-check.mjs [--control | --control-centre]
// --control         widens the page's 82% width fit to 100% and must fail.
// --control-centre  removes the page's horizontal centring and must fail.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

function cut(name) {
  const found = src.match(new RegExp(`^function ${name}\\([\\s\\S]*?^}$`, 'm'));
  assert.ok(found, `index.html no longer has a top-level function ${name}`);
  return found[0];
}

function broken(code, from, to) {
  assert.ok(code.includes(from), `the control cannot be applied: ${from} is not in the page code`);
  return code.replace(from, to);
}

// The `new Function` calls below run code cut from this repository's own index.html, the same way the
// sibling repos' checks do. Running the page's code, not a copy, is the point; no other input reaches them.
let fillCode = cut('fillTargets');
if (process.argv.includes('--control')) fillCode = broken(fillCode, 'visW * 0.82', 'visW * 1.0');
if (process.argv.includes('--control-centre')) fillCode = broken(fillCode, '(x - cx) * s', 'x * s');
const fillTargets = new Function(`${fillCode}; return fillTargets;`)();

/* ---------- wordPixels on a known mask ---------- */
const W = 64, H = 32;
// Two blocks with a gap between them, so "every particle is on a filled pixel" can be told apart from
// "every particle is inside the bounding box". The box is x 10..49, y 8..19: 40 x 12 pixels.
const inMask = (x, y) => y >= 8 && y <= 19 && ((x >= 10 && x <= 19) || (x >= 40 && x <= 49));
let drawn = false;
const wctx = {
  clearRect() { drawn = false; },
  measureText: () => ({ width: 10 }),
  fillText() { drawn = true; },
  getImageData() {
    const data = new Uint8ClampedArray(W * H * 4);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) data[(y * W + x) * 4 + 3] = drawn && inMask(x, y) ? 255 : 0;
    }
    return { data };
  },
};
const wordPixels = new Function('wordCanvas', 'wctx', 'WORD_FONT', `${cut('wordPixels')}; return wordPixels;`)(
  { width: W, height: H }, wctx, (px) => `${px}px sans-serif`,
);

assert.equal(wordPixels(''), null, 'an empty word must have no targets');
const px = wordPixels('ab');
assert.deepEqual(
  { minX: px.minX, maxX: px.maxX, minY: px.minY, maxY: px.maxY, W: px.W, filled: px.filled.length },
  { minX: 10, maxX: 49, minY: 8, maxY: 19, W, filled: 240 },
  'wordPixels did not report the mask that was drawn',
);
console.log('wordPixels ok: empty word gives null; 240 filled pixels in a 40 x 12 box');

/* ---------- fillTargets ---------- */
const near = (a, b) => Math.abs(a - b) < 1e-4;

function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (Math.imul(a, 1664525) + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

function run(visW, visH, label) {
  const bw = 40, bh = 12;
  const s = Math.min((visW * 0.82) / bw, (visH * 0.5) / bh);

  // Known corners: rand() = 0 is the top-left of the first filled pixel, rand() -> 1 the bottom-right of the last.
  for (const [r, wantX, wantY] of [[0, -(bw / 2) * s, (bh / 2) * s], [1 - 1e-9, (bw / 2) * s, -(bh / 2) * s]]) {
    const one = new Float32Array(4);
    fillTargets(one, 1, px, visW, visH, () => r);
    assert.ok(near(one[0], wantX), `${label}: target x ${one[0].toFixed(4)}, expected ${wantX.toFixed(4)}`);
    assert.ok(near(one[1], wantY), `${label}: target y ${one[1].toFixed(4)}, expected ${wantY.toFixed(4)}`);
  }

  const count = 20000;
  const data = new Float32Array(count * 4);
  fillTargets(data, count, px, visW, visH, seeded(1));
  let left = 0;
  for (let i = 0; i < count; i++) {
    const [x, y, z, w] = data.subarray(i * 4, i * 4 + 4);
    // Back from world units to the mask pixel this particle was sent to.
    const col = Math.floor(x / s + 30), row = Math.floor(-y / s + 14);
    assert.ok(inMask(col, row), `${label}: particle ${i} was sent to (${col}, ${row}), which is not a filled pixel`);
    assert.ok(Math.abs(z) <= 0.08 + 1e-6, `${label}: depth ${z} is outside the 0.16 slab`);
    assert.equal(w, 1);
    if (x < 0) left++;
  }
  const share = left / count;
  assert.ok(share > 0.47 && share < 0.53, `${label}: ${(share * 100).toFixed(1)}% of particles are left of centre; two equal blocks should share evenly`);
  console.log(`fillTargets ok (${label}): word ${(bw * s).toFixed(2)} x ${(bh * s).toFixed(2)} in a ${visW} x ${visH} view, centred, all ${count} on filled pixels`);
}

run(10, 8, 'width-bound');
run(30, 4, 'height-bound');
console.log('particleswarm word-check: all passed');
