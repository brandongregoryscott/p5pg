import { Box, Button, Heading, Text } from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";
import type { EditorDialog } from "@/components/editor/editor-dialogs";
import { MoreMenu } from "@/components/editor/more-menu";
import { ToolButton } from "@/components/editor/tool-button";
import { Logo } from "@/components/ui/logo";
import { PageHeader } from "@/components/ui/page-header";
import { useUIStore } from "@/stores/ui-store";

type ToolbarProps = {
    onExport: () => void;
    onOpenDialog: (dialog: EditorDialog) => void;
    onRestart: () => void;
    projectName: string;
};

function Toolbar(props: ToolbarProps) {
    const { projectName } = props;
    const canvasOnly = useUIStore((state) => state.canvasOnly);
    const consoleVisible = useUIStore((state) => state.consoleVisible);
    const paused = useUIStore((state) => state.paused);
    const saveStatus = useUIStore((state) => state.saveStatus);
    const handleToggleCanvasOnly = useUIStore(
        (state) => state.toggleCanvasOnly
    );
    const handleToggleConsole = useUIStore((state) => state.toggleConsole);
    const handleTogglePaused = useUIStore((state) => state.togglePaused);

    return (
        <PageHeader>
            <Button
                asChild={true}
                css={{
                    "--inset-ring-color": "colors.accent.contrast",
                    "--inset-ring-offset": "-4px",
                }}
                focusVisibleRing="inside"
                h="100%"
                p={0}
                w="52px">
                <Link aria-label="Home" title="Home" to="/projects">
                    <Logo />
                </Link>
            </Button>
            <Box
                alignItems="center"
                display="flex"
                flex={1}
                gap={3}
                minW={0}
                px={4}>
                <Heading
                    as="h1"
                    fontSize="md"
                    fontWeight="bold"
                    truncate={true}>
                    {projectName}
                </Heading>
                <Text aria-live="polite" color="fg.muted" flexShrink={0}>
                    {saveStatus === "saved" ? "Saved" : "Saving…"}
                </Text>
            </Box>

            <Box display="flex" flexShrink={0}>
                <ToolButton
                    icon={paused ? "play" : "pause"}
                    label={paused ? "Play" : "Pause"}
                    onClick={handleTogglePaused}
                    shortcut="."
                />
                <ToolButton
                    icon="restart"
                    label="Restart"
                    onClick={props.onRestart}
                    shortcut="enter"
                />
                <ToolButton
                    icon="console"
                    isActive={consoleVisible && !canvasOnly}
                    label="Console"
                    onClick={handleToggleConsole}
                    shortcut="j"
                />
                <ToolButton
                    icon={canvasOnly ? "code" : "canvas"}
                    isActive={canvasOnly}
                    label={canvasOnly ? "Show code" : "Canvas only"}
                    onClick={handleToggleCanvasOnly}
                    shortcut="b"
                />
                <MoreMenu
                    onExport={props.onExport}
                    onOpenDialog={props.onOpenDialog}
                />
            </Box>
        </PageHeader>
    );
}

export { Toolbar };
