import { first } from "lodash-es";
import { SketchFiles } from "@/lib/sketch/sketch-files";
import { Autosave } from "@/lib/storage/autosave";
import { FileService } from "@/lib/storage/file-service";
import { useProjectStore } from "@/stores/project-store";

type FileActions = {
    activateFile: (fileName: string) => void;
    changeContent: (fileName: string, content: string) => void;
    createFile: () => Promise<void>;
    deleteFile: (fileId: string) => Promise<void>;
    renameFile: (fileId: string, name: string) => Promise<void>;
};

function useFileActions(projectId: string, versionId: string): FileActions {
    const {
        activeFileId,
        addFile,
        files,
        removeFile,
        setActiveFile,
        updateFile,
    } = useProjectStore();

    const activateFile = (fileName: string) => {
        const file = files.find((other) => other.name === fileName);

        if (file != null && file.id !== activeFileId) {
            setActiveFile(file.id);
        }
    };

    const changeContent = (fileName: string, content: string) => {
        // Monaco also reports a change while a version is loaded into it, when
        // this render's files can be out of date.
        const file = useProjectStore
            .getState()
            .files.find((other) => other.name === fileName);

        if (file == null || file.content === content) {
            return;
        }

        updateFile(file.id, { content });
        Autosave.queue(file.id, content);
    };

    const createFile = async () => {
        const file = await FileService.create(
            projectId,
            versionId,
            SketchFiles.getNextName(files)
        );

        addFile(file);
        setActiveFile(file.id);
    };

    const deleteFile = async (fileId: string) => {
        await FileService.delete(fileId);
        removeFile(fileId);

        if (activeFileId !== fileId) {
            return;
        }

        const next = first(files.filter((file) => file.id !== fileId));

        setActiveFile(next?.id ?? null);
    };

    const renameFile = async (fileId: string, name: string) => {
        await FileService.updateName(fileId, name);
        updateFile(fileId, { name });
    };

    return {
        activateFile,
        changeContent,
        createFile,
        deleteFile,
        renameFile,
    };
}

export { useFileActions };
