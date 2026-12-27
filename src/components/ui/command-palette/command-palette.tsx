import { useRef } from "react";
import type { Command } from "@/lib/types";
import { CommandList } from "@/components/ui/command-palette/command-list";
import { Dialog } from "@/components/ui/dialog";

type CommandPaletteProps = {
    commands: Command[];
    onClose: () => void;
    open: boolean;
};

function CommandPalette(props: CommandPaletteProps) {
    const { commands, open } = props;
    const inputRef = useRef<HTMLInputElement>(null);

    return (
        <Dialog
            aria-label="Commands"
            contentProps={{ borderWidth: "1px" }}
            initialFocusEl={() => inputRef.current}
            lazyMount={true}
            onClose={props.onClose}
            open={open}
            unmountOnExit={true}>
            <CommandList
                commands={commands}
                inputRef={inputRef}
                onClose={props.onClose}
            />
        </Dialog>
    );
}

export { CommandPalette };
