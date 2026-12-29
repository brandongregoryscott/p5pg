import type { Project, ProjectVersion, ProjectFile } from "@/lib/types";
import { db } from "@/lib/storage/database";
import { Utils } from "@/lib/utils";

type SeedDemo = {
    files: SeedDemoFile[];
    id: string;
    name: string;
};

type SeedDemoFile = {
    content: string;
    isEntry?: boolean;
    name: string;
};

type DatabaseSnapshot = {
    files: ProjectFile[];
    projects: Project[];
    versions: ProjectVersion[];
};

const SEEDED_KEY = "p5pg-seeded";

class DatabaseService {
    static async clear(): Promise<void> {
        await db.delete();
        await db.open();
    }

    static async clearAllTables(): Promise<void> {
        await db.files.clear();
        await db.versions.clear();
        await db.projects.clear();
    }

    static async exportAll(): Promise<DatabaseSnapshot> {
        const [projects, versions, files] = await Promise.all([
            db.projects.toArray(),
            db.versions.toArray(),
            db.files.toArray(),
        ]);

        return { files, projects, versions };
    }

    /** Replaces all existing data. */
    static async importAll(snapshot: DatabaseSnapshot): Promise<void> {
        await db.transaction(
            "rw",
            db.projects,
            db.versions,
            db.files,
            async () => {
                await this.clearAllTables();
                await db.projects.bulkAdd(snapshot.projects);
                await db.versions.bulkAdd(snapshot.versions);
                await db.files.bulkAdd(snapshot.files);
            }
        );
    }

    static async isEmpty(): Promise<boolean> {
        const count = await db.projects.count();

        return count === 0;
    }

    /** Seed the demos once, so clearing the database leaves it clear. */
    static async seedOnFirstRun(demos: SeedDemo[]): Promise<void> {
        if (localStorage.getItem(SEEDED_KEY) != null) {
            return;
        }

        if (await this.isEmpty()) {
            await this.seedProjects(demos);
        }

        localStorage.setItem(SEEDED_KEY, "true");
    }

    static async seedProjects(demos: SeedDemo[]): Promise<void> {
        const now = Date.now();

        await db.transaction(
            "rw",
            db.projects,
            db.versions,
            db.files,
            async () => {
                for (const demo of demos) {
                    const existing = await db.projects.get(demo.id);

                    if (existing != null) {
                        continue;
                    }

                    const versionId = Utils.generateId();

                    await db.projects.add({
                        createdAt: now,
                        id: demo.id,
                        name: demo.name,
                        updatedAt: now,
                    });

                    await db.versions.add({
                        createdAt: now,
                        id: versionId,
                        name: "v1",
                        parentVersionId: null,
                        projectId: demo.id,
                    });

                    const files: ProjectFile[] = demo.files.map(
                        (file, idx) => ({
                            content: file.content,
                            id: Utils.generateId(),
                            isEntry: file.isEntry ?? false,
                            name: file.name,
                            order: idx,
                            projectId: demo.id,
                            versionId,
                        })
                    );

                    await db.files.bulkAdd(files);
                }
            }
        );
    }
}

export type { DatabaseSnapshot, SeedDemo, SeedDemoFile };
export { DatabaseService };
