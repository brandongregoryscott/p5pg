import { describe, it, expect, beforeEach } from "vitest";
import { DEMO_PROJECTS } from "@/lib/seed";
import { SketchFiles } from "@/lib/sketch/sketch-files";
import { DatabaseService } from "@/lib/storage/database-service";
import { FileService } from "@/lib/storage/file-service";
import { ProjectService } from "@/lib/storage/project-service";
import { VersionService } from "@/lib/storage/version-service";

describe("seed data integrity", () => {
    beforeEach(async () => {
        await DatabaseService.clearAllTables();
    });

    it("each demo project has unique, correct content", async () => {
        await DatabaseService.seedProjects(DEMO_PROJECTS);

        const projects = await ProjectService.list();

        expect(projects).toHaveLength(4);

        const contents: Record<string, string> = {};

        for (const project of projects) {
            const versions = await VersionService.list(project.id);

            expect(versions).toHaveLength(1);

            const [version] = versions;

            const files = await FileService.list(version.id);

            expect(files.length).toBeGreaterThanOrEqual(1);

            contents[project.name] = SketchFiles.getEntry(files)?.content ?? "";
        }

        const names = [
            "Bouncing Ball",
            "Particle System",
            "Drawing App",
            "Flocking Simulation",
        ];

        for (const name of names) {
            expect(contents[name]).toBeTruthy();
        }

        for (let outerIdx = 0; outerIdx < names.length; outerIdx++) {
            for (
                let innerIdx = outerIdx + 1;
                innerIdx < names.length;
                innerIdx++
            ) {
                expect(contents[names[outerIdx]]).not.toBe(
                    contents[names[innerIdx]]
                );
            }
        }

        for (const name of names) {
            expect(contents[name]).toContain(name);
        }

        const flockingProject = projects.find(
            (project) => project.name === "Flocking Simulation"
        );

        if (flockingProject == null) {
            throw new Error("Flocking Simulation project not found");
        }

        const [flockingVersion] = await VersionService.list(flockingProject.id);
        const flockingFiles = await FileService.list(flockingVersion.id);

        expect(flockingFiles).toHaveLength(3);
    });

    it("seed demo projects is idempotent — does not duplicate", async () => {
        await DatabaseService.seedProjects(DEMO_PROJECTS);

        const firstCount = (await ProjectService.list()).length;

        expect(firstCount).toBe(4);

        await DatabaseService.seedProjects(DEMO_PROJECTS);

        const secondCount = (await ProjectService.list()).length;

        expect(secondCount).toBe(firstCount);
    });

    it("restore demos re-adds deleted projects by static ID", async () => {
        await DatabaseService.seedProjects(DEMO_PROJECTS);
        expect(await ProjectService.list()).toHaveLength(4);

        await ProjectService.delete("demo-bouncing-ball");

        expect(await ProjectService.list()).toHaveLength(3);

        await DatabaseService.seedProjects(DEMO_PROJECTS);
        expect(await ProjectService.list()).toHaveLength(4);

        const restored = await ProjectService.get("demo-bouncing-ball");

        expect(restored).toBeTruthy();

        if (restored == null) {
            throw new Error("Restored project not found");
        }

        expect(restored.name).toBe("Bouncing Ball");
    });

    it("isDatabaseEmpty returns true on clean db, false after seed", async () => {
        expect(await DatabaseService.isEmpty()).toBe(true);
        await DatabaseService.seedProjects(DEMO_PROJECTS);
        expect(await DatabaseService.isEmpty()).toBe(false);
    });
});
