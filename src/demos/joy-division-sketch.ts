import { noisyLine } from "./noisy-line";

const WIDTH = 500;

const HEIGHT = 500;

function setup() {
    createCanvas(WIDTH, HEIGHT);
}

function draw() {
    background(15);
    frameRate(1);
    noLoop();
    joyDivisionSketch({ x: 0, y: 0 });
}

type SketchOptions = {
    x: number;
    y: number;
};

function joyDivisionSketch(options: SketchOptions) {
    const { x: sketchX, y: sketchY } = options;
    const sketchWidth = WIDTH;
    const sketchHeight = HEIGHT;

    push();
    beginClip();
    rect(sketchX, sketchY, sketchWidth, sketchHeight);
    endClip();

    const layer = createGraphics(sketchWidth, sketchHeight);

    layer.stroke(255);

    translate(sketchX, sketchY);

    const lineY = sketchWidth / 4;

    noisyLine(
        {
            x1: 0,
            x2: sketchX + sketchWidth,
            y1: lineY,
            y2: lineY,
            noiseIncrement: 10,
            noiseSeed: 1,
            stepSize: 0.5,
            stepJitter: 10,
            amplitude: 100,
        },
        layer
    );

    const echoCount = sketchWidth / 2;
    const echoSpacing = 1;

    for (let i = 0; i < echoCount; i++) {
        const offset = i * echoSpacing;
        const alpha = map(i, 0, echoCount - 1, 100, 0);

        tint(255, alpha);
        image(layer, 0, offset);
    }

    pop();
}
