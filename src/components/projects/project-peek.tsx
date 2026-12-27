import { Box, Text } from "@chakra-ui/react";
import { isEmpty } from "lodash-es";
import { useEffect, useState } from "react";
import type { ProjectSummary } from "@/lib/storage/project-service";
import { Preview } from "@/lib/sketch/preview";

type ProjectPeekProps = {
    summary: ProjectSummary;
};

// Long enough that sweeping the pointer down the list doesn't start every
// sketch it passes.
const PEEK_DELAY_MS = 120;

function ProjectPeek(props: ProjectPeekProps) {
    const { summary } = props;

    const [url, setUrl] = useState<null | string>(null);
    const { latestFiles, latestVersion, project } = summary;
    const note = latestVersion.note ?? "";

    useEffect(() => {
        let isStale = false;
        let blobUrl: null | string = null;

        const timer = setTimeout(async () => {
            const { transpiled } = await Preview.transpile(latestFiles);

            if (isStale) {
                return;
            }

            blobUrl = Preview.createUrl({ files: latestFiles, transpiled });
            setUrl(blobUrl);
        }, PEEK_DELAY_MS);

        return () => {
            isStale = true;
            clearTimeout(timer);

            if (blobUrl != null) {
                URL.revokeObjectURL(blobUrl);
            }
        };
    }, [latestFiles]);

    return (
        <Box w="min(100%, calc(100vh - 160px))">
            <Box aspectRatio={1} borderWidth="1px">
                {url != null && (
                    <iframe
                        aria-hidden={true}
                        key={url}
                        sandbox="allow-scripts"
                        src={url}
                        style={{
                            border: "none",
                            colorScheme: "light",
                            height: "100%",
                            pointerEvents: "none",
                            width: "100%",
                        }}
                        tabIndex={-1}
                        title={`${project.name} preview`}
                    />
                )}
            </Box>
            <Box display="flex" gap={3} justifyContent="space-between" mt={3}>
                <Text fontWeight="semibold" truncate={true}>
                    {project.name}
                </Text>
                <Text color="fg.muted" flexShrink={0}>
                    {latestVersion.name}
                    {!isEmpty(note) ? `, ${note}` : ""}
                </Text>
            </Box>
        </Box>
    );
}

export { ProjectPeek };
