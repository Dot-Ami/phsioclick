# Measuring posture in a photo or a short clip: what it can do, and how well

Written 29 December 2026. Plain language. Everything under "tested here" was measured with `site/pose.js` as it is now, on drawn figures of the app's own 3D body with known joints. **No real body has been measured with it yet**, apart from one look at a public-domain portrait.

**How each source was read**
- **[F]** I opened the full text and read the parts I cite.
- **[A]** I read the abstract only.

The studies come from PubMed.

---

## The short answer

1. The app finds 33 body points in a picture, on the phone itself, and works out angles from them. The picture is not sent and not kept.
2. In the last test (854 new drawn pictures) it named the right side 358 times out of 362. In 18 of 685 cases it named a difference that was really less than half of what it should name (without the head in front, which has no left or right).
3. It is good at: arms overhead, trunk to one side, knees going in, a hip that drops on one leg, a clearly lower shoulder.
4. It is rough at: forearms turned out, feet turned out, how far the head is in front. There only a big difference is named.
5. It can't see: a hump when bending forward, a rounded upper back, where the shoulder blades are, whether the shoulders sit forward, small differences in hip height. Those were tested and left out, or can't be tested at all.
6. In real people the error will be larger than here. Studies with this model and real people found errors of about 6 to 20 degrees at the knee and shoulder.
7. Small differences between left and right are what most people have. In one study 88% of young adults held their head a little to one side.

---

## What it measures, and from which size it says so

"Usual miss" is the average distance from the truth. "19 of 20 within" is the 95% point. "Guess" is how far off you would be if you always said the average: a measure is only worth something if its usual miss is clearly below that.

Last set (seed 303, nothing was tuned on it), 40 to 90 pictures each. The phone was held up to 3.5° crooked, the person stood up to 10° turned, at 2.1 to 4 m.

| Find | View | Usual miss | 19 of 20 within | Guess | Named from |
|---|---|---|---|---|---|
| Shoulder height | front | 1.3° | 2.8° | 2.3° | 4° (about 2.3 cm) |
| Shoulder height | behind | 1.4° | 3.6° | 3.0° | 4° |
| Head tilt | front | 1.6° | 3.8° | 3.4° | 5° |
| Upper body to one side | front | 1.2° | 2.8° | 1.5° | 4° |
| Upper body to one side | behind | 1.0° | 2.5° | 1.7° | 4° |
| Upper body to one side | one leg | 1.2° | 3.0° | 8.3° | 4° |
| Head in front of the shoulder | side | 4.3° | 9.6° | 7.9° | 10° |
| Arms overhead, each arm | front | 1.9° | 4.2° | 23° | 20° between the sides (see below) |
| Arms up the wall | side | 1.5° | 3.2° | 24° | the angle itself |
| Forearms turned out, each | front | 5.4° | 15.4° | 21° | 25° between the sides |
| Feet turned out, each | front | 3.7° | 9.1° | 5.7° | 15° between the sides |
| Knee going in, squat | front | 0.9 cm | 2.2 cm | 4.0 cm | 4 cm |
| Knee going in, shallow squat | front | 0.9 cm | 2.7 cm | 3.0 cm | 4 cm |
| Knee going in, one leg | front | 1.0 cm | 2.6 cm | 3.5 cm | 4 cm |
| Hip dropping on one leg | front | 2.2 to 2.4° | 5.5 to 5.9° | 5.0° | 7° |
| Squat depth | front | 4.7 to 5.7° | 11.5 to 15.3° | 10 to 15° | the angle itself, steps of 10 |

How often a real difference (at least one and a half times the limit) was found: 207 of 219. So when the app says "about level", a clear difference can still be there now and then.

"A little" is said below 1.6 times the limit, "clearly" above it.

### Tested and left out, because it was no better than guessing

