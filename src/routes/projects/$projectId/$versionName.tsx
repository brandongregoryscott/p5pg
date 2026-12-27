import { createFileRoute } from "@tanstack/react-router";
import type { LoadedProject } from "@/components/editor/use-editor-project";
import { EditorPage } from "@/components/editor/editor-page";
import { Autosave } from "@/lib/storage/autosave";
import { FileService } from "@/lib/storage/file-service";
import { ProjectService } from "@/lib/storage/project-service";
import { VersionService } from "@/lib/storage/version-service";

function VersionEditorPage() {
    const loaded = Route.useLoaderData();

    return <EditorPage key={loaded.project.id} {...loaded} />;
}

const Route = createFileRoute("/projects/$projectId/$versionName")({
    component: VersionEditorPage,
    loader: async (context): Promise<LoadedProject> => {
        const { projectId, versionName } = context.params;

        await Autosave.flush();

        const project = await ProjectService.get(projectId);

        if (project == null) {
            throw new Error("Project not found");
        }

        const version = await VersionService.getByName(projectId, versionName);

        if (version == null) {
            throw new Error(`Version "${versionName}" not found for project`);
        }

        return {
            activeVersionId: version.id,
            files: await FileService.list(version.id),
            project,
            versions: await VersionService.list(projectId),
        };
    },
});

export { Route };
