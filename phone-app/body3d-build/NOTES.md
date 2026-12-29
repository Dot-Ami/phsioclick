# Graphics notes (next/gfx)

Work folder: `site` (git), `build` (scripts), `pics` (pictures), `old_site` (the look before, for comparison).
Pictures: `cd body3d-build && node pics.cjs ../pics/x.png <whole|close|skinc|bonec|organc|layers> [light|dark] [site]`. Join and shrink: `python3 see.py _v.png .5 a.png b.png`.

## Where things are
- `site/shaders.js` (new, loaded before `human.js`): every GLSL program and the noise volume, as `window.LOOK`.
- `site/human.js`: loading, bones, drawing order, picking. A picture is made in four steps: shadow map of the big light, the body with 4 samples a dot, soft dark in the folds from the depth picture (half size), print to the page.

## Log
1. Light: studio with soft key, fill, two rim strips, film curve, body shadow on itself and on the floor, ambient occlusion from depth, 4x samples in our own target (the page canvas has none). Programs per kind of surface, built when first used.
   Hidden parts are thrown out in the vertex step, so no pixel is discarded unless the near arm fades.

See also the last section of SPEC_GFX.md: faults found by the exercise writers (dumbbell turned, band not mirrored, shorts tear upside down).
2. Muscles. `flesh.py` rounds and refines the meshes and solves a field on each muscle (origin to insertion; tables ENDS, AROUND, LINE, RING, PEN, TEN steer it), `thin.mjs` thins, `sky.py` casts rays for open sky, `pack.mjs` writes. All: `bash flesh.sh` (45 s).
   20 bytes a point now (layout in the head of pack.mjs; `st` in the file header, 12-byte files still load). `muscles_lite.bin` shows first, `muscles.bin` replaces it (human.js `load`/`full`); part lists are identical.
3. Everything else. `bash skin.sh` (mend.py closes the torn skin, tips.py lays new nails and keeps finger bones under the skin, skin.py paints the tone), `bash rest.sh` (bones, organs, nerves, vessels; way.py finds the direction they run in).
   Surfaces are in `PART` in shaders.js, one block per kind, switched by material number (`MAT` in human.js). Lips, brows, eyes, waistband and folds of the shorts are drawn there from the rest position `vR`.
