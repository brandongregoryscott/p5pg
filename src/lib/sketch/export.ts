import { escape } from "lodash-es";
import type { ProjectFile } from "@/lib/types";
import { p5License, p5Source } from "@/lib/p5/p5-source";
import { Preview } from "@/lib/sketch/preview";
import { EXPORTED_NAMES } from "@/lib/sketch/sketch-files";
import { SketchScripts } from "@/lib/sketch/sketch-scripts";

class Export {
    static download(blob: Blob, filename: string): void {
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");

        anchor.href = url;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }

    static async downloadZip(
        files: ProjectFile[],
        projectName: string
    ): Promise<void> {
        const name = projectName.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase();

        this.download(await this.toZip(files, projectName), `${name}.zip`);
    }

    static async toZip(
        files: ProjectFile[],
        projectName: string
    ): Promise<Blob> {
        const JSZip = (await import("jszip")).default;
        const zip = new JSZip();

        const { transpiled } = await Preview.transpile(files);

        const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escape(projectName)} — exported from p5pg</title>
  <style>
    body { margin: 0; display: flex; justify-content: center; align-items: center; min-height: 100vh; background: #f5f5f5; }
    canvas { display: block; }
  </style>
</head>
<body>
<script src="${EXPORTED_NAMES.p5}"><\/script>
${SketchScripts.build(files, transpiled)}
</body>
</html>`;

        zip.file(EXPORTED_NAMES.page, html);
        zip.file(EXPORTED_NAMES.p5, p5Source);
        zip.file(EXPORTED_NAMES.p5License, p5License);

        for (const file of files) {
            zip.file(file.name, file.content);
        }

        return zip.generateAsync({ type: "blob" });
    }
}

export { Export };
