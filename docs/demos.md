### Adding a demo

Demos are ordinary sketches in [`src/demos`](../src/demos/):

1. Add `src/demos/<id>-sketch.ts`. It can import shared helpers from the same folder, such as `./range`.
2. List it in `DEMO_PROJECTS` in `src/lib/seed.ts`.

The sketch and every file it imports become the files of the demo project. Keep the folder flat, because sketch projects have no subfolders.
