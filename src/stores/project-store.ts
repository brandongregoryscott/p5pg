import { create } from "zustand";
import type { Project, ProjectFile, ProjectVersion } from "@/lib/types";

type ProjectState = {
    activeFileId: null | string;
    activeProject: null | Project;
    activeVersionId: null | string;
    files: ProjectFile[];
    versions: ProjectVersion[];
};

type HydrateOptions = {
    activeFileId: null | string;
    activeVersionId: string;
    files: ProjectFile[];
    project: Project;
    versions: ProjectVersion[];
};

type ProjectActions = {
    addFile: (file: ProjectFile) => void;
    hydrateProject: (options: HydrateOptions) => void;
    removeFile: (fileId: string) => void;
    setActiveFile: (fileId: null | string) => void;
    setActiveProject: (project: Project) => void;
    setVersions: (versions: ProjectVersion[]) => void;
    updateFile: (
        fileId: string,
        changes: Partial<Pick<ProjectFile, "content" | "name">>
    ) => void;
};

type ProjectStore = ProjectActions & ProjectState;

const initialProjectState: ProjectState = {
    activeFileId: null,
    activeProject: null,
    activeVersionId: null,
    files: [],
    versions: [],
};

const useProjectStore = create<ProjectStore>((set) => ({
    ...initialProjectState,

    addFile: (file) => set((state) => ({ files: [...state.files, file] })),
    hydrateProject: (parameter) => {
        const { project, ...rest } = parameter;

        return set({ ...rest, activeProject: project });
    },
    removeFile: (fileId) =>
        set((state) => ({
            files: state.files.filter((file) => file.id !== fileId),
        })),
    setActiveFile: (fileId) => set({ activeFileId: fileId }),
    setActiveProject: (project) => set({ activeProject: project }),
    setVersions: (versions) => set({ versions }),
    updateFile: (fileId, changes) =>
        set((state) => ({
            files: state.files.map((file) =>
                file.id === fileId ? { ...file, ...changes } : file
            ),
        })),
}));

export { useProjectStore };
