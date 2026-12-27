import { Box, chakra } from "@chakra-ui/react";
import type { ProjectFile } from "@/lib/types";
import { Icon } from "@/components/ui/icon";

type FileTabProps = {
    canDelete: boolean;
    file: ProjectFile;
    isActive: boolean;
    onDelete: (file: ProjectFile) => void;
    onRename: (file: ProjectFile) => void;
    onSelect: (fileId: string) => void;
};

function FileTab(props: FileTabProps) {
    const { canDelete, file, isActive, onDelete, onRename, onSelect } = props;

    const handleDelete = () => onDelete(file);

    const handleRename = () => onRename(file);

    const handleSelect = () => onSelect(file.id);

    return (
        <Box
            alignItems="stretch"
            borderRightWidth="1px"
            boxShadow={
                isActive
                    ? "inset 0 -4px var(--chakra-colors-accent-solid)"
                    : undefined
            }
            className="group"
            color={isActive ? "fg" : "fg.muted"}
            display="flex"
            flexShrink={0}>
            <chakra.button
                _hover={{ color: "fg" }}
                aria-current={isActive}
                cursor="pointer"
                focusVisibleRing="inside"
                fontWeight={isActive ? "semibold" : "normal"}
                onClick={handleSelect}
                onDoubleClick={handleRename}
                pl={3.5}
                pr={canDelete ? 1 : 3.5}
                title="Double-click to rename"
                type="button">
                {file.name}
            </chakra.button>
            {canDelete && (
                <chakra.button
                    _focusVisible={{ opacity: 1 }}
                    _groupHover={{ opacity: 0.7 }}
                    _hover={{ opacity: "1 !important" }}
                    aria-label={`Delete ${file.name}`}
                    cursor="pointer"
                    focusVisibleRing="inside"
                    onClick={handleDelete}
                    opacity={isActive ? 0.7 : 0}
                    px={1.5}
                    type="button">
                    <Icon name="close" size="12px" />
                </chakra.button>
            )}
        </Box>
    );
}

export { FileTab };
