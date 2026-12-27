import type { ReactNode } from "react";
import { chakra, MenuItem } from "@chakra-ui/react";

type MoreMenuItemProps = {
    children: ReactNode;
    hint?: string;
    isDanger?: boolean;
    onSelect: () => void;
    value: string;
};

function MoreMenuItem(props: MoreMenuItemProps) {
    const { children, hint, isDanger = false, value } = props;

    return (
        <MenuItem
            color={isDanger ? "fg.error" : undefined}
            onClick={props.onSelect}
            px={3}
            py={2}
            value={value}>
            {children}
            {hint != null && (
                <chakra.span color="fg.muted" fontSize="xs" ml="auto">
                    {hint}
                </chakra.span>
            )}
        </MenuItem>
    );
}

export { MoreMenuItem };
