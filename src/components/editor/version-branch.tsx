import { Box, Button, chakra, Text } from "@chakra-ui/react";
import { useEffect, useRef } from "react";
import type { ProjectVersion } from "@/lib/types";
import type { VersionNode } from "@/lib/version-tree";
import { VersionBranchItem } from "@/components/editor/version-branch-item";
import { VersionTree } from "@/lib/version-tree";

type VersionBranchProps = {
    activeVersionId: null | string;
    onEditNote: () => void;
    onFork: () => void;
    onSwitchVersion: (versionId: string) => void;
    versions: ProjectVersion[];
};

const COLUMN_WIDTH = 124;

const LANE_HEIGHT = 22;

const DOT_INSET = 12;

function getDot(node: VersionNode, index: number) {
    return {
        x: DOT_INSET + index * COLUMN_WIDTH,
        y: DOT_INSET + node.lane * LANE_HEIGHT,
    };
}

function getLinkPath(nodes: VersionNode[], index: number): null | string {
    const { parentIndex } = nodes[index];

    if (parentIndex == null) {
        return null;
    }

    const start = getDot(nodes[parentIndex], parentIndex);
    const end = getDot(nodes[index], index);
    const bendX = start.x + COLUMN_WIDTH * 0.8;

    return `M${start.x} ${start.y}C${start.x + COLUMN_WIDTH * 0.5} ${start.y} ${start.x + COLUMN_WIDTH * 0.3} ${end.y} ${bendX} ${end.y}H${end.x}`;
}

function VersionBranch(props: VersionBranchProps) {
    const { activeVersionId, versions } = props;

    const activeRef = useRef<HTMLButtonElement>(null);
    const nodes = VersionTree.build(versions);
    const laneCount = Math.max(1, ...nodes.map((node) => node.lane + 1));
    const activeName = versions.find(
        (version) => version.id === activeVersionId
    )?.name;

    useEffect(() => {
        activeRef.current?.scrollIntoView({
            block: "nearest",
            inline: "nearest",
        });
    }, [activeVersionId, versions.length]);

    return (
        <Box
            aria-label="Versions"
            as="section"
            borderTopWidth="1px"
            flexShrink={0}>
            <Box
                alignItems="center"
                display="flex"
                h="40px"
                justifyContent="space-between"
                pl={4}>
                <Text fontWeight="bold">Versions</Text>
                <Button
                    _hover={{ bg: "accent.solid", color: "accent.contrast" }}
                    color="accent.fg"
                    focusVisibleRing="inside"
                    h="100%"
                    onClick={props.onFork}
                    variant="ghost">
                    Fork {activeName}
                </Button>
            </Box>
            <Box maxH="190px" overflow="auto" pb={2.5} pt={1} px={4}>
                <chakra.svg
                    aria-hidden={true}
                    color="fg.muted"
                    display="block"
                    height={`${DOT_INSET * 2 + (laneCount - 1) * LANE_HEIGHT}px`}
                    overflow="visible"
                    width={`${nodes.length * COLUMN_WIDTH}px`}>
                    {nodes.map((node, index) => (
                        <path
                            d={getLinkPath(nodes, index) ?? undefined}
                            fill="none"
                            key={node.version.id}
                            stroke="currentColor"
                            strokeWidth="1.6"
                        />
                    ))}
                    {nodes.map((node, index) => {
                        const isActive = node.version.id === activeVersionId;
                        const { x, y } = getDot(node, index);

                        return (
                            <circle
                                cx={x}
                                cy={y}
                                fill={
                                    isActive
                                        ? "var(--chakra-colors-accent-solid)"
                                        : "var(--chakra-colors-bg)"
                                }
                                key={node.version.id}
                                r="5"
                                stroke={
                                    isActive
                                        ? "var(--chakra-colors-accent-solid)"
                                        : "currentColor"
                                }
                                strokeWidth="1.8"
                            />
                        );
                    })}
                </chakra.svg>
                <Box display="flex" w="max-content">
                    {nodes.map(({ parentIndex, version }) => {
                        const isActive = version.id === activeVersionId;

                        return (
                            <VersionBranchItem
                                isActive={isActive}
                                key={version.id}
                                onEditNote={props.onEditNote}
                                onSwitchVersion={props.onSwitchVersion}
                                parentName={
                                    parentIndex != null
                                        ? nodes[parentIndex].version.name
                                        : undefined
                                }
                                ref={isActive ? activeRef : undefined}
                                version={version}
                                width={COLUMN_WIDTH}
                            />
                        );
                    })}
                </Box>
            </Box>
        </Box>
    );
}

export { VersionBranch };
