import { chakra } from "@chakra-ui/react";
import type { RulerTick } from "@/lib/ruler";
import type { SandboxCanvas } from "@/lib/sketch/sandbox-messages";
import { Ruler } from "@/lib/ruler";

type CanvasGridProps = {
    canvas: SandboxCanvas;
};

function CanvasGrid(props: CanvasGridProps) {
    const { canvas } = props;

    const { displayHeight, displayWidth, height, left, top, width } = canvas;

    const getPath = (isMajor: boolean): string => {
        // The canvas edges already have a frame.
        const isLine = (tick: RulerTick) =>
            tick.isMajor === isMajor && tick.offset > 0 && tick.offset < 1;

        const columns = Ruler.getTicks(width, displayWidth)
            .filter(isLine)
            .map((tick) => `M${tick.offset * displayWidth} 0V${displayHeight}`);
        const rows = Ruler.getTicks(height, displayHeight)
            .filter(isLine)
            .map((tick) => `M0 ${tick.offset * displayHeight}H${displayWidth}`);

        return [...columns, ...rows].join("");
    };

    const majorPath = getPath(true);
    const minorPath = getPath(false);

    return (
        <chakra.svg
            aria-hidden={true}
            data-testid="canvas-grid"
            fill="none"
            height={`${displayHeight}px`}
            left={`${left}px`}
            pointerEvents="none"
            position="absolute"
            shapeRendering="crispEdges"
            top={`${top}px`}
            width={`${displayWidth}px`}>
            {/* A light line beside each dark one, so the grid shows on any
                sketch color. */}
            <g stroke="white" transform="translate(1 1)">
                <path d={minorPath} opacity={0.12} />
                <path d={majorPath} opacity={0.4} />
            </g>
            <g stroke="black">
                <path d={minorPath} opacity={0.12} />
                <path d={majorPath} opacity={0.4} />
            </g>
        </chakra.svg>
    );
}

export { CanvasGrid };
