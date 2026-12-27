import type { DatabaseSnapshot } from "@/lib/storage/database-service";
import { Export } from "@/lib/sketch/export";
import { DatabaseService } from "@/lib/storage/database-service";

const LAST_BACKUP_KEY = "p5pg-last-backup";

class Backup {
    static async download(): Promise<void> {
        const snapshot = await DatabaseService.exportAll();
        const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
            type: "application/json",
        });
        const date = new Date().toISOString().slice(0, 10);

        Export.download(blob, `p5pg-backup-${date}.json`);
        localStorage.setItem(LAST_BACKUP_KEY, String(Date.now()));
    }

    static getLastBackupAt(): null | number {
        const stored = Number(localStorage.getItem(LAST_BACKUP_KEY));

        return stored > 0 ? stored : null;
    }

    static parse(text: string): DatabaseSnapshot | null {
        try {
            const data = JSON.parse(text) as null | Partial<DatabaseSnapshot>;
            const isSnapshot = [
                data?.files,
                data?.projects,
                data?.versions,
            ].every(Array.isArray);

            return isSnapshot ? (data as DatabaseSnapshot) : null;
        } catch {
            return null;
        }
    }
}

export { Backup };
