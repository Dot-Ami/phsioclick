# How the 3D body and the links between issues were built

Run every script from this folder, with `python3 -I <script>`. You only need this to change the 3D files. The app itself has no build step.

**Before you run anything here: what is the source?** `site/moves3d.js` (poses), `site/moveinfo.js` (written steps), `site/moves2.js` (the 89 newer exercises, built from `knowledge/exercises/`) and `site/partinfo.js` (names of the parts) are used by the app and were repaired by hand after they were first made. Edit the first, second and fourth directly. `mkmoves.py`, `mkinfo.py` and `mkparts.py` made only the first version, so they stop with a message instead of undoing those repairs. `site/webdata.js` is still built: change `data/` and run `python3 -I mkweb.py`. It gives exactly the file in `site/` today.

## The order, when the 3D files themselves have to change

0. Get the seven source models `skin.glb`, `muscles.glb`, `skeleton.glb`, `nerves.glb`, `organs.glb`, `arteries.glb`, `veins.glb` into `models/`. They are Z-Anatomy models, taken from `public/models` of the public repository `ArianArsenal/anatomy-explorer`. Only the model data was used, nothing of its code or texts.
1. `cd tool && npm install`, and for Python: numpy, scipy, scikit-image, Pillow. Then `mkdir -p raw mid out`.
2. `node decode.mjs` reads the models and writes plain arrays into `raw/`.
3. `python3 prep.py`, `python3 skinprep.py`, `python3 ao.py`, `python3 lay.py` and `python3 names.py` make the joined layers in `raw/`.
4. `bash rig.sh` works out the joints and the weights, then `python3 zones3d.py` and `python3 spots3d.py ../site/rig.js`.
5. `bash flesh.sh`, `bash skin.sh`, `bash rest.sh` make the layers as they look now and copy them to `site/body3d/`.

This whole chain was last run in December 2026, one step at a time. It has not been run again from an empty folder, so expect small things to fix. The helpers in the last three rows of the table do run from here (they need only `site/`).

| Script | Makes |
|---|---|
| `decode.mjs` | The source models as plain arrays (`raw/`). |
| `prep.py`, `slice.py`, `ao.py`, `names.py`, `lay.py`, `glbinfo.py` | Smaller, joined layers from the original models (muscles, bones, nerves, organs, vessels). |
| `skinprep.py` | The skin, with shorts, hair and eyes. |
| `rig.py`, `rig.sh` | The skeleton that moves the body, and which point follows which bone. |
| `zones3d.py` | Which part of the app's body map each point of the 3D body belongs to. |
| `spots3d.py` | The same, with the finer spots people name: elbow, wrist, kneecap, heel, Achilles tendon. Run it after `zones3d.py`; it writes into `rig.js`. |
| `flesh.sh` | The muscles as they look now: rounder shapes, fibres from origin to insertion, tendons (`flesh.py`, `thin.mjs`, `sky.py`, `pack.mjs`). |
| `skin.sh` | Skin, nails and skin tone (`other.py`, `skin.py`, `mend.py`, `tips.py`). |
| `rest.sh` | Bones, organs, nerves, vessels and connective tissue (`other.py`, `way.py`). |
| `mkparts.py`, `mkmoves.py`, `mkinfo.py` | Only the first version of `partinfo.js`, `moves3d.js` and `moveinfo.js`. Kept to show where they came from. |
| `mkweb.py` | `site/webdata.js`: which muscle, nerve, joint and tissue line sits where, and what studies found. The sources are in `data/links.json`, `data/fascia.json` and `data/causes.txt`. |
| `web.cjs` | Opens the app folder in a browser for the scripts below. |
| `live.cjs`, `snap.cjs`, `pics.cjs`, `moves.cjs`, `gym.cjs`, `scan.cjs`, `pose.cjs`, `body.cjs`, `screens.cjs`, `allsheet.sh`, `allnew.cjs`, `see.py` | Checks and pictures of the body, the screens and the moving figures. Pictures go to `phone-app/pics/`, which git ignores. |
| `count.cjs`, `boot.cjs`, `drawtime.cjs` | How much work a picture costs and how long the start takes. |

How to write a pose is in `poses.md`.

`NOTES.md` says how the look was made, how to write equipment into an exercise, and what is still weak. The files in `site/body3d/` are 10.4 MB; three of them (`*_lite.bin`) are light versions for the first moment and for slow phones.

The original 3D models are not in this repository. They come from [Z-Anatomy](https://www.z-anatomy.com/) (CC BY-SA 4.0), which builds on BodyParts3D, © The Database Center for Life Science (CC BY-SA 2.1 Japan). The files made from them in `site/body3d/` are shared under CC BY-SA 4.0. See `site/body3d/LICENSE.txt`.

`site/unpack.js` holds the decoder from [meshoptimizer](https://github.com/zeux/meshoptimizer), © Arseny Kapoulkine, MIT licence.
