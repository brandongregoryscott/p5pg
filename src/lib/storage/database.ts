import type { EntityTable } from "dexie";
import Dexie from "dexie";
import type { Project, ProjectFile, ProjectVersion } from "@/lib/types";

class SketchDatabase extends Dexie {
    files!: EntityTable<ProjectFile, "id">;

    projects!: EntityTable<Project, "id">;

    versions!: EntityTable<ProjectVersion, "id">;

    constructor() {
        super("p5pg");

        this.version(1).stores({
            files: "++id, &[versionId+name], projectId, versionId, isEntry, order",
            projects: "++id, name, createdAt, updatedAt",
            versions:
                "++id, &[projectId+name], projectId, parentVersionId, createdAt",
        });
    }
}

/** For the service classes only. Everything else goes through them. */
const db = new SketchDatabase();

export { db };
