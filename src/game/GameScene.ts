import Phaser from "phaser";
import {
  TileType,
  TILE_SIZE,
  MAP_COLS,
  MAP_ROWS,
  INTERACT_DISTANCE,
  PLAYER_FRAME_W,
  PLAYER_FRAME_H,
} from "./types";
import { BUILDINGS } from "./Buildings";
import { Player } from "./Player";
import { generateMap, MapData } from "./MapGenerator";
import { useGameStore } from "@/store/gameStore";

const MAP_W = MAP_COLS * TILE_SIZE;
const MAP_H = MAP_ROWS * TILE_SIZE;
const BUILDING_SCALE = 1.5;

export class GameScene extends Phaser.Scene {
  public player!: Player;
  private mapData!: MapData;
  private buildingSprites: Phaser.GameObjects.Image[] = [];
  private buildingBodies: Phaser.Physics.Arcade.StaticBody[] = [];
  private lastNearBuilding: string | null = null;
  private particles: Phaser.GameObjects.Particles.ParticleEmitter[] = [];
  private waterTime = 0;
  private highlightGraphics!: Phaser.GameObjects.Graphics;
  private pulseTime = 0;
  private isEntering = false;
  private interactKey!: Phaser.Input.Keyboard.Key;
  private nearMessageBoard = false;
  private boardSprite!: Phaser.GameObjects.Image;
  private boardX = 0;
  private boardY = 0;

  constructor() {
    super({ key: "GameScene" });
  }

  preload() {
    this.load.image("map_ground", "/sprites/map_ground.png");
    this.load.image("blog", "/sprites/blog.png");
    this.load.image("diary", "/sprites/diary.png");
    this.load.image("projects", "/sprites/projects.png");
    this.load.image("notes", "/sprites/notes.png");
    this.load.image("about", "/sprites/about.png");
    this.load.image("board", "/sprites/board.png");
    this.load.spritesheet("player_sheet", "/sprites/player.png", {
      frameWidth: PLAYER_FRAME_W,
      frameHeight: PLAYER_FRAME_H,
    });
  }

  create() {
    this.isEntering = false;
    this.mapData = generateMap();

    // World bounds
    this.physics.world.setBounds(0, 0, MAP_W, MAP_H);

    // Draw the real pixel-art map as background
    const mapImg = this.add.image(MAP_W / 2, MAP_H / 2, "map_ground");
    mapImg.setDisplaySize(MAP_W, MAP_H);
    mapImg.setDepth(0);

    // Place building sprites on the map
    this.placeBuildings();

    // Place message board sprite
    this.placeMessageBoard();

    // Create player
    const savedPos = useGameStore.getState();
    const spawnX = savedPos.lastPlayerX ?? (this.mapData.playerSpawn.x * TILE_SIZE + TILE_SIZE / 2);
    const spawnY = savedPos.lastPlayerY ?? (this.mapData.playerSpawn.y * TILE_SIZE + TILE_SIZE / 2);
    this.player = new Player(this, spawnX, spawnY);

    // Camera setup
    this.cameras.main.setBounds(0, 0, MAP_W, MAP_H);
    this.cameras.main.startFollow(this.player.container, true, 0.08, 0.08);
    this.cameras.main.setZoom(1);

    // Input
    this.interactKey = this.input.keyboard!.addKey("E");

    // Highlight graphics for building proximity
    this.highlightGraphics = this.add.graphics();
    this.highlightGraphics.setDepth(200);

    // Firefly particles
    this.createParticles();

    // Water shimmer overlay (on top of map image)
    this.drawWaterOverlay();

    // Window fallback for E/Enter
    window.addEventListener("keydown", (e: KeyboardEvent) => {
      if ((e.key === "e" || e.key === "E" || e.key === "Enter") && !this.isEntering) {
        this.enterBuilding();
      }
    });

    useGameStore.getState().setGameReady(true);
  }

  private placeBuildings() {
    BUILDINGS.forEach((b) => {
      const s = b.scale ?? BUILDING_SCALE;
      const px = (b.tileX + b.width / 2) * TILE_SIZE;
      const py = (b.tileY + b.height / 2) * TILE_SIZE;

      // Sprite
      const sprite = this.add.image(px, py, b.spriteKey);
      sprite.setDepth(60);
      const displayW = b.width * TILE_SIZE * s;
      const displayH = b.height * TILE_SIZE * s;
      sprite.setDisplaySize(displayW, displayH);
      this.buildingSprites.push(sprite);

      // Physics body for collision detection (invisible zone in front of building)
      const zone = this.add.zone(px, py + displayH * 0.3, displayW + 16, displayH * 0.4);
      this.physics.add.existing(zone, true);
      this.buildingBodies.push(zone.body as Phaser.Physics.Arcade.StaticBody);
    });
  }

  private placeMessageBoard() {
    this.boardX = MAP_W / 2 + 29;
    this.boardY = MAP_H / 2 + 48;
    this.boardSprite = this.add.image(this.boardX, this.boardY, "board");
    this.boardSprite.setDepth(70);
    this.boardSprite.setDisplaySize(96, 80);
  }