| Find | Why it is out |
|---|---|
| Hip height, standing | Usual miss 1.4° (front) and 1.2° (behind), against a guess of 0.8° and 0.9°. A phone held 1° crooked already adds 1°, and loose clothes would make it worse. |
| Weight over one foot | Spread of the error 1.3, spread of the truth 1.2. |
| Shoulders in front | Hardly follows the true place of the shoulder blade (r 0.1 to 0.3). |
| Rounded upper back | The points sit on the joints, there is none on the back (r 0.57). |
| Head tilt from behind | 19 of 20 within 7.6° only. |
| Feet from behind | r 0.5. |
| Anything while bending forward | No measure beat guessing, and in 1 or 2 of 40 pictures nobody was found. |

### The hump when bending forward

A side of the ribs or the low back that is higher when you bend forward **can't be measured with these points**. There is no point on the ribs or on the muscles next to the spine. So for the bending view `POSE.photo` gives the picture back with no finds and says that you have to look yourself (`POSE.EYE`). The look by eye is in `site/look.js`.

---

## How it was tested

- **Pictures.** The 3D body of the app (`site/human.js`) in 640 poses for fitting (seed 7) and three later sets of 694 to 854 pictures (seeds 91, 202, 303). Per picture the joints are known exactly. Changed at random: pose, small differences between left and right (half of the standing figures got small ones, as most people have), camera height 0.6 to 1.5 m, distance 2.1 to 4 m, turned up to 10°, phone crooked up to 3.5°, size in the picture, skin tone, background, brightness.
- **Fitting.** The fixed numbers in `M` (pose.js) come from seed 7. The curve for squat depth was fitted on seeds 7, 91, 55 and 77. After seed 202 four limits were raised (trunk 3.5 to 4, arms 8 to 10, forearms 20 to 25, hip drop 6 to 7). Seed 303 was drawn after that. The check for a side photo that is not side on was set afterwards with seeds 202 and 303, and checked on 91. On December 29, 2026 the arms went from 10 to 20: the drawn body says 4°, but in real people the same kind of model was off by about 18° in one study and about 6° in another (table further down). The two looks at one picture still have to agree within 10°. With arms that hang (under 50° on both sides) nothing is measured, and the person is asked for a new picture.
- **Twice.** Each picture is measured as it is and as its mirror image. A habit of the model for one side turns round and cancels out. If the two differ by more than the limit, the answer is "not sure".
- **Names of left and right.** From the front and from behind the names follow the picture (from behind your left is at the left). The model itself had them right too: in 3,056 looks at 1,528 of these pictures it swapped the hips once and the shoulders never. That is why it can also tell when a front photo is given as a back photo, and then nothing is measured. From the side the two shoulders almost cover each other, so there the middle of both is used.
- **Bad photos.** The same 150 pictures, good and then made dark, blurred, half the size and strongly compressed. In 8 of the bad ones nobody was found, 5 of those from the side (0 of the good ones). Three measures got worse, 19 of 20 within: head in front 12.5° instead of 8.0°, arms overhead 7.1° instead of 4.8°, head tilt 4.8° instead of 3.0°. The others stayed about the same.
- **Turned away** (three sets together). Turned 16 to 38° from the front: noticed in 72 of 90 pictures. A side photo 20 to 40° off: noticed in 62 of 72. Without that check the head would look about 6° less far forward than it is. Wrongly sent back: 6 of 1,170 good pictures from the front or behind, 0 of 240 from the side.
- **The other leg.** A one-leg picture of the leg that was not asked for: noticed in 125 of 240, wrongly in 1 of 240 (the limit was picked on these same pictures, so expect a little worse). The person has to check the leg on the screen themselves.
- **Three sizes of the model.** Small: a little worse (spread of the error of the knee on one leg 1.5 cm against 1.1 cm, on the same pictures). Large: not clearly better, 3 times slower. The middle one is used.
- **One real person.** The public-domain portrait of an astronaut that comes with the scikit-image library (head and chest only, not in this repository). The points landed on the shoulders and beside the eyes, the head tilt matched what you see, and everything that is not in the picture came out as "not sure". That is a look, not a test.

What this test can't show: one body shape and size, only shorts, no loose clothes, no long hair, no belly or breasts that hide the hips, no real skin and light, drawn joints that sit where the rig has them. The model learned from people, not from drawings, so the error can go either way. **Before anyone trusts the numbers, a real person has to be measured with something else next to it.**

---

## What studies found

### This model and real people

