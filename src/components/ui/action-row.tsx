import { chakra, Text } from "@chakra-ui/react";

type ActionRowProps = {
    description: string;
    isDanger?: boolean;
    label: string;
    onClick: () => void;
};

function ActionRow(props: ActionRowProps) {
    const { description, isDanger = false, label } = props;

    return (
        <chakra.button
            _hover={{ bg: "bg.muted" }}
            borderBottomWidth="1px"
            borderColor="border.muted"
            cursor="pointer"
            display="block"
            focusVisibleRing="inside"
            onClick={props.onClick}
            px={2}
            py={3}
            textAlign="left"
            type="button"
            w="100%">
            <Text color={isDanger ? "fg.error" : "fg"} fontWeight="semibold">
                {label}
            </Text>
            <Text color="fg.muted">{description}</Text>
        </chakra.button>
    );
}

export { ActionRow };
