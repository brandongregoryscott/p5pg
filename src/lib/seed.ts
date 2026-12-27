import type { SeedDemo } from "@/lib/storage/database-service";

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
        files: [
            {
                content: `// Bouncing Ball
// Click to change direction!

let x, y;
let xspeed, yspeed;
let ballSize = 40;

function setup() {
  createCanvas(400, 400);
  x = width / 2;
  y = height / 2;
  xspeed = 3;
  yspeed = 2;
}

function draw() {
  background(240);

  // Draw ball with purple accent
  fill(168, 85, 247);
  noStroke();
  circle(x, y, ballSize);

  // Move
  x += xspeed;
  y += yspeed;

  // Bounce off walls
  if (x > width - ballSize / 2 || x < ballSize / 2) {
    xspeed *= -1;
  }
  if (y > height - ballSize / 2 || y < ballSize / 2) {
    yspeed *= -1;
  }
}

function mousePressed() {
  // Randomize direction on click
  xspeed = random(-5, 5);
  yspeed = random(-5, 5);
}
`,
                isEntry: true,
                name: "sketch.js",
            },
        ],
        id: "demo-bouncing-ball",
        name: "Bouncing Ball",
    },
    {
        files: [
            {
                content: `// Particle System (TypeScript)
// Move your mouse to emit particles

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
  update(): void;
  draw(): void;
}

let particles: Particle[] = [];

function setup(): void {
  createCanvas(400, 400);
  noStroke();
}

function draw(): void {
  // Slightly transparent bg for trailing effect
  background(240, 240, 240, 200);

  // Emit particles near mouse
  for (let i = 0; i < 2; i++) {
    particles.push(createParticle(mouseX, mouseY));
  }

  // Update and draw
  for (let i = particles.length - 1; i >= 0; i--) {
    particles[i].update();
    particles[i].draw();

    // Remove dead particles
    if (particles[i].life <= 0) {
      particles.splice(i, 1);
    }
  }
}

function createParticle(x: number, y: number): Particle {
  return {
    x: x + random(-10, 10),
    y: y + random(-10, 10),
    vx: random(-2, 2),
    vy: random(-3, -1),
    life: 255,
    size: random(5, 15),
    update(this: Particle): void {
      this.x += this.vx;
      this.y += this.vy;
      this.vy += 0.05; // gravity
      this.life -= 3;
    },
    draw(this: Particle): void {
      fill(168, 85, 247, this.life);
      circle(this.x, this.y, this.size);
    },
  };
}

function mousePressed(): void {
  // Burst on click
  for (let i = 0; i < 20; i++) {
    let p = createParticle(mouseX, mouseY);
    p.vx = random(-5, 5);
    p.vy = random(-5, 5);
    particles.push(p);
  }
}
`,
                isEntry: true,
                name: "sketch.ts",
            },
        ],
        id: "demo-particle-system",
        name: "Particle System",
    },
    {
        files: [
            {
                content: `// Drawing App
// Draw with your mouse, press Space to clear

let brushColor;
let brushSize = 8;

function setup() {
  createCanvas(400, 400);
  background(255);
  brushColor = color(168, 85, 247);
}

function draw() {
  if (mouseIsPressed) {
    stroke(brushColor);
    strokeWeight(brushSize);
    line(pmouseX, pmouseY, mouseX, mouseY);
  }

  // Draw brush preview
  noStroke();
  fill(brushColor);
  circle(mouseX, mouseY, brushSize);
}

function keyPressed() {
  if (key === ' ') {
    background(255);
  }
  // Change brush size with arrow keys
  if (keyCode === UP_ARROW && brushSize < 50) {
    brushSize += 2;
  }
  if (keyCode === DOWN_ARROW && brushSize > 2) {
    brushSize -= 2;
  }
}
`,
                isEntry: true,
                name: "sketch.js",
            },
        ],
        id: "demo-drawing-app",
        name: "Drawing App",
    },
    {
        files: [
            {
                content: `// Flock manager — creates and updates all boids
// Uses the Boid class from boid.js (loaded before this file)

function createFlock(num) {
  var flock = [];
  for (var i = 0; i < num; i++) {
    flock.push(new Boid(random(width), random(height)));
  }
  return flock;
}
`,
                isEntry: false,
                name: "flock.js",
            },
            {
                content: `// Boid class — individual flocking agent
// Implements separation, alignment, and cohesion

function Boid(x, y) {
  this.position = createVector(x, y);
  this.velocity = p5.Vector.random2D();
  this.velocity.setMag(random(2, 4));
  this.acceleration = createVector(0, 0);
  this.maxForce = 0.2;
  this.maxSpeed = 4;
  this.perception = 50;
  this.size = 6;
}

Boid.prototype.edges = function() {
  // Wrap around edges
  if (this.position.x > width) this.position.x = 0;
  if (this.position.x < 0) this.position.x = width;
  if (this.position.y > height) this.position.y = 0;
  if (this.position.y < 0) this.position.y = height;
};

Boid.prototype.flock = function(boids) {
  var sep = this.separate(boids);
  var ali = this.align(boids);
  var coh = this.cohere(boids);

  sep.mult(1.5);  // separation weight
  ali.mult(1.0);  // alignment weight
  coh.mult(1.0);  // cohesion weight

  this.acceleration.add(sep);
  this.acceleration.add(ali);
  this.acceleration.add(coh);
};

Boid.prototype.separate = function(boids) {
  var steering = createVector(0, 0);
  var total = 0;
  for (var i = 0; i < boids.length; i++) {
    var d = p5.Vector.dist(this.position, boids[i].position);
    if (d > 0 && d < this.perception / 2) {
      var diff = p5.Vector.sub(this.position, boids[i].position);
      diff.div(d * d);
      steering.add(diff);
      total++;
    }
  }
  if (total > 0) {
    steering.div(total);
    steering.setMag(this.maxSpeed);
    steering.sub(this.velocity);
    steering.limit(this.maxForce);
  }
  return steering;
};

Boid.prototype.align = function(boids) {
  var steering = createVector(0, 0);
  var total = 0;
  for (var i = 0; i < boids.length; i++) {
    var d = p5.Vector.dist(this.position, boids[i].position);
    if (d > 0 && d < this.perception) {
      steering.add(boids[i].velocity);
      total++;
    }
  }
  if (total > 0) {
    steering.div(total);
    steering.setMag(this.maxSpeed);
    steering.sub(this.velocity);
    steering.limit(this.maxForce);
  }
  return steering;
};

Boid.prototype.cohere = function(boids) {
  var steering = createVector(0, 0);
  var total = 0;
  for (var i = 0; i < boids.length; i++) {
    var d = p5.Vector.dist(this.position, boids[i].position);
    if (d > 0 && d < this.perception) {
      steering.add(boids[i].position);
      total++;
    }
  }
  if (total > 0) {
    steering.div(total);
    steering.sub(this.position);
    steering.setMag(this.maxSpeed);
    steering.sub(this.velocity);
    steering.limit(this.maxForce);
  }
  return steering;
};

Boid.prototype.update = function() {
  this.velocity.add(this.acceleration);
  this.velocity.limit(this.maxSpeed);
  this.position.add(this.velocity);
  this.acceleration.mult(0);
};

Boid.prototype.show = function() {
  var angle = this.velocity.heading();
  fill(168, 85, 247, 200);
  noStroke();
  push();
  translate(this.position.x, this.position.y);
  rotate(angle);
  beginShape();
  vertex(this.size, 0);
  vertex(-this.size * 0.7, -this.size * 0.5);
  vertex(-this.size * 0.3, 0);
  vertex(-this.size * 0.7, this.size * 0.5);
  endShape(CLOSE);
  pop();
};
`,
                isEntry: false,
                name: "boid.js",
            },
            {
                content: `// Flocking Simulation
// A multi-file demo: boid.js + flock.js + sketch.js
// Move your mouse to attract the flock

var flock;

function setup() {
  createCanvas(400, 400);
  flock = createFlock(60);
}

function draw() {
  background(240);

  for (var i = 0; i < flock.length; i++) {
    flock[i].edges();
    flock[i].flock(flock);
    flock[i].update();
    flock[i].show();

    // Gentle attraction toward mouse position
    var mouse = createVector(mouseX, mouseY);
    var steer = p5.Vector.sub(mouse, flock[i].position);
    steer.setMag(0.03);
    flock[i].acceleration.add(steer);
  }
}

function mousePressed() {
  // Scatter the flock on click
  for (var i = 0; i < flock.length; i++) {
    var scatter = p5.Vector.random2D();
    scatter.setMag(random(5, 10));
    flock[i].velocity.add(scatter);
  }
}
`,
                isEntry: true,
                name: "sketch.js",
            },
        ],
        id: "demo-flocking-simulation",
        name: "Flocking Simulation",
    },
];

export { DEFAULT_SKETCH, DEMO_PROJECTS };
