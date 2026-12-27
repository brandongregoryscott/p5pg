import { first, sortBy } from "lodash-es";
import type { FileLanguage } from "@/lib/types";

type NamedFile = {
    name: string;
};

type FileContent = {
    content: string;
} & NamedFile;

type EntryCandidate = {
    isEntry: boolean;
};

// Files the zip export adds beside the sketch's own.
const EXPORTED_NAMES = {
    p5: "p5.min.js",
    p5License: "p5.license.txt",
    page: "index.html",
};

class SketchFiles {
    static getEntry<T extends EntryCandidate>(files: T[]): T | undefined {
        return files.find((file) => file.isEntry) ?? first(files);
    }

    /**
     * Changes only when a name or some content does, so callers can ignore
     * renders that merely recreated the file objects.
     */
    static getFingerprint(files: FileContent[]): string {
        return sortBy(
            files.map((file) => `${file.name}:${this.#hash(file.content)}`)
        ).join("|");
    }

    static getLanguage(name: string): FileLanguage {
        return name.endsWith(".ts") ? "typescript" : "javascript";
    }

    /** Returns what is wrong with a new name, or null when it can be used. */
    static getNameProblem(name: string, others: NamedFile[]): null | string {
        if (/[/\\]/.test(name)) {
            return "File names can't contain slashes.";
        }

        if (Object.values(EXPORTED_NAMES).includes(name.toLowerCase())) {
            return `Exports already include a file called ${name}.`;
        }

        return others.some((file) => file.name === name)
            ? `There is already a file called ${name}.`
            : null;
    }

    static getNextName(files: NamedFile[]): string {
        const names = new Set(files.map((file) => file.name));

        const findFree = (count: number): string => {
            const name = `sketch-${count}.ts`;

            return names.has(name) ? findFree(count + 1) : name;
        };

        return findFree(2);
    }

    // djb2
    static #hash(text: string): string {
        let hash = 5381;

        for (let index = 0; index < text.length; index++) {
            hash = ((hash << 5) + hash + text.charCodeAt(index)) | 0;
        }

        return hash.toString(36);
    }
}

export { EXPORTED_NAMES, SketchFiles };
