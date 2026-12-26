# How the 3D body and the links between issues were built

Run every script from this folder, with `python3 -I <script>`. You only need this to change the 3D files. The app itself has no build step.

| Script | Makes |
|---|---|
| `prep.py`, `slice.py`, `ao.py`, `names.py`, `lay.py`, `glbinfo.py` | Smaller, joined layers from the original models (muscles, bones, nerves, organs, vessels). |
| `skinprep.py` | The skin, with shorts, hair and eyes. |
| `rig.py` | The skeleton that moves the body, and which point follows which bone. |
| `zones3d.py` | Which part of the app's body map each point of the 3D body belongs to. |
| `spots3d.py` | The same, with the finer spots people name: elbow, wrist, kneecap, heel, Achilles tendon. Run it after `zones3d.py`; it writes into `rig.js`. |
| `flesh.sh` | The muscles as they look now: rounder shapes, fibres from origin to insertion, tendons (`flesh.py`, `thin.mjs`, `sky.py`, `pack.mjs`). |
| `skin.sh` | Skin, nails and skin tone (`other.py`, `skin.py`, `mend.py`, `tips.py`). |
| `rest.sh` | Bones, organs, nerves, vessels and connective tissue (`other.py`, `way.py`). |
| `mkparts.py` | `site/partinfo.js`: plain names and one line on every part. |
| `mkmoves.py`, `mkinfo.py` | `site/moves3d.js` and `site/moveinfo.js`: the poses and the written steps of every exercise. The poses are in `data/poses_*.js`. |
| `mkweb.py` | `site/webdata.js`: which muscle, nerve, joint and tissue line sits where, and what studies found. The sources are in `data/links.json`, `data/fascia.json` and `data/causes.txt`. |
| `live.cjs`, `snap.cjs`, `pics.cjs`, `moves.cjs`, `gym.cjs`, `scan.cjs` | Checks and pictures of the body and the moving figures. |
| `count.cjs`, `boot.cjs`, `drawtime.cjs` | How much work a picture costs and how long the start takes. |

`NOTES.md` says how the look was made, how to write equipment into an exercise, and what is still weak. The files in `site/body3d/` are 10.4 MB; three of them (`*_lite.bin`) are light versions for the first moment and for slow phones.

The original 3D models are not in this repository. They come from [Z-Anatomy](https://www.z-anatomy.com/) (CC BY-SA 4.0), which builds on BodyParts3D, © The Database Center for Life Science (CC BY-SA 2.1 Japan). The files made from them in `site/body3d/` are shared under CC BY-SA 4.0. See `site/body3d/LICENSE.txt`.

`site/unpack.js` holds the decoder from [meshoptimizer](https://github.com/zeux/meshoptimizer), © Arseny Kapoulkine, MIT licence.
