import { beforeEach, describe, expect, it } from "vitest";
import { Autosave } from "@/lib/storage/autosave";
import { DatabaseService } from "@/lib/storage/database-service";
import { FileService } from "@/lib/storage/file-service";
import { ProjectService } from "@/lib/storage/project-service";
import { useUIStore } from "@/stores/ui-store";

describe("Autosave", () => {
    beforeEach(async () => {
        await DatabaseService.clearAllTables();
    });

    it("keeps edits to two files made in quick succession", async () => {
        const { file, project, version } = await ProjectService.create("Test");
        const other = await FileService.create(
            project.id,
            version.id,
            "other.ts"
        );

        Autosave.queue(file.id, "first");
        Autosave.queue(other.id, "second");
        await Autosave.flush();

        expect((await FileService.get(file.id))?.content).toBe("first");
        expect((await FileService.get(other.id))?.content).toBe("second");
    });

    it("waits for a write already in progress", async () => {
        const { file } = await ProjectService.create("Test");

        Autosave.queue(file.id, "typed");
        void Autosave.flush();
        await Autosave.flush();
        expect((await FileService.get(file.id))?.content).toBe("typed");
    });

    it("reports saving until the write lands", async () => {
        const { file } = await ProjectService.create("Test");

        Autosave.queue(file.id, "typed");
        expect(useUIStore.getState().saveStatus).toBe("saving");
        await Autosave.flush();
        expect(useUIStore.getState().saveStatus).toBe("saved");
    });
});
