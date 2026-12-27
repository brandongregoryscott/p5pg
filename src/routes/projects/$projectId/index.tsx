import { createFileRoute, redirect } from "@tanstack/react-router";
import { first } from "lodash-es";
import { VersionService } from "@/lib/storage/version-service";

const Route = createFileRoute("/projects/$projectId/")({
    loader: async (context) => {
        const { projectId } = context.params;
        const latestVersion = first(await VersionService.list(projectId));

        if (latestVersion == null) {
            throw new Error("No versions found for project");
        }

        throw redirect({
            params: { projectId, versionName: latestVersion.name },
            to: "/projects/$projectId/$versionName",
        });
    },
});

export { Route };
