import { chakra } from "@chakra-ui/react";
import type { SandboxCanvas } from "@/lib/sketch/sandbox-messages";
import { Ruler } from "@/lib/ruler";

type CanvasRulersProps = {
    canvas: SandboxCanvas;
};

function CanvasRulers(props: CanvasRulersProps) {
    const { canvas } = props;

    const { displayHeight, displayWidth, height, left, top, width } = canvas;

    return (
        <chakra.svg
            aria-hidden={true}
            color="fg.muted"
            fontFamily="mono"
            fontSize="11.5px"
            height={`${displayHeight}px`}
            left={`${left}px`}
            overflow="visible"
            pointerEvents="none"
            position="absolute"
            top={`${top}px`}
            width={`${displayWidth}px`}>
            <rect
                fill="none"
                height="100%"
                stroke="var(--chakra-colors-border)"
                width="100%"
            />
            {Ruler.getTicks(width, displayWidth).map((tick) => (
                <g
                    key={`x${tick.value}`}
                    transform={`translate(${tick.offset * displayWidth} 0)`}>
                    <path
                        d={`M0 -2V${tick.isMajor ? -9 : -6}`}
                        stroke="currentColor"
                    />
                    {tick.isMajor && (
                        <text fill="currentColor" textAnchor="middle" y="-13">
                            {tick.value}
                        </text>
                    )}
                </g>
            ))}
            {Ruler.getTicks(height, displayHeight).map((tick) => (
                <g
                    key={`y${tick.value}`}
                    transform={`translate(0 ${tick.offset * displayHeight})`}>
                    <path
                        d={`M-2 0H${tick.isMajor ? -9 : -6}`}
                        stroke="currentColor"
                    />
                    {tick.isMajor && (
                        <text
                            dominantBaseline="central"
                            fill="currentColor"
                            textAnchor="end"
                            x="-12">
                            {tick.value}
                        </text>
                    )}
                </g>
            ))}
        </chakra.svg>
    );
}

export { CanvasRulers };
