import { Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
import { isEmpty } from "lodash-es";

type EmptyStateProps = {
    onCreateProject: () => void;
    onRestoreDemoSketches: () => void;
    query?: string;
};

function EmptyState(props: EmptyStateProps) {
    const { query = "" } = props;

    return (
        <Box display="grid" gap={4} justifyItems="start" px={4} py={8}>
            <Heading as="h2" fontSize="4xl" letterSpacing="-0.025em">
                {!isEmpty(query)
                    ? `No sketch matches “${query}”`
                    : "No sketches yet"}
            </Heading>
            {isEmpty(query) && (
                <Text color="fg.muted" maxW="44ch">
                    Sketches are stored in this browser. Start a new one, or
                    restore a backup from the header.
                </Text>
            )}
            <Flex gap={2}>
                <Button onClick={props.onCreateProject}>New sketch</Button>
                {isEmpty(query) && (
                    <Button
                        onClick={props.onRestoreDemoSketches}
                        variant="outline">
                        Restore demo sketches
                    </Button>
                )}
            </Flex>
        </Box>
    );
}

export { EmptyState };
