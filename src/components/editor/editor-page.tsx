import { Box } from "@chakra-ui/react";
import { useNavigate } from "@tanstack/react-router";
import { Allotment } from "allotment";
import "allotment/dist/style.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { EditorDialog } from "@/components/editor/editor-dialogs";
import type { LoadedProject } from "@/components/editor/use-editor-project";
import type { EditorHandle } from "@/components/editor/use-monaco-editor";
import type { SandboxHandle } from "@/components/preview/sandbox";
import type { ErrorLocation } from "@/lib/sketch/sketch-errors";
import type { Project } from "@/lib/types";
import { ConsolePanel } from "@/components/console/console-panel";
import { EditorDialogs } from "@/components/editor/editor-dialogs";
import { ErrorStrip } from "@/components/editor/error-strip";
import { FileTabs } from "@/components/editor/file-tabs";
import { MonacoEditor } from "@/components/editor/monaco-editor";
import { Toolbar } from "@/components/editor/toolbar";
import { useEditorCommands } from "@/components/editor/use-editor-commands";
import { useEditorProject } from "@/components/editor/use-editor-project";
import { useFileActions } from "@/components/editor/use-file-actions";
import { VersionBranch } from "@/components/editor/version-branch";
import { PreviewPanel } from "@/components/preview/preview-panel";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { Export } from "@/lib/sketch/export";
import { SketchFiles } from "@/lib/sketch/sketch-files";
import { Autosave } from "@/lib/storage/autosave";
import { ProjectService } from "@/lib/storage/project-service";
import { useProjectStore } from "@/stores/project-store";
import { useUIStore } from "@/stores/ui-store";

type EditorPageProps = LoadedProject;

