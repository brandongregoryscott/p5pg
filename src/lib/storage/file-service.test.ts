import { first } from "lodash-es";
import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_SKETCH } from "@/lib/seed";
import { DatabaseService } from "@/lib/storage/database-service";
import { FileService } from "@/lib/storage/file-service";
import { ProjectService } from "@/lib/storage/project-service";

describe("FileService", () => {
    let projectId: string;
    let versionId: string;

    beforeEach(async () => {
        await DatabaseService.clearAllTables();

        const { project, version } = await ProjectService.create(
            "Test",
            DEFAULT_SKETCH
        );

        projectId = project.id;
        versionId = version.id;
    });

    it("lists files for a version", async () => {
        const files = await FileService.list(versionId);

        expect(files).toHaveLength(1);
        expect(first(files)?.name).toBe("sketch.ts");
    });

    it("creates a new file with auto-incremented order", async () => {
        const file = await FileService.create(projectId, versionId, "utils.js");

        expect(file.name).toBe("utils.js");
        expect(file.order).toBe(1);
        expect(file.isEntry).toBe(false);
    });

    it("updates file content", async () => {
        const [file] = await FileService.list(versionId);

        await FileService.updateContent(file.id, "new content here");

        const updated = await FileService.get(file.id);

        if (updated == null) {
            throw new Error("Updated file not found");
        }

        expect(updated.content).toBe("new content here");
    });

    it("updates file name", async () => {
        const [file] = await FileService.list(versionId);

        await FileService.updateName(file.id, "main.js");

        const updated = await FileService.get(file.id);

        if (updated == null) {
            throw new Error("Updated file not found");
        }

        expect(updated.name).toBe("main.js");
    });
});
