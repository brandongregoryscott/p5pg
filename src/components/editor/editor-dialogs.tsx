import { useNavigate } from "@tanstack/react-router";
import type { EditorProject } from "@/components/editor/use-editor-project";
import type { Command } from "@/lib/types";
import { CommandPalette } from "@/components/ui/command-palette/command-palette";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DataDialog } from "@/components/ui/data-dialog";
import { PromptDialog } from "@/components/ui/prompt-dialog";
import { Autosave } from "@/lib/storage/autosave";
import { ProjectService } from "@/lib/storage/project-service";
import { VersionService } from "@/lib/storage/version-service";
import { VersionTree } from "@/lib/version-tree";
import { useProjectStore } from "@/stores/project-store";

type EditorDialog = "data" | "delete" | "fork" | "note" | "palette" | "rename";

type EditorDialogsProps = {
    commands: Command[];
    current: EditorProject;
    onClose: () => void;
    openDialog: EditorDialog | null;
};

function EditorDialogs(props: EditorDialogsProps) {
    const { commands, current, onClose, openDialog } = props;
    const { activeVersion, activeVersionId, project, versions } = current;
    const navigate = useNavigate();
    const setActiveProject = useProjectStore((state) => state.setActiveProject);
    const setVersions = useProjectStore((state) => state.setVersions);

    const nextVersionName = VersionTree.getNextName(versions);

    const handleDataChange = () => navigate({ to: "/projects" });

    const handleDelete = async () => {
        onClose();
        await Autosave.flush();
        await ProjectService.delete(project.id);
        navigate({ to: "/projects" });
    };

    const handleFork = async (note: string) => {
        onClose();
        await Autosave.flush();

        const { name } = await VersionService.fork(
            project.id,
            activeVersionId,
            nextVersionName,
            note
        );

        navigate({
            params: { projectId: project.id, versionName: name },
            to: "/projects/$projectId/$versionName",
        });
    };

    const handleRename = async (name: string) => {
        onClose();
        await ProjectService.update(project.id, { name });
        setActiveProject({ ...project, name });
    };

    const handleSaveNote = async (note: string) => {
        onClose();
        await VersionService.updateNote(activeVersionId, note);
        setVersions(
            versions.map((version) =>
                version.id === activeVersionId ? { ...version, note } : version
            )
        );
    };

    return (
        <>
            <CommandPalette
                commands={commands}
                onClose={props.onClose}
                open={openDialog === "palette"}
            />
            <DataDialog
                onChange={handleDataChange}
                onClose={props.onClose}
                open={openDialog === "data"}
            />
            <PromptDialog
                allowEmpty={true}
                confirmLabel={`Create ${nextVersionName}`}
                description={`Copies every file into ${nextVersionName}. ${activeVersion?.name ?? "This version"} stays as it is.`}
                label="What are you trying?"
                onCancel={props.onClose}
                onConfirm={handleFork}
                open={openDialog === "fork"}
                placeholder="Optional, e.g. slower, blue"
                title={`Fork ${activeVersion?.name ?? "version"}`}
            />
            <PromptDialog
                allowEmpty={true}
                confirmLabel="Save note"
                initialValue={activeVersion?.note}
                label="Note"
                onCancel={props.onClose}
                onConfirm={handleSaveNote}
                open={openDialog === "note"}
                title={`Note for ${activeVersion?.name ?? "version"}`}
            />
            <PromptDialog
                confirmLabel="Rename"
                initialValue={project.name}
                label="Name"
                onCancel={props.onClose}
                onConfirm={handleRename}
                open={openDialog === "rename"}
                title="Rename sketch"
            />
            <ConfirmDialog
                confirmLabel="Delete sketch"
                message={`All ${versions.length === 1 ? "of its files" : `${versions.length} versions and their files`} will be deleted. This cannot be undone.`}
                onCancel={props.onClose}
                onConfirm={handleDelete}
                open={openDialog === "delete"}
                title={`Delete ${project.name}?`}
            />
        </>
    );
}

export type { EditorDialog };
export { EditorDialogs };
