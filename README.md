<h1 align="center">p5pg</h1>

<p align="center">
    <a href="https://github.com/brandongregoryscott/p5pg/actions">
        <img alt="CI" src="https://github.com/brandongregoryscott/p5pg/actions/workflows/ci.generated.yml/badge.svg">
    </a>
    <a href="https://github.com/prettier/prettier">
        <img alt="code style: prettier" src="https://img.shields.io/badge/code_style-prettier-ff69b4.svg?style=flat-square"/>
    </a>
    <a href="http://www.typescriptlang.org/">
        <img alt="TypeScript" src="https://img.shields.io/badge/%3C%2F%3E-TypeScript-%230074c1.svg"/>
    </a>
</p>

p5pg (p5 playground) is a local-first editor for quickly prototyping [p5.js](https://p5js.org) sketches. Everything is stored in your browser, so back up anything you want to keep or move between computers.

## Development

```sh
nvm install
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173).

The browser tests (`npm run test:e2e`) need Chromium, which you can install with `npx playwright install chromium`.

### Adding a demo

Demos are ordinary sketches in `src/demos`:

1. Add `src/demos/<id>-sketch.ts`. It can import shared helpers from the same folder, such as `./range`.
2. List it in `DEMO_PROJECTS` in `src/lib/seed.ts`.

The sketch and every file it imports become the files of the demo project. Keep the folder flat, because sketch projects have no subfolders.

## Issues

If you find a bug, feel free to [open up an issue](https://github.com/brandongregoryscott/p5pg/issues/new) and try to describe it in detail with reproduction steps if possible.

If you would like to see a feature, and it isn't [already documented](https://github.com/brandongregoryscott/p5pg/issues?q=is%3Aissue+is%3Aopen+label%3Aenhancement), feel free to open up a new issue and describe the desired behavior.

## License

[Apache 2.0](LICENSE). p5.js itself is [LGPL-2.1](https://github.com/processing/p5.js/blob/main/license.txt), and exported sketches include a copy of it with its license.
