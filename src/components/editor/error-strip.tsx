import { Box, chakra, Text } from "@chakra-ui/react";
import type { ErrorLocation } from "@/lib/sketch/sketch-errors";
import { SketchErrors } from "@/lib/sketch/sketch-errors";
import { useUIStore } from "@/stores/ui-store";

type ErrorStripProps = {
    onGoToError: (location: ErrorLocation) => void;
};

function ErrorStrip(props: ErrorStripProps) {
    const { onGoToError } = props;
    const previewError = useUIStore((state) => state.previewError);
    const previewStatus = useUIStore((state) => state.previewStatus);

    if (previewStatus !== "error" || previewError == null) {
        return null;
    }

    const { location, message, moreCount } = SketchErrors.parse(previewError);

    const handleClick = () => {
        if (location != null) {
            onGoToError(location);
        }
    };

    return (
        <Box flexShrink={0} role="alert">
            <chakra.button
                alignItems="baseline"
                bg="bg.error"
                borderColor="fg.error"
                borderTopWidth="1px"
                cursor={location == null ? "default" : "pointer"}
                disabled={location == null}
                display="flex"
                flexShrink={0}
                focusVisibleRing="inside"
                gap={3}
                onClick={handleClick}
                px={4}
                py={2.5}
                textAlign="left"
                type="button"
                w="100%">
                <Text
                    as="span"
                    color="fg.error"
                    flexShrink={0}
                    fontWeight="semibold">
                    {location == null
                        ? "Error"
                        : `${location.fileName}, line ${location.line}`}
                </Text>
                <Text as="span" flex={1} lineClamp={2}>
                    {message}
                </Text>
                {moreCount > 0 && (
                    <Text as="span" color="fg.muted" flexShrink={0}>
                        +{moreCount} more
                    </Text>
                )}
                {location != null && (
                    <Text as="span" flexShrink={0} textDecoration="underline">
                        Go to line
                    </Text>
                )}
            </chakra.button>
        </Box>
    );
}

export { ErrorStrip };
