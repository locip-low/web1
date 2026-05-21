const Player = {
  x: 320,
  y: 240,
  width: 24,
  height: 32,
  speed: CONFIG.playerSpeed,
  sprite: null,
  spriteLoaded: false,
  frameX: 0,
  frameY: 0,
  frameTimer: 0,
  frameInterval: 0.15,
  direction: 0,
  moving: false,

  init() {
    this.sprite = new Image();
    this.sprite.onload = () => { this.spriteLoaded = true; };
    this.sprite.src = 'assets/images/character_sprite.png';
  },

  update(dt, keys) {
    let dx = 0, dy = 0;

    if (keys['w'] || keys['arrowup']) { dy = -1; this.direction = 3; }
    if (keys['s'] || keys['arrowdown']) { dy = 1; this.direction = 0; }
    if (keys['a'] || keys['arrowleft']) { dx = -1; this.direction = 1; }
    if (keys['d'] || keys['arrowright']) { dx = 1; this.direction = 2; }

    this.moving = dx !== 0 || dy !== 0;

    if (this.moving) {
      if (dx !== 0 && dy !== 0) {
        dx *= 0.707;
        dy *= 0.707;
      }

      const newX = this.x + dx * this.speed;
      const newY = this.y + dy * this.speed;

      if (!Map.checkCollision(newX - this.width/2, newY - this.height + 4, this.width, this.height - 4)) {
        this.x = newX;
        this.y = newY;
      }

      this.frameTimer += dt;
      if (this.frameTimer >= this.frameInterval) {
        this.frameTimer = 0;
        this.frameX = (this.frameX + 1) % 4;
      }
    } else {
      this.frameX = 0;
      this.frameTimer = 0;
    }

    this.x = Math.max(16, Math.min(Map.width * CONFIG.tileSize - 16, this.x));
    this.y = Math.max(16, Math.min(Map.height * CONFIG.tileSize - 16, this.y));
  },

  render(ctx) {
    if (this.spriteLoaded) {
      const sw = this.sprite.width / 4;
      const sh = this.sprite.height / 4;
      ctx.drawImage(
        this.sprite,
        this.frameX * sw, this.direction * sh, sw, sh,
        this.x - this.width/2, this.y - this.height, this.width, this.height
      );
    } else {
      ctx.fillStyle = '#ff6b6b';
      ctx.fillRect(this.x - this.width/2, this.y - this.height, this.width, this.height);
      ctx.fillStyle = '#fff';
      ctx.fillRect(this.x - 4, this.y - this.height + 6, 8, 8);
    }
  }
};
