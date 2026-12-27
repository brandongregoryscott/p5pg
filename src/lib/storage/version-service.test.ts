import { first } from "lodash-es";
import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_SKETCH } from "@/lib/seed";
import { DatabaseService } from "@/lib/storage/database-service";
import { FileService } from "@/lib/storage/file-service";
import { ProjectService } from "@/lib/storage/project-service";
import { VersionService } from "@/lib/storage/version-service";

describe("VersionService", () => {
    beforeEach(async () => {
        await DatabaseService.clearAllTables();
    });

    it("forks a version with all files copied", async () => {
        const { project } = await ProjectService.create("Test", DEFAULT_SKETCH);
        const [{ id: sourceVersionId }] = await VersionService.list(project.id);

        const fork = await VersionService.fork(
            project.id,
            sourceVersionId,
            "v2"
        );

        expect(fork.name).toBe("v2");
        expect(fork.parentVersionId).toBe(sourceVersionId);

        const allVersions = await VersionService.list(project.id);

        expect(allVersions).toHaveLength(2);

        const forkFiles = await FileService.list(fork.id);

        expect(forkFiles).toHaveLength(1);
        expect(first(forkFiles)?.name).toBe("sketch.ts");
    });
});
