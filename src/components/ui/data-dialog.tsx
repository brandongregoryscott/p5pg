import type { ChangeEvent } from "react";
import {
    Box,
    Button,
    DialogBody,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    Text,
} from "@chakra-ui/react";
import { useRef, useState } from "react";
import type { DatabaseSnapshot } from "@/lib/storage/database-service";
import { ActionRow } from "@/components/ui/action-row";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Dialog } from "@/components/ui/dialog";
import { DateUtils } from "@/lib/date-utils";
import { DEMO_PROJECTS } from "@/lib/seed";
import { Autosave } from "@/lib/storage/autosave";
import { Backup } from "@/lib/storage/backup";
import { DatabaseService } from "@/lib/storage/database-service";

type DataDialogProps = {
    onChange: () => void;
    onClose: () => void;
    open: boolean;
};

function DataDialog(props: DataDialogProps) {
    const { onChange, onClose, open } = props;

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [status, setStatus] = useState<null | string>(null);
    const [snapshot, setSnapshot] = useState<DatabaseSnapshot | null>(null);
    const [isClearing, setIsClearing] = useState(false);

    const lastBackupAt = open ? Backup.getLastBackupAt() : null;

    const handleClose = () => {
        setStatus(null);
        onClose();
    };

    const handleBackup = async () => {
        await Autosave.flush();
        await Backup.download();
        setStatus("Backup downloaded.");
    };

    const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
        const input = event.target;
        const file = input.files?.[0];

        if (file == null) {
            return;
        }

        const parsed = Backup.parse(await file.text());

        // Reset so the same file can be selected again.
        input.value = "";
        setSnapshot(parsed);
        setStatus(
            parsed == null
                ? `${file.name} is not a p5pg backup. Nothing was changed.`
                : null
        );
    };

    const handleRestore = async () => {
        if (snapshot == null) {
            return;
        }

        setSnapshot(null);
        await Autosave.flush();

        try {
            await DatabaseService.importAll(snapshot);
        } catch {
            setStatus("That backup couldn't be read. Nothing was changed.");

            return;
        }

        handleClose();
        onChange();
    };

    const handleDemos = async () => {
        await DatabaseService.seedProjects(DEMO_PROJECTS);
        setStatus("Demo sketches are back.");
        onChange();
    };

    const handleClear = async () => {
        await Autosave.flush();
        await DatabaseService.clear();
        setIsClearing(false);
        handleClose();
        onChange();
    };

    const handleAskClear = () => setIsClearing(true);

    const handleCancelClear = () => setIsClearing(false);

    const handleCancelRestore = () => setSnapshot(null);

    const handleChooseFile = () => fileInputRef.current?.click();

    return (
        <>
            <Dialog onClose={handleClose} open={open} size="sm">
                <DialogHeader>
                    <DialogTitle>Your data</DialogTitle>
                </DialogHeader>
                <DialogBody>
                    <Text color="fg.muted" mb={4}>
                        Everything is stored in this browser.{" "}
                        {lastBackupAt == null
                            ? "You haven't backed up yet."
                            : `Last backup: ${DateUtils.getTimeAgo(lastBackupAt)}.`}
                    </Text>
                    <Box
                        borderColor="border.muted"
                        borderTopWidth="1px"
                        mx={-2}>
                        <ActionRow
                            description="Saves every sketch and version as JSON"
                            label="Back up to a file"
                            onClick={handleBackup}
                        />
                        <ActionRow
                            description="Replaces everything here with the backup"
                            label="Restore from a file"
                            onClick={handleChooseFile}
                        />
                        <ActionRow
                            description="Adds back any demos you deleted"
                            label="Restore demo sketches"
                            onClick={handleDemos}
                        />
                        <ActionRow
                            description="Deletes every sketch and version"
                            isDanger={true}
                            label="Clear everything"
                            onClick={handleAskClear}
                        />
                    </Box>
                    <Text aria-live="polite" minH="20px" mt={3}>
                        {status}
                    </Text>
                    <input
                        accept=".json"
                        aria-label="Backup file"
                        hidden={true}
                        onChange={handleFile}
                        ref={fileInputRef}
                        type="file"
                    />
                </DialogBody>
                <DialogFooter>
                    <Button onClick={handleClose} variant="outline">
                        Close
                    </Button>
                </DialogFooter>
            </Dialog>

            <ConfirmDialog
                colorPalette="accent"
                confirmLabel="Replace everything"
                message={`This backup has ${snapshot?.projects.length ?? 0} sketches. They will replace everything stored here now.`}
                onCancel={handleCancelRestore}
                onConfirm={handleRestore}
                open={snapshot != null}
                title="Restore this backup?"
            />
            <ConfirmDialog
                confirmLabel="Delete everything"
                message="Every sketch and version will be deleted from this browser. This cannot be undone, so back up first if you might want them."
                onCancel={handleCancelClear}
                onConfirm={handleClear}
                open={isClearing}
                title="Clear everything?"
            />
        </>
    );
}

export { DataDialog };
