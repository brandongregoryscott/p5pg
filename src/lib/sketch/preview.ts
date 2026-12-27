import { compact, isEmpty } from "lodash-es";
import type { SketchFile, TranspiledFile } from "@/lib/sketch/sketch-scripts";
import { p5Source } from "@/lib/p5/p5-source";
import { SANDBOX_BRIDGE } from "@/lib/sketch/sandbox-bridge";
import { SketchErrors } from "@/lib/sketch/sketch-errors";
import { SketchScripts } from "@/lib/sketch/sketch-scripts";
import { TypeCheck } from "@/lib/sketch/type-check";

type TranspileInput = {
    content: string;
    name: string;
};

type PreviewOptions = {
    files: SketchFile[];
    transpiled: Map<string, TranspiledFile>;
};

type TranspileResult = {
    syntaxErrors: string[];
    transpiled: Map<string, TranspiledFile>;
};

type CheckedTranspileResult = {
    transpiled: Map<string, TranspiledFile>;
    typeErrors: string[];
};

// Skips loading the compiler for plain JavaScript that can't be a module.
const MODULE_KEYWORD = /\b(import|export)\b/;

class Preview {
    static buildHtml(options: PreviewOptions): string {
        const { files, transpiled } = options;

        return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    html { height: 100%; display: flex; align-items: center; justify-content: center; overflow: hidden; }
    /* Shrink-wraps the canvas so p5's .position() stays relative to it, and
       contain stops this white from spreading to the whole frame. */
    body { margin: 0; position: relative; flex: none; background: #fff; contain: layout; }
    canvas { display: block; }
  </style>
</head>
<body>
<script>${SANDBOX_BRIDGE}<\/script>
<script>${p5Source}<\/script>
${SketchScripts.build(files, transpiled)}
</body>
</html>`;
    }

    /** The caller must revoke the URL when it is done with it. */
    static createUrl(options: PreviewOptions): string {
        return URL.createObjectURL(
            new Blob([this.buildHtml(options)], { type: "text/html" })
        );
    }

    /** Transpile without type checking, for previews outside the editor. */
    static async transpile(files: TranspileInput[]): Promise<TranspileResult> {
        const results = await Promise.all(
            files.map(async ({ content, name }) => {
                if (!name.endsWith(".ts") && !MODULE_KEYWORD.test(content)) {
                    return { code: content, name };
                }

                const { code, error, moduleFunctions } =
                    await TypeCheck.transpileFile(content, name);

                return error == null
                    ? { code, moduleFunctions, name }
                    : {
                          code: content,
                          error: SketchErrors.format(error),
                          name,
                      };
            })
        );

        return {
            syntaxErrors: compact(results.map((result) => result.error)),
            transpiled: new Map(
                results.map(({ name, ...file }) => [name, file])
            ),
        };
    }

    static async transpileWithCheck(
        files: TranspileInput[]
    ): Promise<CheckedTranspileResult> {
        const { syntaxErrors, transpiled } = await this.transpile(files);

        if (!isEmpty(syntaxErrors)) {
            return { transpiled, typeErrors: syntaxErrors };
        }

        const semanticErrors = await TypeCheck.checkFiles(files);

        return {
            transpiled,
            typeErrors: semanticErrors.map((error) =>
                SketchErrors.format(error)
            ),
        };
    }
}

export type { TranspileInput };
export { Preview };
