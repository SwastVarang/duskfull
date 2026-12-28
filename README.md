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

**Ship list** (for a portal upload): `index.html`, `favicon.svg`,
`enhance.js`, `enhance.css`, `assets/index-4934a88.js`,
`assets/index-f9ee462.css`. Everything else is build tooling/source.

## How the game is assembled

The playable game is a pre-built (minified) JS bundle that the author extended
with a **patch-based build** rather than a normal source tree:

| Piece | Role |
| --- | --- |
| `assets/index-4934a88.js.original` | Pristine upstream bundle. **Never edit.** Build input. |
| `tools/build-bundle.js` | The only supported way to change game code. Applies 236 asserted patches to the original, syntax-checks the result as an ES module, and only then writes `assets/index-4934a88.js`. If any anchor is missing/duplicated the build aborts and leaves the shipped bundle untouched. |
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

The rebuilt bundle is minified with esbuild (whitespace + safe syntax
transforms only; run `npm install` once so it's available). ~10 KB smaller,
and the result is still syntax-checked before writing.

To change game behaviour: add/edit a patch section in `tools/build-bundle.js`
(every patch must anchor on a unique string), run `npm run build`, then commit
**both** the builder change and the rebuilt bundle.

### Premium art direction + kid layer

Built for very young players (three seconds to understand, no reading needed)
with a rich, saturated destruction-sandbox look:

- **City** (builder sections 6–7): per-building seeded facades in saturated
  cream/peach/rose/sage/sapphire/butter, warm plaster fractured blocks,
  rounded windows, arched doors, a warm muted dusk sky (plus refreshed
  day/night), flat outlined clouds, rolling hills, sky-aware
  lifted skyline/ground colours, glowing street lamps, rooftop gardens,
  festival bunting, and striped shop awnings.
- **Detailed-realism pass**: painterly facade detail (window frames, glass
  reflections, shop signs, AC units, parapet railings, drain pipes), beveled
  and textured fractured blocks, landing/blast dust, drifting cloud shadows.
- **Premium matte UI** (`enhance.css` / `enhance.js`): warm charcoal panels,
  parchment active weapon cards, clay-and-brass accents, flat solid colours
  throughout — no neon gradients or glow. Easy on the eyes; still big,
  rounded and kid-readable.
- **Sandbox combos**: flood + lava = steam, EMP + frozen = CHAIN REACTION
  (bonus damage + callout), seismic/flood shatter frozen blocks, thermite
  melts freeze, and two newer toys — **Party Rockets** (seven coloured
  bursts) and the **Fix-It Wand** (mend blocks, douse fires) for rebuild play.
- **30-second onboarding** (`enhance.js`): a pulsing **TAP!** pad cue until
  the first tap, impact shockwave rings + confetti on big blasts, a dock bounce
  after the first shot, **WOW!** milestone badges, **COMBO x10!** callouts,
  and a one-time **NEW TOY!** badge when a new weapon becomes affordable —
  guided discovery without overwhelming.

### Durability model (reworked)

Buildings used to be glass: tiny HP pools meant a little lava cascaded into a
total collapse. The model now (builder section 9):

- **HP tiers**: concrete 150, glass 48, steel 320, fuel 55 (glass keeps its
  brittleness at 1.25× damage taken; frozen blocks still shatter at 2.2× net).
- **Global damage ×0.62** inside `damageBlock` — every source (blasts, lava,
  beams, impacts) tempered uniformly; %-based attacks (railgun, lightning)
  re-scaled to match.
- **Impact damage** only above velocity 7.5 (was 4.4): normal topples no
  longer chunk blocks; collapses still hurt at terminal speeds.
- **Tilt cascade** gentled: lean threshold 0.52 (was 0.34), proc chance
  2.2% (was 9%), severity 30% maxHp (was 62%).
- **Fire/lava**: lava contact 30 dps for ~8 s of grace on concrete, shorter
  burns, slower/narrower fire spread, rarer blast ignition.
- **Progressive facade damage**: intact buildings now show scorch and cracks
  as average block HP falls, instead of looking pristine until they pop.

Result: tap → bruise/crack/scorch; sustained fire → structural failure;
big weapons (nuke, railgun, thermite vs steel) still finish the job.

### Elemental reactions + performance governor

The weapons now interact with each other, not just with buildings
(builder section 10 — one throttled pass at ~11 Hz over a 96 px spatial
grid, with its own particle budget scaled by the existing quality
governor):

- **Lava × flood**: violent steam, quenching into a **basalt crust**
  (drawn on the block, sheds 30% damage), and occasional STEAM BURST!
  pressure pops instead of silent cooling.
- **Hot × frozen**: thermal shock — steaming cracks (freeze a burning
  block and it pays for it), then basalt scoring if it survives.
- **Acid**: Acid Rain leaves corrosive residue that keeps eating
  steel/fuel/concrete, boils off on hot blocks, and dilutes in flood.
- **Electric × water**: lightning/EMP/railgun arcs striking flood
  water or wet steel/fuel chain through it — ELECTRIC WATER!
- **Flood × freeze ray**: submerged blocks ice over; **thermite**
  hisses and slows underwater, runs hotter in lava; wet blocks refuse
  to catch spreading fire and seep fuel at the surface.
- **Firenadoes**: tornadoes fed by flames/lava grow longer and wider;
  flood-soaked ones drown. Fireworks and bomblets crossing flames
  chain-detonate. The street crowd flees lava, waves, vortices and
  gravity wells, not just blasts.

Performance: `damageBlock` membership is now O(1) (body map instead of
an array scan per hit), the flood pass got the same fix, the FPS
governor sheds particles faster and deeper, the overlay caps its
render resolution, scales confetti/embers/grain/cloud-shadows by
measured FPS, compacts particle lists in place, and no longer touches
the DOM every frame. The CrazyGames SDK is deferred (it used to block
parsing) with a preconnect. A fall-through bug where Flood also
launched Party Rockets is fixed.

### Matte art direction + sealed-room water pressure

A fresh-eyes art pass (builder section 11) retired the neon-glass look
everywhere: material palettes, sky themes, facade tints and flood water
are muted to warm matte tones, and the UI overlay uses flat charcoal /
parchment / clay / brass with no gradients or glow.

Flood water also learned physics: holding the Flood Gate against a
sealed room (walls + ceiling slab intact, derived per building floor)
builds hydrostatic pressure. Seams **leak** first (LEAK! spray at the
wall bases), then the weakest wall **strains and cracks** — visible
crack lines, dust, outward bulge — and if you keep holding, it
**bursts** (WALL BURST!): the pool vents, a jet sprays from the breach,
and the room keeps a permanent weakness scar so the next hold bursts
sooner. Open-top or broken-open rooms never pressurize, and shallow
water only seeps — depth decides whether it can burst.

### Weapon feel rework + no-grind sandbox

Builder section 12 makes the toys read (and act) like their real
counterparts, and removes the progression grind — every weapon is
available from the first tap (challenge bans still apply):

- **Inferno is now the Blowtorch**: renamed def/icon, and holding it
  throws a roaring cone jet of flame with a white-hot spark core.
- **EMP** radiates twelve arc bolts under a dome ring and blows every
  street lamp in the radius dark — it fries infrastructure, not just
  buildings.
- **Seismic** shockwaves roll along the ground as twin dust fronts
  kicking up grit, instead of popping in place.
- **Flood Gate** spills little waterfalls off its edges while held,
  and the **Fix-It Wand** now also vents a room's pressure when it
  repairs a wall.
- **Water pressure v2** pairs with the whole arsenal: lava steaming
  inside a sealed room boosts pressure toward a steam burst; frozen
  walls seal harder but shatter when they go; acid-eroded and
  blast-damaged walls burst sooner; tsunamis pressurize rooms they
  swallow even with no flood pool; and cracked walls vent, so shallow
  water seeps where deep water bursts.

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
6. **Deepen the reaction matrix.** Sections 10–11 cover elements, materials
   and sealed-room pressure; the next layer is entities — e.g. vehicles
   carrying fuel through floodwater, crafts caught in firenadoes, portals
   moving lava/wet states between endpoints, UFO tractor beams in zero-G.
   The reaction/pressure passes are the place to add them (grid + budgets
   already exist).
