import { createFileRoute, redirect } from "@tanstack/react-router";

const Route = createFileRoute("/")({
    loader: () => {
        throw redirect({ to: "/projects" });
    },
});

export { Route };
