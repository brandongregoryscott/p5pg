import { ChakraProvider } from "@chakra-ui/react";
import { createRootRoute, Outlet } from "@tanstack/react-router";
import { system } from "@/theme";

const Route = createRootRoute({
    component: RootLayout,
});

function RootLayout() {
    return (
        <ChakraProvider value={system}>
            <Outlet />
        </ChakraProvider>
    );
}

export { Route };
