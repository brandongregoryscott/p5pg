import type { ReactNode } from "react";
import { Box } from "@chakra-ui/react";

type PageHeaderProps = {
    children: ReactNode;
};

function PageHeader(props: PageHeaderProps) {
    const { children } = props;

    return (
        <Box
            alignItems="stretch"
            as="header"
            bg="bg"
            borderBottomWidth="1px"
            display="flex"
            flexShrink={0}
            h="52px">
            {children}
        </Box>
    );
}

export { PageHeader };
