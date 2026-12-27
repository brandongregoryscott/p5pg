import { useRef } from "react";
import type { PromptFormProps } from "@/components/ui/prompt-form";
import { Dialog } from "@/components/ui/dialog";
import { PromptForm } from "@/components/ui/prompt-form";

type PromptDialogProps = {
    open: boolean;
} & Omit<PromptFormProps, "inputRef">;

function PromptDialog(props: PromptDialogProps) {
    const { open, ...formProps } = props;
    const inputRef = useRef<HTMLInputElement>(null);

    return (
        <Dialog
            initialFocusEl={() => inputRef.current}
            lazyMount={true}
            onClose={props.onCancel}
            open={open}
            size="sm"
            unmountOnExit={true}>
            <PromptForm {...formProps} inputRef={inputRef} />
        </Dialog>
    );
}

export { PromptDialog };
