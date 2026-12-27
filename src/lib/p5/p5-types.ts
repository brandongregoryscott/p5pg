// @ts-ignore — Vite raw import
import p5Module from "../../../node_modules/p5/types/p5.d.ts?raw";
import p5Globals from "../../generated/p5-globals.d.ts?raw";

class P5Types {
    static readonly globals: string = p5Globals;

    static readonly module: string = p5Module;

    /** For compilers that can't be given a path mapping for "p5". */
    static getAmbientModule(): string {
        const declarations = this.module.replace(
            /^export as namespace p5;\s*$/gm,
            ""
        );

        return `declare module "p5" {\n${declarations}\n}`;
    }
}

export { P5Types };
