import type { ChangeEvent, KeyboardEvent, RefObject } from "react";
import { Box, Input, Text } from "@chakra-ui/react";
import { isEmpty } from "lodash-es";
import { useState } from "react";
import type { Command } from "@/lib/types";
import { CommandListItem } from "@/components/ui/command-palette/command-list-item";
import { Shortcuts } from "@/lib/shortcuts";

type CommandListProps = {
    commands: Command[];
    inputRef: RefObject<HTMLInputElement | null>;
    onClose: () => void;
};

function CommandList(props: CommandListProps) {
    const { commands, inputRef, onClose } = props;
    const [query, setQuery] = useState("");
    const [activeIndex, setActiveIndex] = useState(0);

    const matches = commands.filter((command) =>
        command.label.toLowerCase().includes(query.trim().toLowerCase())
    );
    const activeCommand = matches.at(activeIndex);

    const runCommand = (command: Command) => {
        onClose();
        command.onRun();
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        setQuery(event.target.value);
        setActiveIndex(0);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Enter") {
            event.preventDefault();

            if (activeCommand != null) {
                runCommand(activeCommand);
            }

            return;
        }

        const step = Shortcuts.getArrowStep(event.key);

        if (step === 0 || isEmpty(matches)) {
            return;
        }

        event.preventDefault();
        setActiveIndex((activeIndex + step + matches.length) % matches.length);
    };

    return (
        <>
            <Input
                aria-activedescendant={
                    activeCommand != null
                        ? `command-${activeCommand.id}`
                        : undefined
                }
                aria-controls="command-list"
                aria-expanded={true}
                aria-label="Search commands"
                autoComplete="off"
                borderWidth="0 0 1px"
                focusRing="none"
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                placeholder="Search commands and sketches"
                ref={inputRef}
                role="combobox"
                size="xl"
                value={query}
            />
            <Box id="command-list" maxH="46vh" overflowY="auto" role="listbox">
                {isEmpty(matches) && (
                    <Text color="fg.muted" p={4}>
                        No matching command
                    </Text>
                )}
                {matches.map((command, index) => {
                    const handleActivate = () => setActiveIndex(index);

                    const handleRun = () => runCommand(command);

                    return (
                        <CommandListItem
                            command={command}
                            isActive={index === activeIndex}
                            key={command.id}
                            onActivate={handleActivate}
                            onRun={handleRun}
                        />
                    );
                })}
            </Box>
        </>
    );
}

export { CommandList };