4. Degrees: `V.heat = { 'Rectus femoris muscle': .8, 'Soleus muscle.l': .2 }` then `V.touch(); V.ask()`. Names with or without side; `tint` wins where both are given; parts that are not named keep their look. `HUMAN.warm(q)` is the colour for a legend (calm #cdd6ee, #ffcf33, strong #ff3d7f).
   Speed: `pace` in human.js drops to .8/.64/.5 of the dots when moving frames come slower than 25 ms and draws once more, sharp, .18 s after the last move. `HUMAN.sharp = 1` switches that off (pictures). `V.dark` true/false overrides the page theme for the floor.
5. Start and slow machines. Programs are compiled side by side (`brew`, `built`), then drawn once into a tiny hidden view (`prime`) so the chip finishes them while the page stays awake; a view waits for that (`fresh`). The same picture is never drawn twice (`V.sig`; set `V.sig = ''` to force one; views with props are always drawn). Pale skin, the shadow and slow phones use the light meshes. Where one picture holds the page up for more than 150 ms (no graphics chip) the light meshes stay (`drag`); `HUMAN.sharp = 1` forces the full ones.
   Flights of the camera finish on time also when pictures are slow (`V.cost`).
6. Floor: `V.page` (0..1) says how dark the page is in light mode, `V.fade` lets the floor fade out over that share of the picture's lower edge. The body page sets both.
7. Poses: a knee without a direction now follows the hip without a twist (pike push-up had both thighs turned half round, which tore the shorts). `node scan.cjs` lists every pose of all 141 moves where neighbouring bones are turned oddly.

## Putting it into the app
Ship `shaders.js` (before `human.js` in index.html) and all 11 files of `body3d/` (10.4 MB), the three `*_lite.bin` too. Old 12-byte `.bin` files still load, new ones do not load in the old `human.js`. Changed besides: `atlas.js` (list under the finger allows 1 cm for the shorts; V.page, V.fade).
From the second artist: new `gear.js` (after shaders.js) and `effort.js` (before stage.js), both with a script tag in index.html; changed `shaders.js`, `human.js`, `stage.js`, `moves3d.js` (four weights), `moveui.js` (key, names), `spaces.js` (one colour), `style.css` (only lines added at the end). They belong together: ship all or none.

## For the exercise scene (aim 6)
- Props are drawn by the program `thing` (`LOOK.thing`, `LOOK.thingFace` in shaders.js), the floor by `floor`. Every prop throws and takes shadow already. Shapes come from `shape()` in human.js, the prop list from `V.props`.
- The shadow picture is one map of 1024 dots over a box round the body; a prop far outside it gets no shadow.
- `node moves.cjs <file.js> <ids> out.png skin,side` and `node pose.cjs <file.js> <id> <pose> out.png "yaw,pitch,dist;..."` take pictures of moves with the final look. The scene faults at the end of SPEC_GFX.md (dumbbell turn, band mirror, rope, bench) are repaired.
- Muscles by degree: `V.heat`, see 4. The calm colour equals the grey of muscles that rest.

## Props
How equipment is written in a move (`props: [...]` in moves3d.js or NEWMOVES). These forms are fixed; how they look gets better behind them.
- `{s:'dumbbell', on:'hand.l', kg:5}` in the fist, turns with the hand. The size follows `kg` (1 to 40).
- `{s:'kettlebell', on:'hand.l', kg:12}` hangs straight down from one fist. `on:'hands'`: between both hands. `along:1`: in line with the arms (swing). `up:1`: bottom up.
- `{s:'barbell', on:'hands', kg:40}` through both fists. `on:'shoulders'` on the upper back, `on:'hips'` across the lap; `off:[x,y,z]` moves it (axes of the resting body). Lying still: `p:[x,y,z], rot:[x,y,z]` (the bar runs along x, p is its middle). `kg` with the bar, 20 is the bare bar. `len`: length of the bar in metres (usual 1.7).
- `{s:'bench', p:[x,0,z], k:[wide,high,long], rot:[0,deg,0], back:35}` top at height k[1], long side along z; `back` lifts the end at -z (the head end). Posts with hooks behind the head appear by themselves when the move also has a barbell in the hands; `rack:0` leaves them out, `rack:1.2` sets their height.
- `{s:'bar', p:[x,y,z], k:[long]}` a fixed bar along x (pull-up at y 2.15 to 2.25, low for rows). Posts down to the floor appear by themselves above 1.5 m; `posts:0` leaves them out.
- `{s:'band', from:{on:'hand.l'}|[x,y,z], via:[...], to:..., slack:0..}` slack: how much longer than the straight way it is (.1 = a tenth); then it hangs in a curve, but never through the floor. Leave it out and the band is just tight where the hands are closest and longer elsewhere (the length stays the same in all poses). An end in a fist gets a handle; `grip:0`: the band runs straight through the fist. From = to with five or more `via`: a flat ring (round the ankles). `c` colour.
- `{s:'rope', pts:[...], r:.006}` a round rope through many points; a chain of small balls of one colour becomes such a rope by itself, a shaft with two plates (three `cyl` with `flat:1` on one hand) becomes a dumbbell.
- Everything older (`box`, `cyl`, `ball`, `cone`, `tube`, `push`, `on` with `at` and `rot`, `p` with a place for each pose, `soft`, `a`) works as before.

## Still weak
Hair is a clump of locks, not strands. Loose ends of small nerves float (they do in the source). In butterfly and figure-four poses the front of the shorts stands off like a flap. The face has few points round the mouth. Measured only on a software renderer: frame rate on a real phone is not checked. The hand on the bench in the one-arm row floats about two fingers above it (the pose, not the scene). Tests: `cd ../tests && GL=1 P=1 bash all.sh pick3 new_a3 gl_b look_links idle "tapgrid 0 18 muscles" "tapgrid 180 18 muscles"`. On a very busy machine the 3 s limit in `pick3` and the 280 s limit in `all.sh` for `fix_screens` can run out without a fault in the app.

## Log of the scene (second artist)
1. `gear.js` (new, loaded between shaders.js and human.js) makes all equipment; `stage.js` `PX()` puts it into place; `human.js` `lay()` draws it. Things now throw real shadows (`casts`), and a small picture from below (`below`) darkens the floor where something stands. `V.scene = 1` draws the studio room (colours `ROOM`), only in the player.
   Pictures: `node gym.cjs out.png "id:pose[:view[:side]],..." [size]` (run `node allnew.cjs` first for the new moves).
2. Degrees in the player: `effort.js` (copied from next/phys, loaded before stage.js) and `STAGE.effort(id)`; only moves with `act: 'work'` use it, the rest keep their colour. The small key "helps - leads" is `scale()` in moveui.js; the names under the figure say "Leads:" and "Helps:".
   Bands: `bandOf` works out once per move how long the band is when nobody pulls; end in a fist = handle, unless the band runs through the fist sideways.
3. Small pictures, Links and Body: the light behind the body is CSS (`--room0..2` at the end of style.css). Violet of an issue is deeper on the body (`GLOW` in spaces.js). Picked chips: filled dot and tinted; not picked: hollow dot.
   Pictures of screens: `GL=1 DSF=1.5 node screens.cjs light|dark prefix "body,issues,today,links,space,ex:Push-up"`.
4. Speed of the player: `V.brisk` (set by stage.js while it moves) takes the light meshes, 0.32 instead of 0.72 million triangles a picture; the picture after a pause is sharp and then nothing is drawn. `GL=1 node count.cjs` counts drawing work, things alive on the chip, and what happens after the chip is lost.
5. All 141 moves looked at (`bash allsheet.sh prefix` makes six sheets with first and last pose). `node body.cjs light|dark prefix`: other looks of the Body screen, the back, after a tap. The top edge of the body picture fades out when zoomed in.
6. The contact shadow picture (`below`) is kept as long as pose, things and meshes stay the same (`T.nk`), so turning the body does not draw it again. `node boot.cjs` (time until the body stands there) and `node drawtime.cjs` (time of a whole picture) compare two versions: `GL=1 SITE=<dir> node ...`.
