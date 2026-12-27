import type { ChangeEvent, FocusEvent, FormEvent, RefObject } from "react";
import {
    Button,
    chakra,
    DialogBody,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    Input,
    Text,
} from "@chakra-ui/react";
import { isEmpty } from "lodash-es";
import { useId, useState } from "react";

type PromptFormProps = {
    allowEmpty?: boolean;
    confirmLabel: string;
    description?: string;
    initialValue?: string;
    inputRef: RefObject<HTMLInputElement | null>;
    label: string;
    onCancel: () => void;
    onConfirm: (value: string) => void;
    placeholder?: string;
    title: string;
    /** Returns an error message, or null when valid. */
    validate?: (value: string) => null | string;
};

function PromptForm(props: PromptFormProps) {
    const {
        allowEmpty = false,
        confirmLabel,
        description,
        initialValue = "",
        inputRef,
        label,
        onConfirm,
        placeholder,
        title,
        validate,
    } = props;
    const inputId = useId();
    const [value, setValue] = useState(initialValue);
    const trimmed = value.trim();
    const problem = validate?.(trimmed) ?? null;
    const canSubmit = problem == null && (allowEmpty || !isEmpty(trimmed));

    const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
        setValue(event.target.value);

    const handleFocus = (event: FocusEvent<HTMLInputElement>) =>
        event.target.select();

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        if (canSubmit) {
            onConfirm(trimmed);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
            </DialogHeader>
            <DialogBody display="grid" gap={2}>
                {description != null && (
                    <Text color="fg.muted" mb={2}>
                        {description}
                    </Text>
                )}
                <chakra.label fontWeight="semibold" htmlFor={inputId}>
                    {label}
                </chakra.label>
                <Input
                    autoComplete="off"
                    id={inputId}
                    onChange={handleChange}
                    onFocus={handleFocus}
                    placeholder={placeholder}
                    ref={inputRef}
                    value={value}
                />
                {problem != null && (
                    <Text color="fg.error" role="alert">
                        {problem}
                    </Text>
                )}
            </DialogBody>
            <DialogFooter gap={2}>
                <Button
                    onClick={props.onCancel}
                    type="button"
                    variant="outline">
                    Cancel
                </Button>
                <Button disabled={!canSubmit} type="submit">
                    {confirmLabel}
                </Button>
            </DialogFooter>
        </form>
    );
}

export type { PromptFormProps };
export { PromptForm };
