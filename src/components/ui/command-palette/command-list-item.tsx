import { Box, chakra } from "@chakra-ui/react";
import type { Command } from "@/lib/types";

type CommandListItemProps = {
    command: Command;
    isActive: boolean;
    onActivate: () => void;
    onRun: () => void;
};

function CommandListItem(props: CommandListItemProps) {
    const { command, isActive } = props;

    const scrollWhenActive = (element: HTMLDivElement | null) => {
        if (isActive) {
            element?.scrollIntoView({ block: "nearest" });
        }
    };

    return (
        <Box
            alignItems="center"
            aria-selected={isActive}
            bg={isActive ? "accent.solid" : undefined}
            color={isActive ? "accent.contrast" : "fg"}
            cursor="pointer"
            display="flex"
            id={`command-${command.id}`}
            justifyContent="space-between"
            onClick={props.onRun}
            onPointerMove={props.onActivate}
            px={4}
            py={2.5}
            ref={scrollWhenActive}
            role="option">
            {command.label}
            <chakra.span fontSize="xs" opacity={0.75}>
                {command.hint}
            </chakra.span>
        </Box>
    );
}

export { CommandListItem };
