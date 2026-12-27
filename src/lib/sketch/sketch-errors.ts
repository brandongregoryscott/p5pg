import { first } from "lodash-es";

type ErrorLocation = {
    column: number;
    fileName: string;
    line: number;
};

type SketchError = {
    message: string;
} & ErrorLocation;

type ParsedError = {
    location: ErrorLocation | null;
    message: string;
    moreCount: number;
};

const LOCATED_ERROR = /^(.+?):(\d+):(\d+) — (.*)$/;

class SketchErrors {
    static format(error: SketchError): string {
        return `${error.fileName}:${error.line}:${error.column} — ${error.message}`;
    }

    static parse(text: string): ParsedError {
        const lines = text.split("\n");
        const match = LOCATED_ERROR.exec(first(lines) ?? "");

        if (match == null) {
            return { location: null, message: text, moreCount: 0 };
        }

        const [, fileName, line, column, message] = match;

        return {
            location: { column: Number(column), fileName, line: Number(line) },
            message,
            moreCount: lines
                .slice(1)
                .filter((other) => LOCATED_ERROR.test(other)).length,
        };
    }
}

export type { ErrorLocation, SketchError };
export { SketchErrors };
