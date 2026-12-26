# LensVeil V2

LensVeil V2 is an interactive photo-gallery prototype. It explores how a large collection feels when you can move between a grid, a 3D view and a close-up of an individual photo.

## Run it

With Node.js installed, run these commands in the repository root and open [127.0.0.1:3100](http://127.0.0.1:3100/).

```sh
npm ci
npm run dev
```

Use `npm run build` and `npm start` to serve a production build on the same port. The repository also includes [lensveil-static.html](lensveil-static.html), the bundled gallery preview.

## Explore the gallery

1. Start with the sample collection. Try a larger collection using the people presets and filter the grid by the available metadata.
2. Open a photo to inspect it, or switch to the 3D view where WebGL is available.
3. Adjust the veil and gallery controls to see how the interface behaves with a different collection and view.

The sample collection and its match controls demonstrate the interface. The veil is a visual effect. The [original LensVeil](https://github.com/ImAnand007/LensVeil) documents the local upload and face-matching workflow.

## Development

The Next.js app lives in [src](src). Run `npm run check` for lint, TypeScript, unit tests and a production build. With the dev server running, `npm run test:smoke` and `npm run test:browser` exercise the served app.
