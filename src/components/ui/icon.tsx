import type { ReactNode } from "react";
import { chakra } from "@chakra-ui/react";

type IconName =
    | "canvas"
    | "close"
    | "code"
    | "console"
    | "moon"
    | "more"
    | "pause"
    | "play"
    | "plus"
    | "restart"
    | "search"
    | "sun";

const PATHS: Record<IconName, ReactNode> = {
    canvas: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    code: <path d="m8 7-5 5 5 5M16 7l5 5-5 5" />,
    console: <path d="m5 7 5 5-5 5M12.5 18H19" />,
    moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" />,
    more: <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3" />,
    pause: <path d="M8 5v14M16 5v14" strokeWidth="3" />,
    play: <path d="M7 4.5v15l12-7.5z" fill="currentColor" />,
    plus: <path d="M12 5v14M5 12h14" />,
    restart: <path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5" />,
    search: (
        <>
            <circle cx="11" cy="11" r="6.5" />
            <path d="m16 16 4.5 4.5" />
        </>
    ),
    sun: (
        <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
        </>
    ),
};

type IconProps = {
    name: IconName;
    size?: string;
};

function Icon(props: IconProps) {
    const { name, size = "17px" } = props;

    return (
        <chakra.svg
            aria-hidden={true}
            fill="none"
            flexShrink={0}
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
            style={{ height: size, width: size }}
            viewBox="0 0 24 24">
            {PATHS[name]}
        </chakra.svg>
    );
}

export type { IconName };
export { Icon };
