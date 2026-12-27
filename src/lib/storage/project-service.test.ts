import { first } from "lodash-es";
import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_SKETCH } from "@/lib/seed";
import { db } from "@/lib/storage/database";
import { DatabaseService } from "@/lib/storage/database-service";
import { FileService } from "@/lib/storage/file-service";
import { ProjectService } from "@/lib/storage/project-service";
import { VersionService } from "@/lib/storage/version-service";

describe("ProjectService", () => {
    beforeEach(async () => {
        await DatabaseService.clearAllTables();
    });

    it("creates a project with default file and version", async () => {
        const { file, project, version } = await ProjectService.create(
            "My Sketch",
            DEFAULT_SKETCH
        );

        expect(project.name).toBe("My Sketch");
        expect(project.id).toBeTruthy();
        expect(version.projectId).toBe(project.id);
        expect(version.name).toBe("v1");
        expect(version.parentVersionId).toBeNull();
        expect(file.projectId).toBe(project.id);
        expect(file.versionId).toBe(version.id);
        expect(file.name).toBe("sketch.ts");
        expect(file.isEntry).toBe(true);
        expect(file.content).toContain("function setup");
    });

    it("lists projects ordered by updatedAt descending", async () => {
        await ProjectService.create("A", DEFAULT_SKETCH);
        await new Promise((resolve) => setTimeout(resolve, 5));
        await ProjectService.create("B", DEFAULT_SKETCH);

        const projects = await ProjectService.list();

        expect(projects).toHaveLength(2);
        expect(first(projects)?.name).toBe("B");
        expect(projects[1].name).toBe("A");
    });

    it("gets a project by id", async () => {
        const { project } = await ProjectService.create("Test", DEFAULT_SKETCH);
        const found = await ProjectService.get(project.id);

        expect(found).toBeDefined();

        if (found == null) {
            throw new Error("Project not found");
        }

        expect(found.name).toBe("Test");
    });

    it("returns undefined for non-existent project", async () => {
        const found = await ProjectService.get("non-existent-id");

        expect(found).toBeUndefined();
    });

    it("updates a project name", async () => {
        const { project } = await ProjectService.create(
            "Original",
            DEFAULT_SKETCH
        );

        await ProjectService.update(project.id, { name: "Renamed" });

        const updated = await ProjectService.get(project.id);

        if (updated == null) {
            throw new Error("Updated project not found");
        }

        expect(updated.name).toBe("Renamed");
    });

    it("deletes a project and cascades to versions and files", async () => {
        const { file, project } = await ProjectService.create(
            "To Delete",
            DEFAULT_SKETCH
        );

        await ProjectService.delete(project.id);

        expect(await ProjectService.get(project.id)).toBeUndefined();
        expect(await VersionService.list(project.id)).toHaveLength(0);
        expect(await FileService.get(file.id)).toBeUndefined();
    });

    it("moves a project to the top when its code is edited", async () => {
        const { file, project } = await ProjectService.create("Older");

        await ProjectService.create("Newer");
        await db.projects.update(project.id, { updatedAt: 1 });
        expect(first(await ProjectService.list())?.name).toBe("Newer");

        const before = Date.now();

        await FileService.updateContent(file.id, "// edited");

        const edited = await ProjectService.get(project.id);

        expect(edited?.updatedAt).toBeGreaterThanOrEqual(before);
    });

    it("summarises each project with its latest version's files", async () => {
        const { file, project, version } = await ProjectService.create("Test");

        await db.versions.update(version.id, { createdAt: 1 });

        const fork = await VersionService.fork(
            project.id,
            version.id,
            "v2",
            "tighter"
        );

        await FileService.updateContent(file.id, "// only in v1");

        const [summary] = await ProjectService.listSummaries();

        expect(summary.versionCount).toBe(2);
        expect(summary.latestVersion.note).toBe("tighter");
        expect(summary.latestFiles.map((item) => item.versionId)).toEqual([
            fork.id,
        ]);
    });
});
