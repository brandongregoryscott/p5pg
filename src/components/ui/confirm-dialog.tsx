import {
    Button,
    DialogBody,
    DialogCloseTrigger,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@chakra-ui/react";
import { Dialog } from "@/components/ui/dialog";

type ConfirmDialogProps = {
    colorPalette?: "accent" | "red";
    confirmLabel?: string;
    message: string;
    onCancel: () => void;
    onConfirm: () => void;
    open: boolean;
    title: string;
};

function ConfirmDialog(props: ConfirmDialogProps) {
    const {
        colorPalette = "red",
        confirmLabel = "Confirm",
        message,
        open,
        title,
    } = props;

    return (
        <Dialog onClose={props.onCancel} open={open} role="alertdialog">
            <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                <DialogCloseTrigger />
            </DialogHeader>
            <DialogBody>{message}</DialogBody>
            <DialogFooter gap={2}>
                <Button onClick={props.onCancel} variant="outline">
                    Cancel
                </Button>
                <Button colorPalette={colorPalette} onClick={props.onConfirm}>
                    {confirmLabel}
                </Button>
            </DialogFooter>
        </Dialog>
    );
}

export { ConfirmDialog };
