/**
 * Critically damped (or lightly under-damped) spring for a scalar value.
 * `response` is the period in seconds (Apple's SwiftUI convention) and
 * `damping` the damping ratio: 1 settles without overshoot.
 */
export class Spring {
  value: number;
  velocity = 0;
  target: number;

  constructor(
    value: number,
    public response = 0.35,
    public damping = 1,
  ) {
    this.value = value;
    this.target = value;
  }

  /** Jump to a value with no motion (reduced motion, initial state). */
  snap(value: number): void {
    this.value = value;
    this.target = value;
    this.velocity = 0;
  }

  /** Advance by dt seconds. Returns true while still moving. */
  step(dt: number): boolean {
    if (this.settled()) {
      this.value = this.target;
      this.velocity = 0;
      return false;
    }
    const stiffness = ((2 * Math.PI) / this.response) ** 2;
    const dampingCoefficient = (4 * Math.PI * this.damping) / this.response;
    // Semi-implicit Euler in small sub-steps for stability at low frame rates.
    const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
    const h = dt / steps;
    for (let i = 0; i < steps; i += 1) {
      const force =
        -stiffness * (this.value - this.target) -
        dampingCoefficient * this.velocity;
      this.velocity += force * h;
      this.value += this.velocity * h;
    }
    return !this.settled();
  }

  settled(): boolean {
    return (
      Math.abs(this.value - this.target) < 0.0005 &&
      Math.abs(this.velocity) < 0.0005
    );
  }
}

/** Where a flicked value would come to rest (WWDC18 "project" momentum). */
export function project(velocity: number, decelerationRate = 0.998): number {
  return ((velocity / 1000) * decelerationRate) / (1 - decelerationRate);
}
