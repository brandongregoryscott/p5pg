import { FileService } from "@/lib/storage/file-service";
import { useUIStore } from "@/stores/ui-store";

const SAVE_DELAY_MS = 500;

/** Call `flush` before reading files, so an edit still waiting isn't missed. */
class Autosave {
    static #pending = new Map<string, string>();

    static #timer: ReturnType<typeof setTimeout> | undefined;

    static #writing: Promise<void> = Promise.resolve();

    static flush(): Promise<void> {
        clearTimeout(this.#timer);

        const entries = [...this.#pending];

        this.#pending.clear();

        this.#writing = this.#writing
            .catch(() => {})
            .then(async () => {
                await Promise.all(
                    entries.map(([fileId, content]) =>
                        FileService.updateContent(fileId, content)
                    )
                );

                if (this.#pending.size === 0) {
                    useUIStore.getState().setSaveStatus("saved");
                }
            });

        return this.#writing;
    }

    static queue(fileId: string, content: string): void {
        this.#pending.set(fileId, content);
        useUIStore.getState().setSaveStatus("saving");
        clearTimeout(this.#timer);
        this.#timer = setTimeout(() => {
            void this.flush();
        }, SAVE_DELAY_MS);
    }
}

export { Autosave };