function EditorPage(props: EditorPageProps) {
    const current = useEditorProject(props);
    const { activeFileName, activeVersionId, files, project, versions } =
        current;
    const navigate = useNavigate();
    const activeFileId = useProjectStore((state) => state.activeFileId);
    const setActiveFile = useProjectStore((state) => state.setActiveFile);
    const canvasOnly = useUIStore((state) => state.canvasOnly);
    const consoleVisible = useUIStore((state) => state.consoleVisible);
    const resetUI = useUIStore((state) => state.reset);
    const showCode = useUIStore((state) => state.showCode);
    const toggleCanvasOnly = useUIStore((state) => state.toggleCanvasOnly);
    const toggleConsole = useUIStore((state) => state.toggleConsole);
    const toggleGrid = useUIStore((state) => state.toggleGrid);
    const togglePaused = useUIStore((state) => state.togglePaused);
    const editorRef = useRef<EditorHandle>(null);
    const sandboxRef = useRef<SandboxHandle>(null);
    const [openDialog, setOpenDialog] = useState<EditorDialog | null>(null);
    const [allProjects, setAllProjects] = useState<Project[]>([]);

    useEffect(() => resetUI(), [project.id, resetUI]);

    const {
        activateFile: handleActiveFileChange,
        changeContent: handleContentChange,
        createFile: handleNewFile,
        deleteFile: handleDeleteFile,
        renameFile: handleRenameFile,
    } = useFileActions(project.id, activeVersionId);

    const handleSwitchVersion = (versionId: string) => {
        const version = versions.find((other) => other.id === versionId);

        if (version == null) {
            return;
        }

        navigate({
            params: { projectId: project.id, versionName: version.name },
            to: "/projects/$projectId/$versionName",
        });
    };

    const handleExport = () => Export.downloadZip(files, project.name);

    const handleRestart = () => {
        void sandboxRef.current?.refreshPreview();
    };

    const handleGoToError = (location: ErrorLocation) => {
        // The editor can't take focus until its pane is showing.
        flushSync(showCode);
        editorRef.current?.reveal(location);
    };

    const handleSelectFile = (fileId: string) => {
        const file = files.find((other) => other.id === fileId);

        if (file == null) {
            return;
        }

        setActiveFile(fileId);
        // Also leaves a p5 declaration file, which never becomes the active one.
        editorRef.current?.openFile(file.name);
    };

    const handleOpenPalette = async () => {
        setAllProjects(await ProjectService.list());
        setOpenDialog("palette");
    };

    const handleCloseDialog = () => setOpenDialog(null);

    const handleOpenDialog = (dialog: EditorDialog) => setOpenDialog(dialog);

    const handleEditNote = () => setOpenDialog("note");

    const handleFork = () => setOpenDialog("fork");

    const handleShortcut = useKeyboardShortcuts({
        ".": togglePaused,
        "'": toggleGrid,
        b: toggleCanvasOnly,
        enter: handleRestart,
        escape: showCode,
        j: toggleConsole,
        p: handleOpenPalette,
        // Edits save themselves; this only skips the wait.
        s: () => {
            void Autosave.flush();
        },
    });

    const commands = useEditorCommands({
        allProjects,
        current,
        onExport: handleExport,
        onNewFile: handleNewFile,
        onOpenDialog: setOpenDialog,
        onRestart: handleRestart,
        onSwitchVersion: handleSwitchVersion,
    });

    const editorFiles = useMemo(
        () =>
            files.map((file) => ({
                content: file.content,
                language: SketchFiles.getLanguage(file.name),
                name: file.name,
            })),
        [files]
    );

    return (
        <Box display="flex" flexDirection="column" h="100vh" overflow="hidden">
            <Toolbar
                onExport={handleExport}
                onOpenDialog={handleOpenDialog}
                onRestart={handleRestart}
                projectName={project.name}
            />

            <Box flex={1} minH={0}>
                {/* Panes are hidden, never unmounted: remounting the sandbox
                    would restart the sketch. */}
                <Allotment separator={!canvasOnly}>
                    <Allotment.Pane minSize={280} visible={!canvasOnly}>
                        <Box
                            display="flex"
                            flexDirection="column"
                            h="100%"
                            inert={canvasOnly}>
                            <FileTabs
                                activeFileId={activeFileId}
                                files={files}
                                onDeleteFile={handleDeleteFile}
                                onNewFile={handleNewFile}
                                onRenameFile={handleRenameFile}
                                onSelectFile={handleSelectFile}
                            />
                            <Box flex={1} minH={0}>
                                <Allotment vertical={true}>
                                    <Allotment.Pane minSize={120}>
                                        <Box
                                            display="flex"
                                            flexDirection="column"
                                            h="100%">
                                            <Box flex={1} minH={0}>
                                                <MonacoEditor
                                                    activeFileName={
                                                        activeFileName
                                                    }
                                                    files={editorFiles}
                                                    onActiveFileChange={
                                                        handleActiveFileChange
                                                    }
                                                    onChange={
                                                        handleContentChange
                                                    }
                                                    ref={editorRef}
                                                />
                                            </Box>
                                            {!canvasOnly && (
                                                <ErrorStrip
                                                    onGoToError={
                                                        handleGoToError
                                                    }
                                                />
                                            )}
                                        </Box>
                                    </Allotment.Pane>
                                    <Allotment.Pane
                                        minSize={90}
                                        preferredSize={190}
                                        visible={consoleVisible}>
                                        <Box h="100%" inert={!consoleVisible}>
                                            <ConsolePanel />
                                        </Box>
                                    </Allotment.Pane>
                                </Allotment>
                            </Box>
                        </Box>
                    </Allotment.Pane>

                    <Allotment.Pane minSize={280} preferredSize="44%">
                        <Box display="flex" flexDirection="column" h="100%">
                            <PreviewPanel
                                files={files}
                                onShortcut={handleShortcut}
                                sandboxRef={sandboxRef}
                            />
                            {canvasOnly ? (
                                <ErrorStrip onGoToError={handleGoToError} />
                            ) : (
                                <VersionBranch
                                    activeVersionId={activeVersionId}
                                    onEditNote={handleEditNote}
                                    onFork={handleFork}
                                    onSwitchVersion={handleSwitchVersion}
                                    versions={versions}
                                />
                            )}
                        </Box>
                    </Allotment.Pane>
                </Allotment>
            </Box>

            <EditorDialogs
                commands={commands}
                current={current}
                onClose={handleCloseDialog}
                openDialog={openDialog}
            />
        </Box>
    );
}

export { EditorPage };