| Study | Who | Result |
|---|---|---|
| Knee going in when landing on one leg, against a motion lab. [Asaeda 2024](https://doi.org/10.1016/j.heliyon.2024.e36338) [A] | 15 people | The angle itself was 18.8 to 19.7° too high and did not follow the lab. The **change** from the start of the movement did. |
| Knee angle seen from the front in a one-leg squat, hop and landing, against marking by hand. [Janisch 2026](https://doi.org/10.1186/s12891-026-09958-9) [A] | 16 healthy adults | On average 0.7° off, 19 of 20 results between 8.8° too low and 7.4° too high. |
| Knee bend from the side, against a goniometer and marking by hand. [Yue 2026](https://doi.org/10.2196/102399) [A] | 15 healthy adults | Typical error 15.5° for set angles. Poor in one-leg standing (agreement 0.14). In 16% of the pictures the model was not sure enough. The authors don't want it used for decisions over time. |
| Shoulder, elbow and knee range, app with this model against a motion lab. [Ravichandran 2026](https://doi.org/10.3390/s26237633) [A] | 30 young adults | Typical error 18° at the shoulder, 11° at the knee, 9° at the elbow. Up to 9° of that at the shoulder may come from the lab system itself. |
| Arm range after a stroke, against marking by hand. [Lazem 2026](https://doi.org/10.2196/87128) [A] | 27 people | Shoulder within about 6° in the lab and at home. |
| Knees in jump tests, against a depth camera. [Babouras 2024](https://doi.org/10.1007/s11548-024-03156-5) [A] | 254 athletes | Small differences from the front, knees-in read too low. |

So the change within one clip is worth more than one number. That is why a clip gives both the start and the deepest point.

### Other models and photos

| Study | Result |
|---|---|
| Five pose models for arm range from phone photos, 52 people. [Moreira 2024](https://doi.org/10.3390/s24247983) [A] | The best one had typical errors under 10° in 8 of 10 movements. Lifting the arm went best. The authors call the accuracy not good enough yet. |
| Knee from the front in a one-leg squat, marked by hand on video. [Munro 2012](https://doi.org/10.1123/jsr.21.1.7) [A] | Error 2.7 to 3.0°. A change has to be 7.5 to 8.9° before it is real. |
| Feet and ankles. [Yamamoto 2021](https://doi.org/10.1109/TNSRE.2021.3135879) [A], [Poomulna 2025](https://doi.org/10.1016/j.gaitpost.2024.10.018) [A] | Ankle angles were poor to fair in 11 men. In children with cerebral palsy the direction of the foot was more than 10° off, with a professional system without markers. |
| Head in front, photo against X-ray, another program. [Park 2025](https://doi.org/10.3390/diagnostics15111340) [A] | It followed the X-ray (r about 0.7), 36 people. |
| Head angle from a video call. [Cote 2021](https://doi.org/10.5195/ijt.2021.6346) [A] | Two students agreed well (0.88). The same 66 people changed by about 5° when asked to stand well. |

I found no study that tested the tilt of the shoulders or hips from this model in standing people.

### What is common, and what it doesn't prove

- **Small differences are what most people have.** 115 young adults, photographed with markers: 88% held the head a little to one side, 68% had the shoulder line tilted to the right. The authors call small differences the standard. [Ferreira 2011](https://doi.org/10.1016/j.jmpt.2011.05.018) [A]
- **How you put your feet changes the picture.** Feet together or apart changed the legs and pelvis in 107 people, not the trunk. [Ferreira 2025](https://doi.org/10.1016/j.jmpt.2025.10.005) [A]
- **Head in front and neck pain.** In 15 studies adults with neck pain held the head about 5° further forward on average, teenagers did not. All studies looked at one moment, so none can say which came first. [Mahmoud 2019](https://doi.org/10.1007/s12178-019-09594-y) [A] That is why the app says neither that it hurts nor that it doesn't matter.
- **Curves of the spine.** Measuring the tilt of the back with the phone lying on it works well, also for parents (r 0.92 in 50 teenagers with a known curve). [van West 2022](https://doi.org/10.1007/s00586-021-06860-x) [A] As a way to find curves in 2,702 pupils it missed too many, and the authors call it risky. [Chen 2020](https://doi.org/10.1097/BRS.0000000000003256) [A] A photo is weaker than that.

### What the makers say

The [model card](https://storage.googleapis.com/mediapipe-assets/Model%20Card%20BlazePose%20GHUM%203D.pdf) [F]: made mainly for entertainment and fitness, not for decisions about life. Not for more than one person, not for people more than 4 m away, not when the head can't be seen. The depth is a guess. Points count as right when they are within a fifth of the length of the trunk, which is roughly 10 cm. The middle model got 91.8% of the points right in that sense, between 89.2 and 94.0% by region, 85.9 to 92.9% by skin tone (lowest for the lightest, a very small group), 91.2% for women and 93.4% for men.

---

## What a phone photo can't show

- Why something is uneven, or whether it has to do with a pain.
- The shape of the spine, a rib or muscle hump, the shoulder blades.
- Which muscle is weak or tight.
- Whether one leg is longer.
- Turning of the hips or trunk: only roughly, from a guessed depth.
- How you stand the rest of the day. It is one second.
- Small changes. Two photos differ by the error of both. Only a change bigger than the limit in the table counts.

Good photos matter more than the model: the phone upright, belly button height, about 3 m away, square to the person, the whole body in the picture, tight clothes, one person.

---

## The files in `site/pose/`

| File | What | Size |
|---|---|---|
| model.bin | BlazePose GHUM, middle size, packed | 8.4 MB |
| wasm.bin | the calculating part of MediaPipe Tasks Vision 1.5.0, packed | 3.8 MB |
| wasm.js, vision.js | its two scripts | 0.5 MB |
| work.js | our own: starts it in a worker | 3 KB |
| LICENSE.txt, NOTICE.txt | Apache License 2.0 and the notes of its parts, never loaded by the page | 1.4 MB |

About 13 MB are loaded, once, after a tap (24 MB unpacked). Both the package and the model are under the Apache License 2.0.

**Made like this.** `npm pack @mediapipe/tasks-vision@1.5.0`, and `pose_landmarker_full.task` (float16) from `storage.googleapis.com/mediapipe-models`. The wasm file (`vision_wasm_module_internal.wasm`) and the model were packed with zlib, level 9. `vision_wasm_module_internal.js` is wasm.js, unchanged. `vision_bundle.mjs` is vision.js with three changes:
1. `async send(t,e,r){` returns at once. The package **sends usage numbers to Google** by default. Ours never does.
2. The address of that report and the address of the outside copy of the files are taken out, so no other host is named in it.
3. The line with the source map is gone, and a line at the top says what was changed.

**Choices.**
- **A worker.** The page stays smooth, and ending the worker gives back all of its memory at once: the model takes 85 MB after loading and 102 MB after the first picture. It ends by itself after 90 seconds without work, or with `POSE.free()`. The files stay in hand, so the next start loads nothing. Where a worker is refused, the same file runs in the page and gives the same points (tested).
- **No graphics chip needed.** The package asks for WebGL even when it calculates on the main chip, only to hand the picture over. work.js gives it a small stand-in that keeps the pixels. So it also runs where WebGL is off, and it can't take the graphics memory away from the 3D body.
- **Packed files.** They are unpacked with `DecompressionStream`: iPhones from iOS 16.4, Chrome from 80, Firefox from 113. The calculating part needs about the same versions anyway. Older phones are told that they can't measure.

**Speed here** (4 shared cores, no graphics): start 0.3 s after loading, about 0.06 s per look, 0.15 to 0.3 s per photo, 2 to 3 s for a 3-second clip with 26 looks. Not tried on a real phone. The model card says 18 looks a second on a 2018 phone with its own app version. In a browser expect slower.

**Clips.** Up to 30 seconds. After each jump the app waits until the new picture is shown: a busy machine said "seeked" too early in 20 of 3,040 jumps, and the old picture was measured (`shown` in pose.js). 6 to 18 looks spread over it, then 6 around the deepest or highest one, then the start and that moment twice each. Tested with a WebM clip. iPhone clips (HEVC, MOV) could not be tested here, because the test browser can't play them.
