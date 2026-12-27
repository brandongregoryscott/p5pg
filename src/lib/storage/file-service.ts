import type { ProjectFile } from "@/lib/types";
import { db } from "@/lib/storage/database";
import { Utils } from "@/lib/utils";

class FileService {
    static async create(
        projectId: string,
        versionId: string,
        name: string,
        content: string = ""
    ): Promise<ProjectFile> {
        const files = await db.files
            .where("versionId")
            .equals(versionId)
            .sortBy("order");
        const maxOrder = files.reduce(
            (max, file) => Math.max(max, file.order),
            -1
        );

        const file: ProjectFile = {
            content,
            id: Utils.generateId(),
            isEntry: false,
            name,
            order: maxOrder + 1,
            projectId,
            versionId,
        };

        await db.files.add(file);
        await db.projects.update(projectId, { updatedAt: Date.now() });

        return file;
    }

    static async delete(id: string): Promise<void> {
        await db.files.delete(id);
    }

    static async get(id: string): Promise<ProjectFile | undefined> {
        return db.files.get(id);
    }

    static async list(versionId: string): Promise<ProjectFile[]> {
        return db.files.where("versionId").equals(versionId).sortBy("order");
    }

    static async updateContent(id: string, content: string): Promise<void> {
        const file = await db.files.get(id);

        if (file == null) {
            return;
        }

        await db.files.update(id, { content });
        await db.projects.update(file.projectId, { updatedAt: Date.now() });
    }

    static async updateName(id: string, name: string): Promise<void> {
        await db.files.update(id, { name });
    }
}

export { FileService };
