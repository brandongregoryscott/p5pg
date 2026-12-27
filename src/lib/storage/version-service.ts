import { orderBy } from "lodash-es";
import type { ProjectVersion, ProjectFile } from "@/lib/types";
import { db } from "@/lib/storage/database";
import { FileService } from "@/lib/storage/file-service";
import { Utils } from "@/lib/utils";

class VersionService {
    static async fork(
        projectId: string,
        sourceVersionId: string,
        newVersionName: string,
        note: string = ""
    ): Promise<ProjectVersion> {
        const newVersion: ProjectVersion = {
            createdAt: Date.now(),
            id: Utils.generateId(),
            name: newVersionName,
            note,
            parentVersionId: sourceVersionId,
            projectId,
        };

        await db.versions.add(newVersion);
        await db.projects.update(projectId, { updatedAt: Date.now() });

        const sourceFiles = await FileService.list(sourceVersionId);
        const newFiles: ProjectFile[] = sourceFiles.map((file) => ({
            ...file,
            id: Utils.generateId(),
            versionId: newVersion.id,
        }));

        await db.files.bulkAdd(newFiles);

        return newVersion;
    }

    static async getByName(
        projectId: string,
        name: string
    ): Promise<ProjectVersion | undefined> {
        return db.versions.get({ name, projectId });
    }

    static async list(projectId: string): Promise<ProjectVersion[]> {
        const versions = await db.versions
            .where("projectId")
            .equals(projectId)
            .toArray();

        return orderBy(versions, ["createdAt"], ["desc"]);
    }

    static async updateNote(id: string, note: string): Promise<void> {
        await db.versions.update(id, { note });
    }
}

export { VersionService };
