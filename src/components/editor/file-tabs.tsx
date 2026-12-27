import { Box, Button } from "@chakra-ui/react";
import { sortBy } from "lodash-es";
import { useState } from "react";
import type { ProjectFile } from "@/lib/types";
import { FileTab } from "@/components/editor/file-tab";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { PromptDialog } from "@/components/ui/prompt-dialog";
import { SketchFiles } from "@/lib/sketch/sketch-files";

type FileTabsProps = {
    activeFileId: null | string;
    files: ProjectFile[];
    onDeleteFile: (fileId: string) => void;
    onNewFile: () => void;
    onRenameFile: (fileId: string, newName: string) => void;
    onSelectFile: (fileId: string) => void;
};

function FileTabs(props: FileTabsProps) {
    const { activeFileId, files, onDeleteFile, onRenameFile } = props;
    const [deleteTarget, setDeleteTarget] = useState<null | ProjectFile>(null);
    const [renameTarget, setRenameTarget] = useState<null | ProjectFile>(null);

    const validateName = (name: string) =>
        SketchFiles.getNameProblem(
            name,
            files.filter((file) => file.id !== renameTarget?.id)
        );

    const handleAskDelete = (file: ProjectFile) => setDeleteTarget(file);

    const handleAskRename = (file: ProjectFile) => setRenameTarget(file);

    const handleCancelDelete = () => setDeleteTarget(null);

    const handleCancelRename = () => setRenameTarget(null);

    const handleDelete = () => {
        if (deleteTarget != null) {
            onDeleteFile(deleteTarget.id);
        }

        setDeleteTarget(null);
    };

    const handleRename = (name: string) => {
        if (renameTarget != null && name !== renameTarget.name) {
            onRenameFile(renameTarget.id, name);
        }

        setRenameTarget(null);
    };

    return (
        <Box
            aria-label="Files"
            borderBottomWidth="1px"
            display="flex"
            flexShrink={0}
            h="42px"
            overflowX="auto"
            role="group"
            scrollbarWidth="none">
            {sortBy(files, "order").map((file) => (
                <FileTab
                    canDelete={files.length > 1}
                    file={file}
                    isActive={file.id === activeFileId}
                    key={file.id}
                    onDelete={handleAskDelete}
                    onRename={handleAskRename}
                    onSelect={props.onSelectFile}
                />
            ))}
            <Button
                aria-label="New file"
                color="fg.muted"
                focusVisibleRing="inside"
                h="100%"
                onClick={props.onNewFile}
                px={3}
                title="New file"
                variant="ghost">
                <Icon name="plus" />
            </Button>

            <ConfirmDialog
                confirmLabel="Delete file"
                message="It will be removed from this version only. Other versions keep their copy."
                onCancel={handleCancelDelete}
                onConfirm={handleDelete}
                open={deleteTarget != null}
                title={`Delete ${deleteTarget?.name ?? "file"}?`}
            />

            <PromptDialog
                confirmLabel="Rename"
                initialValue={renameTarget?.name}
                label="File name"
                onCancel={handleCancelRename}
                onConfirm={handleRename}
                open={renameTarget != null}
                title="Rename file"
                validate={validateName}
            />
        </Box>
    );
}

export { FileTabs };
