import { last } from "lodash-es";
import { P5Types } from "@/lib/p5/p5-types";

/** Declaration files by name, for a compiler that has no disk to read. */
type VirtualFiles = Map<string, string>;

const P5_TYPE_FILES = import.meta.glob<string>(
    "../../../node_modules/p5/types/**/*.d.ts",
    { eager: true, import: "default", query: "?raw" }
);

const STANDARD_FILES = import.meta.glob<string>(
    [
        "../../../node_modules/typescript/lib/lib.*.d.ts",
        // Several MB, and sketches get DOM_DECLARATIONS instead.
        "!**/lib.dom.*",
        "!**/lib.webworker.*",
    ],
    { eager: true, import: "default", query: "?raw" }
);

const DOM_DECLARATIONS = `
declare var console: { log(...args: any[]): void; warn(...args: any[]): void; error(...args: any[]): void };
declare var window: any;
declare var document: any;
declare var performance: { now(): number };
declare function parseInt(s: string, radix?: number): number;
declare function parseFloat(s: string): number;
declare function setTimeout(fn: () => void, ms: number): number;
declare function clearInterval(id: number): void;
declare function setInterval(fn: () => void, ms: number): number;
`;

class TypeLibraries {
    static getP5(): VirtualFiles {
        const files = Object.entries(P5_TYPE_FILES).map(
            ([path, content]): [string, string] => {
                const name = path.replace(/.*\/p5\/types\//, "");

                // global.d.ts exports `p5` but imports it as `P5`. The error
                // would stop its `declare global` block from being processed.
                return [
                    name,
                    name === "global.d.ts"
                        ? content.replace(/^export default p5;\s*$/gm, "")
                        : content,
                ];
            }
        );

        return new Map([["p5.d.ts", P5Types.module], ...files]);
    }

    static getStandard(): VirtualFiles {
        const files = Object.entries(STANDARD_FILES).map(
            ([path, content]) =>
                [last(path.split("/")) ?? path, content] as const
        );

        return new Map([...files, ["dom.d.ts", DOM_DECLARATIONS]]);
    }
}

export type { VirtualFiles };
export { TypeLibraries };
