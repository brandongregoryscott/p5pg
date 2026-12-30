import { Box, Button, chakra, Heading } from "@chakra-ui/react";
import {
    createFileRoute,
    useNavigate,
    useRouter,
} from "@tanstack/react-router";
import { first, isEmpty } from "lodash-es";
import { useState } from "react";
import type { Command } from "@/lib/types";
import { EmptyState } from "@/components/projects/empty-state";
import { HeaderButton } from "@/components/projects/header-button";
import { ProjectIndex } from "@/components/projects/project-index";
import { ProjectPeek } from "@/components/projects/project-peek";
import { ProjectSearch } from "@/components/projects/project-search";
import { CommandPalette } from "@/components/ui/command-palette/command-palette";
import { DataDialog } from "@/components/ui/data-dialog";
import { Icon } from "@/components/ui/icon";
import { Logo } from "@/components/ui/logo";
import { PageHeader } from "@/components/ui/page-header";
import { PromptDialog } from "@/components/ui/prompt-dialog";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { DateUtils } from "@/lib/date-utils";
import { DEFAULT_SKETCH, DEMO_PROJECTS } from "@/lib/seed";
import { Shortcuts } from "@/lib/shortcuts";
import { Autosave } from "@/lib/storage/autosave";
import { Backup } from "@/lib/storage/backup";
import { DatabaseService } from "@/lib/storage/database-service";
import { ProjectService } from "@/lib/storage/project-service";
import { useColorModeStore } from "@/stores/color-mode-store";

type OpenDialog = "create" | "data" | "palette";

function ProjectsPage() {
    const { summaries } = Route.useLoaderData();
    const navigate = useNavigate();
    const router = useRouter();
    const colorMode = useColorModeStore((state) => state.colorMode);
    const handleToggleColorMode = useColorModeStore(
        (state) => state.toggleColorMode
    );

    const [query, setQuery] = useState("");
    const [peekId, setPeekId] = useState<null | string>(null);
    const [openDialog, setOpenDialog] = useState<null | OpenDialog>(null);

    const trimmedQuery = query.trim();
    const matches = summaries.filter(({ project }) =>
        project.name.toLowerCase().includes(trimmedQuery.toLowerCase())
    );
    const peeked =
        matches.find(({ project }) => project.id === peekId) ?? first(matches);
    const lastBackupAt = Backup.getLastBackupAt();

    const handleCreate = async (name: string) => {
        const { project, version } = await ProjectService.create(
            name,
            DEFAULT_SKETCH
        );

        navigate({
            params: { projectId: project.id, versionName: version.name },
            to: "/projects/$projectId/$versionName",
        });
    };

    const handleOpenProject = (projectId: string) =>
        navigate({ params: { projectId }, to: "/projects/$projectId" });

    const handleQueryChange = (value: string) => setQuery(value);

    const handlePeek = (projectId: string) => setPeekId(projectId);

    const handleOpenPeeked = () => {
        if (peeked != null) {
            handleOpenProject(peeked.project.id);
        }
    };

    const handleCloseDialog = () => setOpenDialog(null);

    const handleOpenCreate = () => setOpenDialog("create");

    const handleRestoreDemos = async () => {
        await DatabaseService.seedProjects(DEMO_PROJECTS);
        await router.invalidate();
    };

    const handleOpenData = () => setOpenDialog("data");

    const handleOpenPalette = () => setOpenDialog("palette");

    const handleDataChange = () => router.invalidate();

    useKeyboardShortcuts({ p: handleOpenPalette });

    const commands: Command[] = [
        {
            id: "create",
            label: "New sketch",
            onRun: handleOpenCreate,
        },
        {
            id: "data",
            label: "Back up or restore",
            onRun: handleOpenData,
        },
        {
            id: "mode",
            label: "Switch light or dark",
            onRun: handleToggleColorMode,
        },
        ...summaries.map(({ project }) => ({
            id: project.id,
            label: `Open ${project.name}`,
            onRun: () => handleOpenProject(project.id),
        })),
    ];

    return (
        <Box display="flex" flexDirection="column" h="100vh" overflow="hidden">
            <PageHeader>
                <Heading
                    aria-label="p5pg"
                    as="h1"
                    bg="accent.solid"
                    color="accent.contrast"
                    flexShrink={0}
                    w="52px">
                    <Logo />
                </Heading>
                <ProjectSearch
                    onChange={handleQueryChange}
                    onSubmit={handleOpenPeeked}
                    value={query}
                />
                <Box display="flex" flexShrink={0}>
                    <HeaderButton
                        label={
                            colorMode === "dark" ? "Light mode" : "Dark mode"
                        }
                        onClick={handleToggleColorMode}>
                        <Icon name={colorMode === "dark" ? "sun" : "moon"} />
                    </HeaderButton>
                    <Box hideBelow="md">
                        <HeaderButton onClick={handleOpenData}>
                            {lastBackupAt == null
                                ? "Not backed up"
                                : `Backed up ${DateUtils.getTimeAgo(lastBackupAt)}`}
                        </HeaderButton>
                    </Box>
                    <HeaderButton onClick={handleOpenPalette}>
                        Commands
                        <chakra.span fontSize="xs" opacity={0.75}>
                            {Shortcuts.getLabel("p")}
                        </chakra.span>
                    </HeaderButton>
                    <Button
                        css={{
                            "--inset-ring-color": "colors.accent.contrast",
                            "--inset-ring-offset": "-4px",
                        }}
                        focusVisibleRing="inside"
                        h="100%"
                        onClick={handleOpenCreate}>
                        New sketch
                    </Button>
                </Box>
            </PageHeader>

            <Box
                display="grid"
                flex={1}
                gridTemplateColumns={{
                    base: "minmax(0, 1fr)",
                    md: "minmax(0, 1.35fr) minmax(0, 1fr)",
                }}
                minH={0}>
                <Box overflowY="auto">
                    {isEmpty(matches) ? (
                        <EmptyState
                            onCreateProject={handleOpenCreate}
                            onRestoreDemoSketches={handleRestoreDemos}
                            query={trimmedQuery}
                        />
                    ) : (
                        <ProjectIndex
                            activeProjectId={peeked?.project.id ?? null}
                            onPeek={handlePeek}
                            summaries={matches}
                        />
                    )}
                </Box>
                <Box
                    alignItems="center"
                    borderLeftWidth="1px"
                    display="flex"
                    hideBelow="md"
                    justifyContent="center"
                    overflow="hidden"
                    p={6}>
                    {peeked != null && <ProjectPeek summary={peeked} />}
                </Box>
            </Box>

            <PromptDialog
                confirmLabel="Create sketch"
                initialValue="Untitled Sketch"
                label="Name"
                onCancel={handleCloseDialog}
                onConfirm={handleCreate}
                open={openDialog === "create"}
                title="New sketch"
            />
            <CommandPalette
                commands={commands}
                onClose={handleCloseDialog}
                open={openDialog === "palette"}
            />
            <DataDialog
                onChange={handleDataChange}
                onClose={handleCloseDialog}
                open={openDialog === "data"}
            />
        </Box>
    );
}

const Route = createFileRoute("/projects/")({
    component: ProjectsPage,
    loader: async () => {
        await Autosave.flush();
        await DatabaseService.seedOnFirstRun(DEMO_PROJECTS);

        return { summaries: await ProjectService.listSummaries() };
    },
});

export { Route };
