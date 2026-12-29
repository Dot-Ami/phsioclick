# Better graphics for the 3D body

The app draws its own 3D human in raw WebGL2 (no library, no build step, plain scripts). The owner asks for **better graphics and more detail**: it should look like a modern medical atlas app (think Complete Anatomy, Visible Body), not like a plain model.

Your copy: `./gfx/site` (made from the app; change only there). Your build folder: `./gfx/build` (a copy of the scripts that made the current 3D files; `raw/` and `mid/` are links to the source data, read them, write into your own folder). Tests: `./gfx/t` (run with `SITE=.../next/gfx/site`, or its `site` link).
Read first: build/README_body3d.md, build/poses.md, `human.js` (engine), `rig.js`, `atlas.js` (Body screen), `stage.js` + `moves3d.js` (exercise player), how `spaces.js` uses HUMAN for thumbnails and Links.
Source models: the Z-Anatomy model files (`models/*.glb`, CC BY-SA 4.0; where they come from: `body3d-build/README.md`). Use the model data only, never that repository's code or texts.

What it has now: 172k triangles for muscles from 480k in the source, one straight fibre axis per muscle, simple light. Budget now: up to about 14 MB for all body files together, no file above 5 MB, files stay `.bin`. Skin + muscles + bones must still show something within about 2 seconds on a phone: load a light version first if you make a heavy one, then swap it in without a jump.

Aims, most visible first:
1. **Real muscle look.** Per-point fibre direction that runs from origin to insertion and fans out where the real muscle does (solve a smooth field on each muscle's surface between its two ends, pennate where it matters), and a soft mask for tendon. In the shader: fibre bundles at two or three scales that follow that field, thin pale fascia between bundles, tendon white with a silky anisotropic shine, slightly wet look, colour that varies from muscle to muscle. No moiré and no shimmer when far away or turning: fade detail with screen-space derivatives.
2. **Light.** Studio light with soft key, fill and rim, image-based feel from a small procedural environment, good shading in the folds between muscles (screen-space ambient occlusion or better baked occlusion, or both), soft shadow on the floor and of the body on itself when it is cheap enough, filmic tone curve, gentle light scattering in skin, clean edges (MSAA or equal).
3. **Every layer.** Bone with cartilage and fine surface, nerves creamy with branches that stay visible, vessels round and glossy, organs each with their own colour and surface, skin with pores, folds, natural tone change (lips, elbows, knuckles), better face, brows, hair and shorts. Not a real person, no nudity: shorts stay (and a top for a female figure if you ever add one; not asked now).
4. **More triangles** where they show: hands, feet, face, muscle edges.
5. **Degrees.** New input for lighting up muscles by degree: `HUMAN` views accept a map part → 0..1 (heat from calm to strong in the app's own colours) besides today's `main`/`help` sets. Keep today's API working exactly.
6. **Exercise scene.** Better props (dumbbells, barbell with plates, kettlebell, bench, box, bands that hang as real bands, bar), a floor and backdrop with depth, contact shadows. Keep `props` as they are written today working; add new shapes: `dumbbell`, `barbell`, `kettlebell`, `bench`, `bar`, `band` (from, to, slack).
7. Speed: draw only when something moves, lower the resolution while moving on slow devices, aim for 60 frames a second on a mid-range phone; no memory growth; lost context handled as now.

Tapping must stay exact: part names, sides and the `rig`/zone data per point must keep working (`pick3.cjs`, `new_a3.cjs`, `gl_b.cjs`, `look_links.cjs`, `idle.cjs`, `tapgrid.cjs` with `GL=1` must pass at the end; idle.cjs measures drawing at rest). The headless browser here draws in software, so it is slow: judge looks from pictures (deviceScaleFactor 2) and speed from counting work, not from frame time.
Work like a graphics studio: make the change, take pictures of the whole body, a close-up of thigh, shoulder, back, hand, face and foot, light and dark mode, look at them critically, improve, repeat. Compare with the old look side by side. Keep notes in `next/gfx/NOTES.md`. Commit in `next/gfx/site` with git after each good step.

## Found by the people who wrote the new exercises (89 of them, files `next/mv/new_*.js`, `window.NEWMOVES`)
- The dumbbell in `stage.js` sits a quarter turn wrong in the fist (handle goes through the palm). Right: `rot [0,0,90]` on handle and heads, heads at `[G[0]+d*.1, G[1], G[2]]`. The hands in the poses are right.
- The `band` prop (`from`/`to`/`via`) is not mirrored by `flipProp` when a move is shown for the right side. Mirror it.
- Upside down or strongly bent (pike_push_up, down_dog, child's pose) the shorts and the buttock skin tear into spikes: skin weights of the shorts/skin around the hip crease. Repair in the shared body model.
- rope_skip is made of 46 beads: draw a real rope through them (a prop `{s:'rope', pts:[...]}` or join neighbouring beads into a tube).
- barbell bench: hooks or posts for the bar would help; the rear leg of a raised backrest does not reach it.
- `pose.deep` (how far deep muscles shine through) must keep working for the new moves.
Look at all 141 moves once at the end (start and end pose, small) and repair what the scene does wrong.

## Degrees for the exercise player (added later, ready to use)
`./phys/effort.js` sets `window.EFFORT = { push_up: '986|42…', … }` for all 141 moves: one digit 0–9 per muscle, first for `STAGE.says(id).main` in its order, after the `|` for `.help` in its order. Copy it into the site, load it before `stage.js`, and light the muscles with it (`V.heat = { part: digit / 9 }`). Stretch moves (`act: 'stretch'`) keep their own stretch colour. Fall back to today's main/help sets when a move has no line. Legend words: "leads", "helps". It is an estimate: no numbers or percent on the screen.
