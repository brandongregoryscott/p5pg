import "@fontsource-variable/archivo";
import "@fontsource-variable/spline-sans-mono";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { routeTree } from "./generated/route-tree";

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
    // eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- interface required for declaration merging
    interface Register {
        router: typeof router;
    }
}

const rootEl = document.getElementById("root");

if (rootEl == null) {
    throw new Error("Root element not found");
}

createRoot(rootEl).render(
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>
);
