const WIDTH = 500;

const HEIGHT = 500;

function setup() {
    createCanvas(WIDTH, HEIGHT);
}

function draw() {
    background(240);
    frameRate(1);
    noLoop();
    circleTakesTheSquareSketch({ x: 0, y: 0 });
}

type SketchOptions = {
    x: number;
    y: number;
};

function circleTakesTheSquareSketch(options: SketchOptions) {
    const { x: sketchX, y: sketchY } = options;
    const sketchWidth = WIDTH;
    const sketchHeight = HEIGHT;

    push();
    beginClip();
    rect(sketchX, sketchY, sketchWidth, sketchHeight);
    endClip();

    translate(sketchX, sketchY);

    const center = sketchWidth / 2;
    const diameter = sketchWidth;

    beginClip({ invert: true });
    rect(center, center, diameter);
    circle(center, center, center * 0.8);
    endClip();

    const layer = createGraphics(sketchWidth, sketchHeight);

    layer.fill(0);
    layer.circle(center, center, diameter);

    const echoCount = 5;
    const echoSpacing = sketchWidth / 5;

    for (let i = 0; i < echoCount; i++) {
        const offset = i * echoSpacing;
        const alpha = map(i, 0, echoCount - 1, 100, 0);

        tint(255, alpha);
        image(layer, 0, offset);
    }

    pop();
}
