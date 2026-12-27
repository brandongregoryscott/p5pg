import type { KeyboardEvent } from "react";
import { Box } from "@chakra-ui/react";
import type { ProjectSummary } from "@/lib/storage/project-service";
import { ProjectRow } from "@/components/projects/project-row";
import { Shortcuts } from "@/lib/shortcuts";

type ProjectIndexProps = {
    activeProjectId: null | string;
    onPeek: (projectId: string) => void;
    summaries: ProjectSummary[];
};

function handleArrowKeys(event: KeyboardEvent<HTMLElement>) {
    const step = Shortcuts.getArrowStep(event.key);

    if (step === 0) {
        return;
    }

    event.preventDefault();

    const rows = [...event.currentTarget.querySelectorAll("a")];
    const index = rows.findIndex((row) => row === document.activeElement);

    rows[index + step]?.focus();
}

function ProjectIndex(props: ProjectIndexProps) {
    const { activeProjectId, summaries } = props;

    return (
        <Box aria-label="Sketches" as="nav" onKeyDown={handleArrowKeys}>
            {summaries.map((summary) => (
                <ProjectRow
                    isActive={summary.project.id === activeProjectId}
                    key={summary.project.id}
                    onPeek={props.onPeek}
                    summary={summary}
                />
            ))}
        </Box>
    );
}

export { ProjectIndex };
