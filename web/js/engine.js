const Engine = {
  canvas: null,
  ctx: null,
  camera: { x: 0, y: 0 },
  keys: {},
  running: false,
  lastTime: 0,

  init() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = CONFIG.canvasWidth;
    this.canvas.height = CONFIG.canvasHeight;
    this.ctx.imageSmoothingEnabled = false;

    window.addEventListener('keydown', e => {
      this.keys[e.key.toLowerCase()] = true;
      e.preventDefault();
    });
    window.addEventListener('keyup', e => {
      this.keys[e.key.toLowerCase()] = false;
      e.preventDefault();
    });
  },

  start() {
    this.running = true;
    this.lastTime = performance.now();
    requestAnimationFrame(t => this.loop(t));
  },

  loop(time) {
    if (!this.running) return;
    const dt = (time - this.lastTime) / 1000;
    this.lastTime = time;
    this.update(dt);
    this.render();
    requestAnimationFrame(t => this.loop(t));
  },

  update(dt) {
    Player.update(dt, this.keys);
    this.updateCamera();
  },

  updateCamera() {
    this.camera.x = Player.x - this.canvas.width / 2;
    this.camera.y = Player.y - this.canvas.height / 2;
  },

  render() {
    const ctx = this.ctx;
    ctx.fillStyle = '#2d5a27';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.save();
    ctx.translate(-this.camera.x, -this.camera.y);

    Map.render(ctx);
    Player.render(ctx);

    ctx.restore();
  }
};
