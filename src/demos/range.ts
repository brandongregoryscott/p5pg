export function range(start: number, end?: number, step?: number): number[] {
    // range(end) form: count from 0 to the single argument
    const resolvedStart = end === undefined ? 0 : start;
    const resolvedEnd = end === undefined ? start : end;

    // Count downward by default when start is past end
    const resolvedStep = step ?? (resolvedStart < resolvedEnd ? 1 : -1);

    // A step of 0 repeats start; still needs a non-zero divisor for length
    const length = Math.max(
        Math.ceil(
            (resolvedEnd - resolvedStart) /
                (resolvedStep === 0 ? 1 : resolvedStep)
        ),
        0
    );
    const result: number[] = [];

    let value = resolvedStart;

    for (let index = 0; index < length; index++) {
        result.push(value);
        value += resolvedStep;
    }

    return result;
}
