import Phaser from "phaser";
import { Direction, TILE_SIZE, MAP_COLS, MAP_ROWS, PLAYER_FRAME_W, PLAYER_FRAME_H } from "./types";
import { SoundManager } from "./SoundManager";

const PLAYER_SPEED = 120;
const PLAYER_DISPLAY_W = 42;
const PLAYER_DISPLAY_H = 57;

export class Player {
  scene: Phaser.Scene;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Sprite;
  shadow: Phaser.GameObjects.Ellipse;
  direction: Direction = Direction.DOWN;
  isMoving = false;
  private keys: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    UP: Phaser.Input.Keyboard.Key;
    DOWN: Phaser.Input.Keyboard.Key;
    LEFT: Phaser.Input.Keyboard.Key;
    RIGHT: Phaser.Input.Keyboard.Key;
  };
  private canWalk: (x: number, y: number) => boolean;
  private sound: SoundManager;
  private bodyRadius = 8;

  public externalDx = 0;
  public externalDy = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    canWalk: (x: number, y: number) => boolean,
    sound: SoundManager
  ) {
    this.scene = scene;
    this.canWalk = canWalk;
    this.sound = sound;

    // Shadow ellipse under player
    this.shadow = scene.add.ellipse(0, 8, 22, 8, 0x000000, 0.25);

    // Player sprite from spritesheet
    this.sprite = scene.add.sprite(0, -10, "player_sheet", 0);
    this.sprite.setDisplaySize(PLAYER_DISPLAY_W, PLAYER_DISPLAY_H);

    // Create animations for 8 directions
    this.createAnimations();

    this.container = scene.add.container(x, y, [this.shadow, this.sprite]);
    this.container.setDepth(100);

    // Keyboard input
    const kb = scene.input.keyboard!;
    this.keys = {
      W: kb.addKey("W"),
      A: kb.addKey("A"),
      S: kb.addKey("S"),
      D: kb.addKey("D"),
      UP: kb.addKey("UP"),
      DOWN: kb.addKey("DOWN"),
      LEFT: kb.addKey("LEFT"),
      RIGHT: kb.addKey("RIGHT"),
    };
  }

  private createAnimations() {
    const scene = this.scene;
    const dirs = [
      { key: "walk_down", row: 0 },
      { key: "walk_down_left", row: 1 },
      { key: "walk_left", row: 2 },
      { key: "walk_up_left", row: 3 },
      { key: "walk_up", row: 4 },
      { key: "walk_up_right", row: 5 },
      { key: "walk_right", row: 6 },
      { key: "walk_down_right", row: 7 },
    ];
    dirs.forEach(({ key, row }) => {
      if (!scene.anims.exists(key)) {
        scene.anims.create({
          key,
          frames: scene.anims.generateFrameNumbers("player_sheet", {
            start: row * 3,
            end: row * 3 + 2,
          }),
          frameRate: 8,
          repeat: -1,
        });
      }
    });
  }

  private dirToAnimKey(dir: Direction): string {
    const map: Record<number, string> = {
      [Direction.DOWN]: "walk_down",
      [Direction.DOWN_LEFT]: "walk_down_left",
      [Direction.LEFT]: "walk_left",
      [Direction.UP_LEFT]: "walk_up_left",
      [Direction.UP]: "walk_up",
      [Direction.UP_RIGHT]: "walk_up_right",
      [Direction.RIGHT]: "walk_right",
      [Direction.DOWN_RIGHT]: "walk_down_right",
    };
    return map[dir] || "walk_down";
  }

  private angleToDirection(angle: number): Direction {
    if (angle < 0) angle += Math.PI * 2;
    const slice = Math.round(angle / (Math.PI / 4)) % 8;
    const map = [Direction.RIGHT, Direction.DOWN_RIGHT, Direction.DOWN, Direction.DOWN_LEFT, Direction.LEFT, Direction.UP_LEFT, Direction.UP, Direction.UP_RIGHT];
    return map[slice];
  }

  update(_time: number, delta: number) {
    let dx = 0;
    let dy = 0;

    if (this.keys.A.isDown || this.keys.LEFT.isDown) dx -= 1;
    if (this.keys.D.isDown || this.keys.RIGHT.isDown) dx += 1;
    if (this.keys.W.isDown || this.keys.UP.isDown) dy -= 1;
    if (this.keys.S.isDown || this.keys.DOWN.isDown) dy += 1;

    dx += this.externalDx;
    dy += this.externalDy;

    const len = Math.sqrt(dx * dx + dy * dy);
    if (len > 1) {
      dx /= len;
      dy /= len;
    }

    this.isMoving = len > 0.1;

    if (this.isMoving) {
      this.direction = this.angleToDirection(Math.atan2(dy, dx));

      this.sound.playFootstep();

      const speed = PLAYER_SPEED * (delta / 1000);

      // Per-axis collision: try X, then Y (enables wall sliding)
      const newX = this.container.x + dx * speed;
      const newY = this.container.y + dy * speed;

      // Check X axis (use player's center +/- bodyRadius)
      const testLeftX = newX - this.bodyRadius;
      const testRightX = newX + this.bodyRadius;
      const testTopY = this.container.y - this.bodyRadius;
      const testBottomY = this.container.y + this.bodyRadius;

      const canMoveX =
        this.canWalk(testLeftX, testTopY) &&
        this.canWalk(testLeftX, this.container.y) &&
        this.canWalk(testLeftX, testBottomY) &&
        this.canWalk(testRightX, testTopY) &&
        this.canWalk(testRightX, this.container.y) &&
        this.canWalk(testRightX, testBottomY);

      if (canMoveX) {
        this.container.x = Phaser.Math.Clamp(newX, this.bodyRadius, MAP_COLS * TILE_SIZE - this.bodyRadius);
      }

      // Check Y axis
      const testLeftY = this.container.x - this.bodyRadius;
      const testRightY = this.container.x + this.bodyRadius;

      const canMoveY =
        this.canWalk(testLeftY, newY - this.bodyRadius) &&
        this.canWalk(this.container.x, newY - this.bodyRadius) &&
        this.canWalk(testRightY, newY - this.bodyRadius) &&
        this.canWalk(testLeftY, newY + this.bodyRadius) &&
        this.canWalk(this.container.x, newY + this.bodyRadius) &&
        this.canWalk(testRightY, newY + this.bodyRadius);

      if (canMoveY) {
        this.container.y = Phaser.Math.Clamp(newY, this.bodyRadius, MAP_ROWS * TILE_SIZE - this.bodyRadius);
      }

      const animKey = this.dirToAnimKey(this.direction);
      if (this.sprite.anims.currentAnim?.key !== animKey) {
        this.sprite.play(animKey);
      }
    } else {
      this.sprite.stop();
      this.sprite.setFrame(this.direction * 3);
    }
  }

  getTileX(): number {
    return Math.floor(this.container.x / TILE_SIZE);
  }
  getTileY(): number {
    return Math.floor(this.container.y / TILE_SIZE);
  }
  getPixelX(): number {
    return this.container.x;
  }
  getPixelY(): number {
    return this.container.y;
  }
}
