# Form Studies

Remix 31 short canvas experiments. Each began as a sketch made in 45 minutes or less.

![Form Studies running in Chromium](preview.png)

Pick a print in the index. Change the seed, hue or geometry, copy the edition URL, then export a 3000 × 3000 PNG. **View source** opens the exact drawing module.

## Run locally

Use Node 22.12+ and npm. From the repository root run

```sh
npm ci
npm start
```

Open [localhost on port 4173](http://127.0.0.1:4173). The static build also works at the [Pages address](https://iskornienko.github.io/art-code-experiments/) once the deployment workflow is enabled and has run.

### Make a study

Copy [the starter](examples/orbit.js) to `code/orbit.js` and restart the build. Each file exports a short `rule` and a default drawing function receiving `{ context, rng, detail }`. To add a study-specific slider, export a `parameter` with `label`, `min`, `max` and `initial` as in [Splits](code/splits.js). Draw in a 500-unit square. The host supplies a seeded Alea stream, paper, hue, scaling, rotation and export resolution. File names become URL identifiers. Keep the historical spellings for existing links.

`?study=splits&seed=24&zoom=100&angle=0&hue=0&paper=%23faf8ec` opens the orange and blue partition shown above. The gallery draws thumbnails from the same code. Several studies use fixed geometry, so changing the seed alone may leave a print unchanged. Browser rasterizers can differ at the edges.

The missing photo in Image Process is now a generated sun over water. Mountains imports [vector helpers](src/vector.js). The original rendered prints are in [images](images).

## Verify and publish

```sh
npx playwright install chromium
npm test
```

The suite builds `dist/`, checks core behavior and runs Chromium against the built application. Use `CAPTURE=1 npm test` to refresh the preview. Pull requests run verification. For deployment, choose GitHub Actions as the Pages source and run the experience workflow on the default branch.

[Earlier implementation · canvas-sketch](https://github.com/iskornienko/art-code-experiments/tree/4b243b9880d5c1f88b5c0b00334ff8ae548c30b3) · Original code is covered by [Apache 2.0](LICENSE). Original prints and sketch code retain their existing terms.
