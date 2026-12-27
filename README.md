# Form Studies

Remix 31 short canvas experiments. Each began as a sketch made in 45 minutes or less.

**[▶ Launch the interactive gallery](https://iskornienko.github.io/art-code-experiments/)** · [Still preview](preview.png)

[![Four of the 31 studies in motion, including swinging crane loads and windblown palm fronds.](preview.gif)](https://iskornienko.github.io/art-code-experiments/)

Start in motion with [Cranes](https://iskornienko.github.io/art-code-experiments/?study=cranes&seed=24&physics=1), [Palm](https://iskornienko.github.io/art-code-experiments/?study=palm&seed=24&physics=1), [Lily pads](https://iskornienko.github.io/art-code-experiments/?study=lilly&seed=24&physics=1), [Pollen](https://iskornienko.github.io/art-code-experiments/?study=vase-pollen&seed=24&physics=1).

> **Just for fun** · I created this repo on May 28, 2022, before I used generative AI. I gave it a quick AI-assisted cleanup for fun, without checking whether the idea is still relevant or useful. Treat it as a playground.

Pick a print in the index. Change the seed, hue or geometry, copy the edition URL, then export a 3000 × 3000 PNG. **View source** opens the exact drawing module.

## Set a study in motion

Drag on a print or tap a window. Each of the 31 studies has a gesture hint below the artwork. Try rotating [Ridge](https://iskornienko.github.io/art-code-experiments/?study=ridge), pulling a load in Cranes, bumping a chair or a lily pad, or lifting the sun in Image Process. Release a seed tuft to let it fall. Broken glass and pollen trails last until you choose **Original**, change the seed or geometry, or switch studies. PNGs capture your edits. Links share the settings and start with a fresh canvas.

Gestures work with Physics on or off. Check **Physics** for the motion named beside it. Each piece has its own drawing rule, from cable pendulums in Cranes to a travelling pressure wave in Hole. The motion is an artistic model, with time measured in seconds. Turn it off to stop the ambient motion while keeping your edits. An exported PNG captures the current frame. A shared URL restarts the motion with the same seed. Choosing a study resets every control.

Try the cable length in Cranes, the number of fronds in Palm or the core radius in Vase Pollen. Every study exposes one geometry control alongside the common print settings.

## Run locally

Use Node 22.12+ and npm. From the repository root run

```sh
npm ci
npm start
```

Open [localhost on port 4173](http://127.0.0.1:4173).

### Make a study

Copy [the starter](examples/orbit.js) to `code/orbit.js` and restart the build. Each file exports a short `rule` and a default drawing function receiving `{ context, rng, detail, time, touch }`. To add a study-specific slider, export a `parameter` with `label`, `min`, `max` and `initial` as in [Splits](code/splits.js). Export a short `physics` label for animated studies and keep `time = 0` as the static drawing. Draw in a 500-unit square. The host supplies a seeded Alea stream, paper, hue, scaling, rotation and export resolution. File names become URL identifiers. Keep the historical spellings for existing links.

`?study=splits&seed=24&zoom=100&angle=0&hue=0&paper=%23ffffff` opens the orange and blue partition shown above. The gallery draws thumbnails from the same code. Several studies use fixed geometry, so changing the seed alone may leave a print unchanged. Browser rasterizers can differ at the edges.

The missing photo in Image Process is now a generated sun over water. Mountains imports [vector helpers](src/vector.js). The original rendered prints are in [images](images).

## Verify and publish

```sh
npx playwright install chromium
npm test
```

The suite builds `dist/`, checks core behavior and runs Chromium against the built application. Use `CAPTURE=1 npm test` to refresh the still preview. Pull requests run verification. The published demo uses the static build on `gh-pages`. To switch to automatic deployment on default-branch updates, select GitHub Actions as the Pages source and run the experience workflow.

[Earlier implementation · canvas-sketch](https://github.com/iskornienko/art-code-experiments/tree/4b243b9880d5c1f88b5c0b00334ff8ae548c30b3) · Original code is covered by [Apache 2.0](LICENSE). Original prints and sketch code retain their existing terms.
