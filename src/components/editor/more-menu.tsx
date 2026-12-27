import {
    Button,
    MenuContent,
    MenuPositioner,
    MenuRoot,
    MenuTrigger,
    Portal,
} from "@chakra-ui/react";
import type { EditorDialog } from "@/components/editor/editor-dialogs";
import { MoreMenuItem } from "@/components/editor/more-menu-item";
import { toolButtonStyles } from "@/components/editor/tool-button";
import { Icon } from "@/components/ui/icon";
import { Shortcuts } from "@/lib/shortcuts";
import { useColorModeStore } from "@/stores/color-mode-store";
import { useUIStore } from "@/stores/ui-store";

type MoreMenuProps = {
    onExport: () => void;
    onOpenDialog: (dialog: EditorDialog) => void;
};

function MoreMenu(props: MoreMenuProps) {
    const { onOpenDialog } = props;
    const gridVisible = useUIStore((state) => state.gridVisible);
    const handleToggleGrid = useUIStore((state) => state.toggleGrid);
    const colorMode = useColorModeStore((state) => state.colorMode);
    const handleToggleColorMode = useColorModeStore(
        (state) => state.toggleColorMode
    );

    const handleDelete = () => onOpenDialog("delete");

    const handleOpenData = () => onOpenDialog("data");

    const handleRename = () => onOpenDialog("rename");

    return (
        <MenuRoot positioning={{ gutter: 0, placement: "bottom-end" }}>
            <MenuTrigger asChild={true}>
                <Button
                    {...toolButtonStyles}
                    aria-label="More"
                    title="More"
                    w="44px">
                    <Icon name="more" />
                </Button>
            </MenuTrigger>
            <Portal>
                <MenuPositioner>
                    <MenuContent borderWidth="1px" minW="200px">
                        <MoreMenuItem
                            hint={Shortcuts.getLabel("'")}
                            onSelect={handleToggleGrid}
                            value="grid">
                            {gridVisible ? "Hide grid" : "Show grid"}
                        </MoreMenuItem>
                        <MoreMenuItem onSelect={props.onExport} value="export">
                            Export zip
                        </MoreMenuItem>
                        <MoreMenuItem onSelect={handleRename} value="rename">
                            Rename sketch
                        </MoreMenuItem>
                        <MoreMenuItem onSelect={handleOpenData} value="data">
                            Back up or restore
                        </MoreMenuItem>
                        <MoreMenuItem
                            onSelect={handleToggleColorMode}
                            value="color-mode">
                            {colorMode === "dark" ? "Light mode" : "Dark mode"}
                        </MoreMenuItem>
                        <MoreMenuItem
                            isDanger={true}
                            onSelect={handleDelete}
                            value="delete">
                            Delete sketch
                        </MoreMenuItem>
                    </MenuContent>
                </MenuPositioner>
            </Portal>
        </MenuRoot>
    );
}

export { MoreMenu };
