import { beforeEach, describe, expect, it } from "vitest";
import { Backup } from "@/lib/storage/backup";
import { DatabaseService } from "@/lib/storage/database-service";
import { ProjectService } from "@/lib/storage/project-service";
import { VersionService } from "@/lib/storage/version-service";

describe("Backup", () => {
    beforeEach(async () => {
        await DatabaseService.clearAllTables();
    });

    it("rejects text that is not a p5pg backup", () => {
        expect(Backup.parse("not json")).toBeNull();
        expect(Backup.parse("null")).toBeNull();
        expect(Backup.parse('{"projects": []}')).toBeNull();
    });

    it("round-trips version notes through a restore", async () => {
        const { project, version } = await ProjectService.create("Test");

        await VersionService.fork(project.id, version.id, "v2", "slower");

        const text = JSON.stringify(await DatabaseService.exportAll());

        await DatabaseService.clearAllTables();

        const snapshot = Backup.parse(text);

        if (snapshot == null) {
            throw new Error("Expected a valid snapshot");
        }

        await DatabaseService.importAll(snapshot);

        const restored = await VersionService.getByName(project.id, "v2");

        expect(restored?.note).toBe("slower");
    });

    it("restores backups made before notes existed", async () => {
        const { project, version } = await ProjectService.create("Old");

        await DatabaseService.importAll(
            Backup.parse(JSON.stringify(await DatabaseService.exportAll())) ?? {
                files: [],
                projects: [],
                versions: [],
            }
        );

        const restored = await VersionService.getByName(project.id, "v1");

        expect(restored?.id).toBe(version.id);
        expect(restored?.note).toBeUndefined();
    });
});
