import type { ReactNode } from "react";
import { Button } from "@chakra-ui/react";

type HeaderButtonProps = {
    children: ReactNode;
    label?: string;
    onClick: () => void;
};

function HeaderButton(props: HeaderButtonProps) {
    const { children, label } = props;

    return (
        <Button
            _hover={{ bg: "accent.solid", color: "accent.contrast" }}
            aria-label={label}
            borderLeftColor="border"
            borderLeftWidth="1px"
            focusVisibleRing="inside"
            h="100%"
            onClick={props.onClick}
            title={label}
            variant="ghost">
            {children}
        </Button>
    );
}

export { HeaderButton };
