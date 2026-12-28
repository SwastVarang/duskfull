# DUSKFALL — Skyline Destruction Sandbox

A free 2D city-destruction game (CrazyGames): fire missiles, trigger natural
disasters, and pilot a UFO or Kaiju across 12 city maps.

## Quick start

No build step or dependencies — it's a static site plus one Node build script.

```sh
npm start            # dev server on http://localhost:8080 (node tools/serve.js)
# …or simply:  python3 -m http.server 8080
```

Open the page, click the skyline to fire. Everything is served with relative
paths, so the folder can be dropped onto any static host (e.g. CrazyGames).

## How the game is assembled

The playable game is a pre-built (minified) JS bundle that the author extended
with a **patch-based build** rather than a normal source tree:

| Piece | Role |
| --- | --- |
| `assets/index-4934a88.js.original` | Pristine upstream bundle. **Never edit.** Build input. |
| `tools/build-bundle.js` | The only supported way to change game code. Applies 111 asserted patches to the original, syntax-checks the result as an ES module, and only then writes `assets/index-4934a88.js`. If any anchor is missing/duplicated the build aborts and leaves the shipped bundle untouched. |
| `assets/index-4934a88.js` | Built output — what `index.html` loads. Never hand-edit; rebuild instead. |
| `enhance.js` | Runtime layer (pedestrians, alarm FX, vignette/grain, embers) drawn on an overlay canvas via the `window.__DUSKFALL__` hooks (`onFrame(payload)`, `onBlast(x, y, r, info)`) that `build-bundle.js` injects into the bundle. Plus the kid layer (below). |
| `enhance.css` | Storybook toy UI overrides (matte plum panels, chunky cream buttons, Baloo 2 type), loaded after the bundle CSS. |
| `index.html` | Shell: loads the CrazyGames SDK, the bundle, and the enhancement layer. |

> The old root-level patch scripts (`apply-patches.js`, `apply-bundle-patches.js`,
> `fix-patches.js`) were superseded by `tools/build-bundle.js` and removed.
> They patched the built bundle in place — non-idempotent, partially failing
> silently, and a good way to corrupt a working build. They remain in git
> history (initial commit) if ever needed.

### Rebuilding after a patch change

```sh
npm run build   # regenerate assets/index-4934a88.js from the .original
npm run check   # verify the committed bundle matches a fresh rebuild + syntax-check owned files
```

`npm run check` (CI runs this) fails if `assets/index-4934a88.js` has drifted
from what `tools/build-bundle.js` produces — i.e. someone edited the output by
hand or changed a patch without rebuilding.

To change game behaviour: add/edit a patch section in `tools/build-bundle.js`
(every patch must anchor on a unique string), run `npm run build`, then commit
**both** the builder change and the rebuilt bundle.

### Storybook art direction + kid layer

Built for very young players (three seconds to understand, no reading needed):

- **Matte storybook city** (builder section 6): per-building seeded facades in
  cream/peach/rose/sage/sky/butter (no more dark plum slabs), warm plaster
  fractured blocks, rounded windows, arched doors, a peachy magic-hour sky,
  flat outlined clouds, rolling hills, lifted per-map skyline/ground colours,
  glowing street lamps, and rooftop gardens / bunting / shop awnings.
- **Chunky toy UI**: Baloo 2 type, solid matte panels, big cream weapon
  buttons with thick brown edges, one big coral DETONATE button.
- **30-second onboarding** (`enhance.js`): a pulsing **TAP!** pad cue over the
  skyline until the first tap, confetti on every big blast, a weapon-dock
  bounce after the first shot, and **WOW! / AMAZING! / SUPER!** badges with
  confetti rain at destruction milestones.

## Suggested next steps

Deliberately not done here — listed so they aren't lost:

1. **Recover real source.** Patching a minified bundle works, but every
   upstream rebuild can break anchors. Long-term, de-minify/rewrite the game
   (or keep the patch build, but pin a SHA-256 of the `.original` in the
   builder so a swapped input fails loudly instead of producing subtly wrong output).
2. **Add a `LICENSE`.** The bundle's provenance/redistribution terms (especially
   for CrazyGames publishing) aren't documented anywhere in the repo.
3. **Defer the CrazyGames SDK.** It's a synchronous `<script>` in `<head>`; if
   the CDN is slow, page parsing waits on it. Confirm the bundle tolerates
   `defer` (it only references `CrazyGames` twice) and add an `onerror` fallback.
4. **Reconsider `user-scalable=no`** in the viewport meta. It helps touch
   gameplay (no accidental pinch-zoom) but blocks zoom for low-vision users.
   If kept, that's a conscious tradeoff worth a comment in `index.html`.
5. **Tests for `enhance.js`.** The pedestrian/alarm simulation is pure-ish logic
   with no coverage; a small jsdom/node harness feeding fake `onFrame`/`onBlast`
   payloads would lock it in. CI currently only checks syntax + build drift.
6. **Minify the built bundle.** Injected methods are readable, unminified code
   (~34 KB over the original). Fine for clarity; run terser over the output if
   file size ever matters for the portal.
