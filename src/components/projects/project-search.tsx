import type { ChangeEvent, KeyboardEvent } from "react";
import { chakra } from "@chakra-ui/react";
import { useEffect, useRef } from "react";
import { Icon } from "@/components/ui/icon";

type ProjectSearchProps = {
    onChange: (query: string) => void;
    onSubmit: () => void;
    value: string;
};

function ProjectSearch(props: ProjectSearchProps) {
    const { onChange, onSubmit, value } = props;
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const handleSlash = (event: globalThis.KeyboardEvent) => {
            if (event.key !== "/" || event.target instanceof HTMLInputElement) {
                return;
            }

            event.preventDefault();
            inputRef.current?.focus();
        };

        window.addEventListener("keydown", handleSlash);

        return () => window.removeEventListener("keydown", handleSlash);
    }, []);

    const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
        onChange(event.target.value);

    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Enter") {
            onSubmit();
        }

        if (event.key === "Escape") {
            onChange("");
        }
    };

    return (
        <chakra.label
            alignItems="center"
            borderLeftWidth="1px"
            color="fg.muted"
            display="flex"
            flex={1}
            gap={2}
            minW={0}
            px={3}>
            <Icon name="search" />
            <chakra.input
                aria-label="Find a sketch"
                autoComplete="off"
                bg="transparent"
                color="fg"
                flex={1}
                h="100%"
                minW={0}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                outline="none"
                placeholder="Find a sketch"
                ref={inputRef}
                value={value}
            />
            <chakra.span fontSize="xs" hideBelow="md">
                /
            </chakra.span>
        </chakra.label>
    );
}

export { ProjectSearch };
