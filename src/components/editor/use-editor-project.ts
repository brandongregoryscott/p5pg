import { useEffect } from "react";
import type { Project, ProjectFile, ProjectVersion } from "@/lib/types";
import { SketchFiles } from "@/lib/sketch/sketch-files";
import { Autosave } from "@/lib/storage/autosave";
import { useProjectStore } from "@/stores/project-store";

type LoadedProject = {
    activeVersionId: string;
    files: ProjectFile[];
    project: Project;
    versions: ProjectVersion[];
};

type EditorProject = {
    activeFileName: null | string;
    activeVersion: ProjectVersion | undefined;
} & LoadedProject;

function useEditorProject(loaded: LoadedProject): EditorProject {
    const { activeVersionId, files, project, versions } = loaded;
    const store = useProjectStore();
    const { hydrateProject } = store;

    useEffect(() => {
        hydrateProject({
            activeFileId: SketchFiles.getEntry(files)?.id ?? null,
            activeVersionId,
            files,
            project,
            versions,
        });
    }, [activeVersionId, files, hydrateProject, project, versions]);

    // Closing the tab can beat the autosave delay.
    useEffect(() => {
        const handleHide = () => {
            void Autosave.flush();
        };

        window.addEventListener("pagehide", handleHide);

        return () => {
            window.removeEventListener("pagehide", handleHide);
            handleHide();
        };
    }, []);

    // Until the store catches up with a newly loaded version it still holds
    // the previous one, which must not be run or shown.
    const isHydrated = store.activeVersionId === activeVersionId;
    const current: LoadedProject = isHydrated
        ? {
              activeVersionId,
              files: store.files,
              project: store.activeProject ?? project,
              versions: store.versions,
          }
        : loaded;

    return {
        ...current,
        activeFileName:
            current.files.find((file) => file.id === store.activeFileId)
                ?.name ?? null,
        activeVersion: current.versions.find(
            (version) => version.id === activeVersionId
        ),
    };
}

export type { EditorProject, LoadedProject };
export { useEditorProject };
