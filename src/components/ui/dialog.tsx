import type {
    DialogContentProps,
    DialogOpenChangeDetails,
    DialogRootProps,
} from "@chakra-ui/react";
import {
    DialogBackdrop,
    DialogContent,
    DialogPositioner,
    DialogRoot,
    Portal,
} from "@chakra-ui/react";

type DialogProps = {
    contentProps?: DialogContentProps;
    onClose: () => void;
} & Omit<DialogRootProps, "onOpenChange">;

function Dialog(props: DialogProps) {
    const { children, contentProps, onClose, ...rootProps } = props;

    const handleOpenChange = (details: DialogOpenChangeDetails) => {
        if (!details.open) {
            onClose();
        }
    };

    return (
        <DialogRoot {...rootProps} onOpenChange={handleOpenChange}>
            <Portal>
                <DialogBackdrop />
                <DialogPositioner>
                    <DialogContent {...contentProps}>{children}</DialogContent>
                </DialogPositioner>
            </Portal>
        </DialogRoot>
    );
}

export { Dialog };