  private createParticles() {
    const particleGfx = this.make.graphics({ x: 0, y: 0 });
    particleGfx.fillStyle(0xffffff, 1);
    particleGfx.fillCircle(2, 2, 2);
    particleGfx.generateTexture("particle", 4, 4);
    particleGfx.destroy();
    const emitter = this.add.particles(0, 0, "particle", {
      x: { min: 0, max: MAP_W },
      y: { min: 0, max: MAP_H },
      speed: { min: 2, max: 8 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.8, end: 0 },
      alpha: { start: 0.6, end: 0 },
      lifespan: { min: 4000, max: 8000 },
      frequency: 500,
      quantity: 1,
      tint: [0xffffaa, 0xffcc88, 0xffeedd, 0xaaffaa],
      blendMode: "ADD",
    });
    emitter.setDepth(150);
    this.particles.push(emitter);
  }

  private drawWaterOverlay() {
    const waterGfx = this.add.graphics();
    waterGfx.setDepth(10);
    waterGfx.setAlpha(0.25);
    const waterTiles: { x: number; y: number; offset: number }[] = [];
    for (let row = 0; row < MAP_ROWS; row++) {
      for (let col = 0; col < MAP_COLS; col++) {
        if (this.mapData.tiles[row][col] === TileType.WATER) {
          waterTiles.push({
            x: col * TILE_SIZE,
            y: row * TILE_SIZE,
            offset: Math.random() * Math.PI * 2,
          });
        }
      }
    }
    this.time.addEvent({
      delay: 50,
      loop: true,
      callback: () => {
        waterGfx.clear();
        this.waterTime += 0.05;
        waterTiles.forEach(({ x, y, offset }) => {
          const shimmer = Math.sin(this.waterTime + offset) * 0.3 + 0.7;
          waterGfx.fillStyle(0xaaddff, shimmer * 0.25);
          waterGfx.fillRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        });
      },
    });
  }

  update(_time: number, delta: number) {
    if (this.isEntering) return;
    this.player.update(_time, delta);
    this.pulseTime += delta * 0.003;
    this.checkBuildingProximity();

    // Message board proximity
    const bDist = Phaser.Math.Distance.Between(
      this.player.getPixelX(), this.player.getPixelY(),
      this.boardX, this.boardY,
    );
    const wasNearBoard = this.nearMessageBoard;
    this.nearMessageBoard = bDist < 48;
    if (this.nearMessageBoard && !wasNearBoard) {
      useGameStore.getState().setNearbyBuilding("board");
    } else if (!this.nearMessageBoard && wasNearBoard) {
      useGameStore.getState().setNearbyBuilding(null);
    }

    // Save position
    useGameStore.getState().savePlayerPosition(
      this.player.getPixelX(), this.player.getPixelY(),
    );

    // E key interaction
    if (this.interactKey && Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      this.enterBuilding();
    }
  }

  private checkBuildingProximity() {
    let nearestBuilding: string | null = null;
    let nearestDist = Infinity;
    BUILDINGS.forEach((building) => {
      const bx = (building.tileX + building.width / 2) * TILE_SIZE;
      const by = building.tileY * TILE_SIZE + building.height * TILE_SIZE * (building.scale ?? BUILDING_SCALE);
      const dist = Phaser.Math.Distance.Between(
        this.player.getPixelX(), this.player.getPixelY(), bx, by,
      );
      if (dist < INTERACT_DISTANCE * (building.scale ?? BUILDING_SCALE) && dist < nearestDist) {
        nearestDist = dist;
        nearestBuilding = building.id;
      }
    });
    this.highlightGraphics.clear();
    if (nearestBuilding) {
      const building = BUILDINGS.find((b) => b.id === nearestBuilding)!;
      const s = building.scale ?? BUILDING_SCALE;
      const bw = building.width * TILE_SIZE * s;
      const bh = building.height * TILE_SIZE * s;
      const bx = building.tileX * TILE_SIZE - (bw - building.width * TILE_SIZE) / 2;
      const by = building.tileY * TILE_SIZE - (bh - building.height * TILE_SIZE) / 2;
      const pulse = Math.sin(this.pulseTime * 2) * 0.3 + 0.7;
      this.highlightGraphics.lineStyle(2, 0xffff88, pulse);
      this.highlightGraphics.strokeRect(bx - 6, by - 4, bw + 12, bh + 8);
      this.highlightGraphics.fillStyle(0xffff88, pulse * 0.1);
      this.highlightGraphics.fillRect(bx - 6, by - 4, bw + 12, bh + 8);
    }
    if (nearestBuilding !== this.lastNearBuilding) {
      this.lastNearBuilding = nearestBuilding;
      useGameStore.getState().setNearbyBuilding(nearestBuilding);
    }
  }

  enterBuilding() {
    // Message board toggle
    if (this.nearMessageBoard) {
      const store = useGameStore.getState();
      store.closeMessageBoard();
      setTimeout(() => store.openMessageBoard(), 100);
      return;
    }
    if (this.isEntering) return;
    const buildingId = this.lastNearBuilding;
    if (!buildingId) return;
    const building = BUILDINGS.find((b) => b.id === buildingId);
    if (!building) return;
    this.isEntering = true;
    const bx = (building.tileX + building.width / 2) * TILE_SIZE;
    const by = (building.tileY + building.height / 2) * TILE_SIZE;
    this.cameras.main.stopFollow();
    this.cameras.main.pan(bx, by, 600, "Power2");
    this.tweens.add({
      targets: this.cameras.main,
      zoom: 2.5,
      duration: 600,
      ease: "Power2",
      onComplete: () => {
        useGameStore.getState().startTransition(building.route, building.displayName);
      },
    });
  }
}
