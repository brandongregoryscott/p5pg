import { useNavigate } from "@tanstack/react-router";
import type { EditorDialog } from "@/components/editor/editor-dialogs";
import type { EditorProject } from "@/components/editor/use-editor-project";
import type { Command, Project } from "@/lib/types";
import { Shortcuts } from "@/lib/shortcuts";
import { useColorModeStore } from "@/stores/color-mode-store";
import { useUIStore } from "@/stores/ui-store";

type UseEditorCommandsOptions = {
    allProjects: Project[];
    current: EditorProject;
    onExport: () => void;
    onNewFile: () => void;
    onOpenDialog: (dialog: EditorDialog) => void;
    onRestart: () => void;
    onSwitchVersion: (versionId: string) => void;
};

function useEditorCommands(options: UseEditorCommandsOptions): Command[] {
    const {
        allProjects,
        current,
        onExport,
        onNewFile,
        onOpenDialog,
        onRestart,
        onSwitchVersion,
    } = options;
    const navigate = useNavigate();
    const canvasOnly = useUIStore((state) => state.canvasOnly);
    const gridVisible = useUIStore((state) => state.gridVisible);
    const paused = useUIStore((state) => state.paused);
    const toggleCanvasOnly = useUIStore((state) => state.toggleCanvasOnly);
    const toggleConsole = useUIStore((state) => state.toggleConsole);
    const toggleGrid = useUIStore((state) => state.toggleGrid);
    const togglePaused = useUIStore((state) => state.togglePaused);
    const toggleColorMode = useColorModeStore((state) => state.toggleColorMode);

    const versionName = current.activeVersion?.name ?? "version";

    return [
        {
            hint: Shortcuts.getLabel("."),
            id: "pause",
            label: paused ? "Play sketch" : "Pause sketch",
            onRun: togglePaused,
        },
        {
            hint: Shortcuts.getLabel("enter"),
            id: "restart",
            label: "Restart sketch",
            onRun: onRestart,
        },
        {
            hint: Shortcuts.getLabel("b"),
            id: "canvas",
            label: canvasOnly ? "Show code" : "Canvas only",
            onRun: toggleCanvasOnly,
        },
        {
            hint: Shortcuts.getLabel("'"),
            id: "grid",
            label: gridVisible ? "Hide grid" : "Show grid",
            onRun: toggleGrid,
        },
        {
            hint: Shortcuts.getLabel("j"),
            id: "console",
            label: "Toggle console",
            onRun: toggleConsole,
        },
        {
            id: "fork",
            label: `Fork ${versionName}`,
            onRun: () => onOpenDialog("fork"),
        },
        {
            id: "note",
            label: `Edit note for ${versionName}`,
            onRun: () => onOpenDialog("note"),
        },
        { id: "file", label: "New file", onRun: onNewFile },
        { id: "export", label: "Export zip", onRun: onExport },
        {
            id: "rename",
            label: "Rename sketch",
            onRun: () => onOpenDialog("rename"),
        },
        {
            id: "data",
            label: "Back up or restore",
            onRun: () => onOpenDialog("data"),
        },
        {
            id: "mode",
            label: "Switch light or dark",
            onRun: toggleColorMode,
        },
        {
            id: "index",
            label: "All sketches",
            onRun: () => navigate({ to: "/projects" }),
        },
        ...current.versions
            .filter((version) => version.id !== current.activeVersionId)
            .map((version) => ({
                hint: version.note,
                id: version.id,
                label: `Switch to ${version.name}`,
                onRun: () => onSwitchVersion(version.id),
            })),
        ...allProjects
            .filter((other) => other.id !== current.project.id)
            .map((other) => ({
                id: other.id,
                label: `Open ${other.name}`,
                onRun: () =>
                    navigate({
                        params: { projectId: other.id },
                        to: "/projects/$projectId",
                    }),
            })),
    ];
}

export { useEditorCommands };
