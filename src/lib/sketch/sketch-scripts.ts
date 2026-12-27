import { compact, isEmpty, partition, sortBy } from "lodash-es";
import { SketchFiles } from "@/lib/sketch/sketch-files";

type SketchFile = {
    content: string;
    isEntry: boolean;
    name: string;
    order: number;
};

type TranspiledFile = {
    code: string;
    error?: string;
    /** Only set for modules, meaning files with imports or exports. */
    moduleFunctions?: string[];
};

class SketchScripts {
    /**
     * Files with imports or exports become modules with their own scope. The rest
     * are plain scripts that share the global scope. The tags come out in this
     * order, so that everything the entry file uses is there when it runs:
     *
     * 1. Plain scripts other than the entry file
     * 2. The module loader, only when there are modules
     * 3. Modules, which are defined here but don't run yet
     * 4. The entry file, or a call that starts it when it is a module
     */
    static build(
        files: SketchFile[],
        transpiled: Map<string, TranspiledFile>
    ): string {
        const sorted = sortBy(files, "order");
        const entry = SketchFiles.getEntry(sorted);

        const getFile = (file: SketchFile): TranspiledFile =>
            transpiled.get(file.name) ?? { code: file.content };

        const [modules, scripts] = partition(
            sorted,
            (file) => getFile(file).moduleFunctions != null
        );
        const [entryScripts, otherScripts] = partition(
            scripts,
            (file) => file === entry
        );

        const toPlainScript = (file: SketchFile) =>
            this.#toTag(`// ${file.name}\n${getFile(file).code}`);

        const toModuleScript = (file: SketchFile) => {
            const { code, moduleFunctions = [] } = getFile(file);
            // p5 looks for setup, draw and event handlers on window.
            const globals =
                file === entry && !isEmpty(moduleFunctions)
                    ? `\nObject.assign(window, { ${moduleFunctions.join(", ")} });`
                    : "";

            return this.#toTag(
                `// ${file.name}\n__sketch.define(${this.#toLiteral(file.name)}, function(exports, require, module) {\n${code}${globals}\n});`
            );
        };

        return compact([
            ...otherScripts.map(toPlainScript),
            !isEmpty(modules) &&
                this.#toTag(
                    this.#buildLoader(scripts.map((file) => file.name))
                ),
            ...modules.map(toModuleScript),
            ...entryScripts.map(toPlainScript),
            entry != null &&
                modules.includes(entry) &&
                this.#toTag(`__sketch.start(${this.#toLiteral(entry.name)});`),
        ]).join("\n");
    }

    /**
     * Connects modules compiled to CommonJS. Real ES modules can't be used because
     * browsers refuse to load them from an exported page opened from disk.
     */
    static #buildLoader(scriptNames: string[]): string {
        return `var __sketch = (function() {
  var scripts = ${this.#toLiteral(scriptNames)};
  var factories = {};
  var loaded = {};

  function load(name) {
    if (!loaded[name]) {
      // Stored before running so that circular imports end.
      var module = loaded[name] = { exports: {} };
      factories[name](module.exports, function(path) { return resolve(name, path); }, module);
    }
    return loaded[name].exports;
  }

  function resolve(importer, path) {
    if (path === 'p5') return window.p5;
    var base = path.replace(/^\\.\\//, '');
    var candidates = [base, base + '.ts', base + '.js', base.replace(/\\.js$/, '.ts')];
    var name = candidates.find(function(candidate) { return factories[candidate]; });
    if (name) return load(name);
    // Files without exports have already run as plain scripts.
    if (candidates.some(function(candidate) { return scripts.includes(candidate); })) return {};
    throw new Error(importer + ' imports "' + path + '", but this sketch has no such file');
  }

  return {
    define: function(name, factory) { factories[name] = factory; },
    start: load
  };
})();`;
    }

    static #toLiteral(value: unknown): string {
        return JSON.stringify(value).replaceAll("<", "\\u003c");
    }

    static #toTag(code: string): string {
        // The browser looks for these before it parses any JavaScript, so they
        // would end the script early even inside a string.
        const escaped = code.replace(/<(?=\/script|!--)/gi, "\\x3c");

        return `<script>${escaped}\n<\/script>`;
    }
}

export type { SketchFile, TranspiledFile };
export { SketchScripts };
