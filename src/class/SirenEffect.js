export default class SirenEffect {
  constructor(ctx) {
    this.ctx = ctx;
    this.time = 0;
    this.isActive = false;
  }

  update(dt, isActive) {
    this.isActive = isActive;

    if (isActive) {
      this.time += dt;
    }
  }

  draw() {
    if (!this.isActive) return;

    const pulse = (Math.sin(this.time * 0.012) + 1) / 2;
    const width = this.ctx.canvas.width;
    const height = this.ctx.canvas.height;
    const radius = Math.hypot(width, height);

    this.ctx.save();

    const redGlow = this.ctx.createRadialGradient(
      0,
      height / 2,
      0,
      0,
      height / 2,
      radius,
    );
    redGlow.addColorStop(0, `rgba(255, 23, 68, ${0.14 * pulse})`);
    redGlow.addColorStop(1, "rgba(255, 23, 68, 0)");
    this.ctx.fillStyle = redGlow;
    this.ctx.fillRect(0, 0, width, height);

    const blueGlow = this.ctx.createRadialGradient(
      width,
      height / 2,
      0,
      width,
      height / 2,
      radius,
    );
    blueGlow.addColorStop(0, `rgba(30, 144, 255, ${0.14 * (1 - pulse)})`);
    blueGlow.addColorStop(1, "rgba(30, 144, 255, 0)");
    this.ctx.fillStyle = blueGlow;
    this.ctx.fillRect(0, 0, width, height);

    this.ctx.restore();
  }
}