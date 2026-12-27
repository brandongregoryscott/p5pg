import { Box, Button, Text } from "@chakra-ui/react";
import { isEmpty } from "lodash-es";
import { useRef, useEffect } from "react";
import { Icon } from "@/components/ui/icon";
import { DateUtils } from "@/lib/date-utils";
import { useUIStore } from "@/stores/ui-store";

const MESSAGE_COLORS = { error: "fg.error", log: "fg", warn: "fg.warning" };

function ConsolePanel() {
    const consoleMessages = useUIStore((state) => state.consoleMessages);
    const handleClear = useUIStore((state) => state.clearConsole);
    const handleClose = useUIStore((state) => state.toggleConsole);
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ block: "nearest" });
    }, [consoleMessages]);

    return (
        <Box
            bg="bg"
            borderTopWidth="1px"
            display="flex"
            flexDirection="column"
            h="100%">
            <Box
                alignItems="center"
                display="flex"
                flexShrink={0}
                gap={1}
                pl={4}
                pr={1}
                pt={1}>
                <Text flex={1} fontWeight="bold">
                    Console
                </Text>
                <Button
                    color="fg.muted"
                    onClick={handleClear}
                    size="xs"
                    variant="ghost">
                    Clear
                </Button>
                <Button
                    aria-label="Close console"
                    color="fg.muted"
                    onClick={handleClose}
                    size="xs"
                    variant="ghost">
                    <Icon name="close" size="14px" />
                </Button>
            </Box>

            <Box flex={1} fontFamily="mono" overflowY="auto" px={3} py={1}>
                {isEmpty(consoleMessages) && (
                    <Text color="fg.muted" fontFamily="body" p={1}>
                        Nothing logged yet. console.log output shows up here.
                    </Text>
                )}
                {consoleMessages.map((msg, index) => (
                    <Box
                        color={MESSAGE_COLORS[msg.type]}
                        fontSize="xs"
                        key={index}
                        px={1}
                        py={0.5}>
                        <Text as="span" color="fg.muted" mr={3}>
                            {DateUtils.formatTime(msg.timestamp)}
                        </Text>
                        {msg.message}
                        {msg.count > 1 && (
                            <Text as="span" color="fg.muted" ml={3}>
                                ×{msg.count}
                            </Text>
                        )}
                    </Box>
                ))}
                <div ref={bottomRef} />
            </Box>
        </Box>
    );
}

export { ConsolePanel };
