import { noisyCircle } from "./noisy-circle";
import { range } from "./range";

const WIDTH = 500;

const HEIGHT = 500;

function setup() {
    createCanvas(WIDTH, HEIGHT);
}

function draw() {
    background(240);
    frameRate(1);
    noLoop();
    noisyCircleSketch({ x: 0, y: 0 });
}

type SketchOptions = {
    x: number;
    y: number;
};

function noisyCircleSketch(options: SketchOptions) {
    const { x: sketchX, y: sketchY } = options;
    const sketchWidth = WIDTH;
    const sketchHeight = HEIGHT;

    push();
    beginClip();
    rect(sketchX, sketchY, sketchWidth, sketchHeight);
    endClip();

    translate(sketchX, sketchY);

    const position = sketchWidth / 2;

    for (const diameterScale of range(0.1, 1, 0.1)) {
        noisyCircle({
            x: position,
            y: position,
            diameter: diameterScale * sketchWidth,
            amplitude: 5 + Math.pow(Math.PI * diameterScale, 3),
            angleStep: 10 + Math.PI * diameterScale,
        });
    }

    pop();
}
