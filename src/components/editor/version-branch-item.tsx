import type { Ref } from "react";
import { chakra, Text } from "@chakra-ui/react";
import { isEmpty } from "lodash-es";
import type { ProjectVersion } from "@/lib/types";

type VersionBranchItemProps = {
    isActive: boolean;
    onEditNote: () => void;
    onSwitchVersion: (versionId: string) => void;
    parentName?: string;
    ref?: Ref<HTMLButtonElement>;
    version: ProjectVersion;
    width: number;
};

function VersionBranchItem(props: VersionBranchItemProps) {
    const {
        isActive,
        onEditNote,
        onSwitchVersion,
        parentName,
        ref,
        version,
        width,
    } = props;
    const note = version.note ?? "";
    // Keeps the row's height when there is nothing to say.
    const emptyNote = isActive ? "Add a note" : "\u00a0";
    const noteTitle = isEmpty(note) ? undefined : note;

    const handleClick = () =>
        isActive ? onEditNote() : onSwitchVersion(version.id);

    return (
        <chakra.button
            _hover={{ "& b": { textDecoration: "underline" } }}
            aria-current={isActive}
            color={isActive ? "accent.fg" : "fg"}
            cursor="pointer"
            display="grid"
            flexShrink={0}
            focusVisibleRing="inside"
            lineHeight="1.35"
            onClick={handleClick}
            pl="5px"
            pr={2}
            py={1}
            ref={ref}
            textAlign="left"
            title={isActive ? "Click to edit the note" : noteTitle}
            type="button"
            w={`${width}px`}>
            <b>{version.name}</b>
            <Text as="span" truncate={true}>
                {isEmpty(note) ? emptyNote : note}
            </Text>
            <Text as="span" color="fg.muted" fontSize="xs">
                {parentName == null ? "original" : `from ${parentName}`}
            </Text>
        </chakra.button>
    );
}

export { VersionBranchItem };
