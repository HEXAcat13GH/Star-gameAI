class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
  }

  onTap(handler) {
    this.canvas.addEventListener("pointerdown", (event) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) * this.canvas.width / rect.width;
      const y = (event.clientY - rect.top) * this.canvas.height / rect.height;
      handler(x, y);
    });
  }

  start(draw) {
    const frame = () => {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
      draw(this.ctx);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
}