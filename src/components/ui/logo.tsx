import { chakra } from "@chakra-ui/react";

/** Fills its parent, which sets the tile's background and the mark's color. */
function Logo() {
    // Keep the path in sync with public/favicon.svg.
    return (
        <chakra.svg
            aria-hidden={true}
            fill="currentColor"
            style={{ height: "100%", width: "100%" }}
            viewBox="0 0 32 32">
            <path d="M5 6v18l13-9zM18 22h9v4h-9z" />
        </chakra.svg>
    );
}

export { Logo };
