import { Box, Text } from "@chakra-ui/react";
import { Link } from "@tanstack/react-router";
import type { ProjectSummary } from "@/lib/storage/project-service";
import { DateUtils } from "@/lib/date-utils";
import { SketchFiles } from "@/lib/sketch/sketch-files";

type ProjectRowProps = {
    isActive: boolean;
    onPeek: (projectId: string) => void;
    summary: ProjectSummary;
};

const LANGUAGE_LABELS = { javascript: "JavaScript", typescript: "TypeScript" };

function ProjectRow(props: ProjectRowProps) {
    const { isActive, onPeek, summary } = props;
    const { latestFiles, project, versionCount } = summary;
    const entryFile = SketchFiles.getEntry(latestFiles);

    const handlePeek = () => onPeek(project.id);

    return (
        <Box
            alignItems="baseline"
            asChild={true}
            bg={isActive ? "accent.solid" : undefined}
            borderBottomWidth="1px"
            color={isActive ? "accent.contrast" : "fg.muted"}
            css={
                isActive
                    ? {
                          "--inset-ring-color": "colors.accent.contrast",
                          "--inset-ring-offset": "-4px",
                      }
                    : undefined
            }
            display="grid"
            focusVisibleRing="inside"
            gap={3}
            gridTemplateColumns={{
                base: "minmax(0, 1fr) 66px",
                lg: "minmax(0, 1fr) 84px 84px 66px",
            }}
            px={4}
            py={2.5}>
            <Link
                onFocus={handlePeek}
                onPointerEnter={handlePeek}
                params={{ projectId: project.id }}
                to="/projects/$projectId">
                <Text
                    as="span"
                    color={isActive ? "accent.contrast" : "fg"}
                    fontSize="clamp(24px, 3.1vw, 46px)"
                    fontWeight="semibold"
                    letterSpacing="-0.025em"
                    lineHeight="1.1"
                    overflowWrap="anywhere">
                    {project.name}
                </Text>
                <Text as="span" hideBelow="lg">
                    {versionCount} {versionCount === 1 ? "version" : "versions"}
                </Text>
                <Text as="span" hideBelow="lg">
                    {entryFile != null &&
                        LANGUAGE_LABELS[
                            SketchFiles.getLanguage(entryFile.name)
                        ]}
                </Text>
                <Text as="span" whiteSpace="nowrap">
                    {DateUtils.getTimeAgo(project.updatedAt)}
                </Text>
            </Link>
        </Box>
    );
}

export { ProjectRow };
