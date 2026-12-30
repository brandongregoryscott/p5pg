import type { SeedDemo } from "@/lib/storage/database-service";
import { DemoFiles } from "@/lib/demo-files";

const DEFAULT_SKETCH = `function setup(): void {
  createCanvas(400, 400);
}

function draw(): void {
  background(240);
  fill(168, 85, 247);
  noStroke();
  circle(mouseX, mouseY, 40);
}
`;

const DEMO_PROJECTS: SeedDemo[] = [
    {
        files: DemoFiles.collect("noisy-waveform"),
        id: "noisy-waveform",
        name: "Noisy Waveform",
    },
    {
        files: DemoFiles.collect("noisy-circle"),
        id: "noisy-circle",
        name: "Noisy Circle",
    },
    {
        files: DemoFiles.collect("grid-pattern"),
        id: "grid-pattern",
        name: "Grid Pattern",
    },
    {
        files: DemoFiles.collect("joy-division"),
        id: "joy-division",
        name: "Joy Division",
    },
    {
        files: DemoFiles.collect("circle-takes-the-square"),
        id: "circle-takes-the-square",
        name: "Circle Takes the Square",
    },
];

export { DEFAULT_SKETCH, DEMO_PROJECTS };
