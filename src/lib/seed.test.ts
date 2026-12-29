import { map, sortBy } from "lodash-es";
import { describe, it, expect, beforeEach } from "vitest";
import { DEMO_PROJECTS } from "@/lib/seed";
import { Preview } from "@/lib/sketch/preview";
import { SketchFiles } from "@/lib/sketch/sketch-files";
import { DatabaseService } from "@/lib/storage/database-service";
import { FileService } from "@/lib/storage/file-service";
import { ProjectService } from "@/lib/storage/project-service";
import { VersionService } from "@/lib/storage/version-service";

const [FIRST_DEMO] = DEMO_PROJECTS;

describe("seed data integrity", () => {
    beforeEach(async () => {
        await DatabaseService.clearAllTables();
    });

    it("has a unique ID and name for each demo", () => {
        expect(new Set(map(DEMO_PROJECTS, "id")).size).toBe(
            DEMO_PROJECTS.length
        );
        expect(new Set(map(DEMO_PROJECTS, "name")).size).toBe(
            DEMO_PROJECTS.length
        );
    });

    // Loading the compiler and its libraries can be slow on CI.
    it.each(DEMO_PROJECTS)(
        "$name has no type errors",
        async (demo) => {
            const { typeErrors } = await Preview.transpileWithCheck(demo.files);

            expect(typeErrors).toEqual([]);
        },
        30_000
    );

    it("seeds every demo with one version and all its files", async () => {
        await DatabaseService.seedProjects(DEMO_PROJECTS);

        expect(await ProjectService.list()).toHaveLength(DEMO_PROJECTS.length);

        for (const demo of DEMO_PROJECTS) {
            const [version, ...others] = await VersionService.list(demo.id);

            expect(others).toEqual([]);

            const files = await FileService.list(version.id);

            expect(sortBy(map(files, "name"))).toEqual(
                sortBy(map(demo.files, "name"))
            );
            expect(SketchFiles.getEntry(files)?.name).toBe("sketch.ts");
        }
    });

    it("seed demo projects is idempotent — does not duplicate", async () => {
        await DatabaseService.seedProjects(DEMO_PROJECTS);
        await DatabaseService.seedProjects(DEMO_PROJECTS);

        expect(await ProjectService.list()).toHaveLength(DEMO_PROJECTS.length);
    });

    it("restore demos re-adds deleted projects by static ID", async () => {
        await DatabaseService.seedProjects(DEMO_PROJECTS);
        await ProjectService.delete(FIRST_DEMO.id);

        expect(await ProjectService.list()).toHaveLength(
            DEMO_PROJECTS.length - 1
        );

        await DatabaseService.seedProjects(DEMO_PROJECTS);

        const restored = await ProjectService.get(FIRST_DEMO.id);

        expect(restored?.name).toBe(FIRST_DEMO.name);
    });

    it("isDatabaseEmpty returns true on clean db, false after seed", async () => {
        expect(await DatabaseService.isEmpty()).toBe(true);
        await DatabaseService.seedProjects(DEMO_PROJECTS);
        expect(await DatabaseService.isEmpty()).toBe(false);
    });
});
