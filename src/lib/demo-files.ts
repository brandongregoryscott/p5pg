import type { SeedDemoFile } from "@/lib/storage/database-service";

const SOURCES = import.meta.glob<string>("../demos/*.ts", {
    eager: true,
    import: "default",
    query: "?raw",
});

const LOCAL_IMPORT = /(?:from|import) "\.\/([^"]+)"/g;

/** Reads the demos in src/demos, which is flat because sketch projects are. */
class DemoFiles {
    /** Returns `<demo>-sketch.ts` and every file it imports, directly or not. */
    static collect(demo: string): SeedDemoFile[] {
        const entryName = `${demo}-sketch`;
        const names = new Set([entryName]);

        // A Set also visits names added while it is being iterated.
        for (const name of names) {
            for (const [, imported] of this.#read(name).matchAll(
                LOCAL_IMPORT
            )) {
                names.add(imported);
            }
        }

        return [...names].map((name) => ({
            content: this.#read(name),
            isEntry: name === entryName,
            name: name === entryName ? "sketch.ts" : `${name}.ts`,
        }));
    }

    static #read(name: string): string {
        const source = SOURCES[`../demos/${name}.ts`];

        if (source == null) {
            throw new Error(`There is no src/demos/${name}.ts`);
        }

        return source;
    }
}

export { DemoFiles };
