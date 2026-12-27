import { compact, first } from "lodash-es";
import type { Project, ProjectVersion, ProjectFile } from "@/lib/types";
import { db } from "@/lib/storage/database";
import { FileService } from "@/lib/storage/file-service";
import { VersionService } from "@/lib/storage/version-service";
import { Utils } from "@/lib/utils";

type ProjectSummary = {
    latestFiles: ProjectFile[];
    latestVersion: ProjectVersion;
    project: Project;
    versionCount: number;
};

class ProjectService {
    static async create(
        name: string,
        defaultContent: string = ""
    ): Promise<{
        file: ProjectFile;
        project: Project;
        version: ProjectVersion;
    }> {
        const now = Date.now();
        const projectId = Utils.generateId();
        const versionId = Utils.generateId();
        const fileId = Utils.generateId();

        const project: Project = {
            createdAt: now,
            id: projectId,
            name,
            updatedAt: now,
        };

        const version: ProjectVersion = {
            createdAt: now,
            id: versionId,
            name: "v1",
            parentVersionId: null,
            projectId,
        };

        const file: ProjectFile = {
            content: defaultContent,
            id: fileId,
            isEntry: true,
            name: "sketch.ts",
            order: 0,
            projectId,
            versionId,
        };

        await db.transaction(
            "rw",
            db.projects,
            db.versions,
            db.files,
            async () => {
                await db.projects.add(project);
                await db.versions.add(version);
                await db.files.add(file);
            }
        );

        return { file, project, version };
    }

    static async delete(id: string): Promise<void> {
        await db.transaction(
            "rw",
            db.projects,
            db.versions,
            db.files,
            async () => {
                await db.files.where("projectId").equals(id).delete();
                await db.versions.where("projectId").equals(id).delete();
                await db.projects.delete(id);
            }
        );
    }

    static async get(id: string): Promise<Project | undefined> {
        return db.projects.get(id);
    }

    static async list(): Promise<Project[]> {
        return db.projects.orderBy("updatedAt").reverse().toArray();
    }

    static async listSummaries(): Promise<ProjectSummary[]> {
        const projects = await this.list();
        const summaries = await Promise.all(
            projects.map(async (project) => {
                const versions = await VersionService.list(project.id);
                const latestVersion = first(versions);

                if (latestVersion == null) {
                    return null;
                }

                return {
                    latestFiles: await FileService.list(latestVersion.id),
                    latestVersion,
                    project,
                    versionCount: versions.length,
                };
            })
        );

        return compact(summaries);
    }

    static async update(
        id: string,
        updates: Partial<Pick<Project, "name" | "updatedAt">>
    ): Promise<void> {
        await db.projects.update(id, { ...updates, updatedAt: Date.now() });
    }
}

export type { ProjectSummary };
export { ProjectService };
