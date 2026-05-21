const Map = {
  width: 40,
  height: 30,
  tiles: [],
  collisionMap: [],
  mapImage: null,
  mapLoaded: false,

  init() {
    for (let y = 0; y < this.height; y++) {
      this.tiles[y] = [];
      this.collisionMap[y] = [];
      for (let x = 0; x < this.width; x++) {
        const r = Math.random();
        this.tiles[y][x] = r < 0.6 ? 0 : r < 0.85 ? 1 : r < 0.95 ? 2 : 3;
        this.collisionMap[y][x] = this.tiles[y][x] >= 2 ? 1 : 0;
      }
    }

    this.mapImage = new Image();
    this.mapImage.onload = () => { this.mapLoaded = true; };
    this.mapImage.src = 'assets/images/map.png';
  },

  checkCollision(x, y, w, h) {
    const left = Math.floor(x / CONFIG.tileSize);
    const right = Math.floor((x + w) / CONFIG.tileSize);
    const top = Math.floor(y / CONFIG.tileSize);
    const bottom = Math.floor((y + h) / CONFIG.tileSize);

    for (let cy = top; cy <= bottom; cy++) {
      for (let cx = left; cx <= right; cx++) {
        if (cy >= 0 && cy < this.height && cx >= 0 && cx < this.width) {
          if (this.collisionMap[cy][cx] === 1) return true;
        } else {
          return true;
        }
      }
    }
    return false;
  },

  render(ctx) {
    if (this.mapLoaded) {
      ctx.drawImage(this.mapImage, 0, 0, this.width * CONFIG.tileSize, this.height * CONFIG.tileSize);
    } else {
      for (let y = 0; y < this.height; y++) {
        for (let x = 0; x < this.width; x++) {
          const colors = ['#4a7c3f', '#5a8c4a', '#3d5a2e', '#2d4a1e'];
          ctx.fillStyle = colors[this.tiles[y][x]];
          ctx.fillRect(x * CONFIG.tileSize, y * CONFIG.tileSize, CONFIG.tileSize, CONFIG.tileSize);
        }
      }
    }
  }
};
