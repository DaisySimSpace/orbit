# Orbit interactive site

[Open the demo](https://daisysimspace.github.io/orbit/) · [SDK guide](../README.md) · [Accuracy](../ACCURACY.md)

Use Node.js 22.22 or newer and Chrome. From the repository root run

```sh
cd demo
npm ci
npm run dev
```

Open the local URL ending in `/orbit/`. Run `npm run build` followed by `npm run smoke` in this directory to test the production output. Set `SCREEN_DIR` to an existing directory to save screenshots during testing.

## Inputs and display

The first four scenes simulate April 21, 2026 UTC using the ISS and BeiDou-2 G1 fixtures from [the SDK tests](../test/orbit.test.js). Times in the interface omit fractions of a second. Calculations and code snippets retain millisecond timestamps. The format explorer uses a separate matching set of ISS records from April 20. It parses pasted data locally. All inputs and map assets are bundled.

Drag the globe horizontally or use the arrow keys to rotate it. Home resets the view. The globe projects SDK latitude, longitude and altitude onto a sphere for illustration. It uses the four [level-one Earth tiles](../static/earth/1) combined as a WebP texture. Shading is decorative. The thin dotted line is the ground track and the mint arc marks the selected pass. The elevation chart samples every two seconds. The pass boundaries and reported peak come from `findTransits`.

## Delivery

The demo installs the published SDK from npm. Keep the exact version in package.json and package-lock.json in sync when upgrading. The site includes the notices shipped with the installed package.

The build generates English and Chinese HTML for every scene plus a sitemap. The smoke test checks the static HTML with JavaScript disabled, then verifies interactive controls and compatibility with the original hash links.

The [Pages workflow](../.github/workflows/pages.yml) tests pull requests. It deploys only the site output from main after SDK verification and browser tests. The npm release workflow is separate.
