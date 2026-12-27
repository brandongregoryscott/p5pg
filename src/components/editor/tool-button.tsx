import type { ButtonProps } from "@chakra-ui/react";
import {
    Button,
    chakra,
    Portal,
    TooltipContent,
    TooltipPositioner,
    TooltipRoot,
    TooltipTrigger,
} from "@chakra-ui/react";
import type { IconName } from "@/components/ui/icon";
import type { ShortcutKey } from "@/lib/shortcuts";
import { Icon } from "@/components/ui/icon";
import { Shortcuts } from "@/lib/shortcuts";

type ToolButtonProps = {
    icon: IconName;
    isActive?: boolean;
    label: string;
    onClick: () => void;
    shortcut: ShortcutKey;
};

const toolButtonStyles: ButtonProps = {
    _hover: { bg: "bg.muted", color: "fg" },
    color: "fg.muted",
    focusVisibleRing: "inside",
    gap: 1.5,
    h: "100%",
    px: 0,
    variant: "ghost",
};

function ToolButton(props: ToolButtonProps) {
    const { icon, isActive, label, shortcut } = props;

    return (
        <TooltipRoot
            closeDelay={0}
            openDelay={80}
            positioning={{ placement: "bottom" }}>
            <TooltipTrigger asChild={true}>
                {/* Fixed width so no button moves when another's icon changes. */}
                <Button
                    {...toolButtonStyles}
                    aria-label={label}
                    aria-pressed={isActive}
                    boxShadow={
                        isActive === true
                            ? "inset 0 -4px var(--chakra-colors-accent-solid)"
                            : undefined
                    }
                    color={isActive === true ? "accent.fg" : "fg.muted"}
                    onClick={props.onClick}
                    w={Shortcuts.isMac ? "68px" : "88px"}>
                    <Icon name={icon} />
                    <chakra.span fontSize="xs" fontWeight="normal">
                        {Shortcuts.getLabel(shortcut)}
                    </chakra.span>
                </Button>
            </TooltipTrigger>
            <Portal>
                <TooltipPositioner>
                    <TooltipContent>{label}</TooltipContent>
                </TooltipPositioner>
            </Portal>
        </TooltipRoot>
    );
}

export { ToolButton, toolButtonStyles };
