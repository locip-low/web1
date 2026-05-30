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
import { loadCollisionGrid, HIRES_COLS, HIRES_ROWS, CELL_SIZE } from "./CollisionData";
import { TILE_NUMBERS } from "./TileNumbers";
import { SoundManager } from "./SoundManager";
import { NPC, NPC_DEFS } from "./NPC";
import { useGameStore } from "@/store/gameStore";
import { DecorationDef } from "./types";

const MAP_W = MAP_COLS * TILE_SIZE;
const MAP_H = MAP_ROWS * TILE_SIZE;
const BUILDING_SCALE = 1.5;
const PLAYER_DEPTH = 100;

export class GameScene extends Phaser.Scene {
  public player!: Player;
  private mapData!: MapData;
  private buildingSprites: Phaser.GameObjects.Image[] = [];
  private buildingBottomYs: number[] = [];
  private lastNearBuilding: string | null = null;
  private particles: Phaser.GameObjects.Particles.ParticleEmitter[] = [];
  private waterTime = 0;
  private highlightGraphics!: Phaser.GameObjects.Graphics;
  private cloudShadows: Phaser.GameObjects.Image[] = [];
  private cloudData: { x: number; y: number; speedX: number; speedY: number }[] = [];
  private debugGraphics!: Phaser.GameObjects.Graphics;
  private pulseTime = 0;
  private isEntering = false;
  private interactKey!: Phaser.Input.Keyboard.Key;
  private nearMessageBoard = false;
  private boardSprite!: Phaser.GameObjects.Image;
  private boardX = 0;
  private boardY = 0;
  private walkableGrid: boolean[][] = [];
  public sfx!: SoundManager;
  private npcs: NPC[] = [];
  private nearNpc: NPC | null = null;
  private nearLamp = false;
  private timePhaseCycle = -1;
  private nearLamp = false;
  private audioInited = false;
  private lastInteractTime = 0;
  private interactCooldown = 800;

  // Day/night
  private nightOverlay!: Phaser.GameObjects.Rectangle;
  private isNight = false;
  private debugNight = false;
  private debugCollision = false;
  private collisionOverlayGfx;
  private collisionOverlayLabels = [];

  // Weather
  private weatherEmitter: Phaser.GameObjects.Particles.ParticleEmitter | null = null;
  private weatherType: "none" | "rain" | "snow" = "none";

  // Building hover labels
  private hoverLabels: Phaser.GameObjects.Container[] = [];

  // Lighting (night glow)
  private lightGraphics!: Phaser.GameObjects.Graphics;
  private lampLightGraphics!: Phaser.GameObjects.Graphics;
  private buildingLightSprites: Phaser.GameObjects.Image[] = [];
  private lampSprites: Phaser.GameObjects.Image[] = [];
  private lightPulseTime = 0;

  // Decoration system
  private decorations: { sprite: Phaser.GameObjects.Image; def: DecorationDef; bottomY: number; swayOffset: number }[] = [];

  constructor() {
    super({ key: "GameScene" });
  }

  preload() {
    this.load.image("map_ground", "/sprites/map_ground.webp");
    this.load.image("blog", "/sprites/blog.png");
    this.load.image("diary", "/sprites/diary.png");
    this.load.image("projects", "/sprites/projects.png");
    this.load.image("notes", "/sprites/notes.png");
    this.load.image("about", "/sprites/about.png");
        this.load.image("board", "/sprites/board.png");
    // Decorative assets
    this.load.image("lamp", "/sprites/路灯.png");
    this.load.image("tree_pine", "/sprites/树1（松树）.png");
    this.load.image("tree_oak", "/sprites/树2.png");
    this.load.image("tree_round", "/sprites/树3.png");
    this.load.image("tree_tall", "/sprites/树4.png");
    this.load.image("tree_small1", "/sprites/小树1.png");
    this.load.image("tree_small2", "/sprites/小树2.png");
    this.load.image("tree_cherry", "/sprites/樱花树.png");
    this.load.image("rock1", "/sprites/石头1.png");
    this.load.image("rock2", "/sprites/石头2.png");
    this.load.image("rock3", "/sprites/石头3.png");
    this.load.image("grass1", "/sprites/草丛1.png");
    this.load.image("grass2", "/sprites/草丛2.png");
    this.load.image("grass_s1", "/sprites/小草1.png");
    this.load.image("grass_s2", "/sprites/小草2.png");
    this.load.image("grass_s3", "/sprites/小草3.png");
    this.load.image("grass_s4", "/sprites/小草4.png");
    this.load.image("flower_red", "/sprites/红花.png");
    this.load.image("flower_yellow", "/sprites/黄花.png");
    this.load.image("flower_blue", "/sprites/蓝花.png");
    this.load.image("flower_orchid", "/sprites/兰花.png");
    this.load.image("plant1", "/sprites/小植物1.png");
    this.load.image("plant2", "/sprites/小植物2.png");
    this.load.image("plant3", "/sprites/小植物3.png");
    this.load.spritesheet("player_sheet", "/sprites/player.png", {
      frameWidth: PLAYER_FRAME_W,
      frameHeight: PLAYER_FRAME_H,
    });
    this.load.image("cloud_r1c1", "/sprites/云/splitanimage-r1-c1.png");
    this.load.image("cloud_r1c2", "/sprites/云/splitanimage-r1-c2.png");
    this.load.image("cloud_r1c3", "/sprites/云/splitanimage-r1-c3.png");
    this.load.image("cloud_r1c4", "/sprites/云/splitanimage-r1-c4.png");
    this.load.image("cloud_r2c1", "/sprites/云/splitanimage-r2-c1.png");
    this.load.image("cloud_r2c2", "/sprites/云/splitanimage-r2-c2.png");
    this.load.image("cloud_r2c3", "/sprites/云/splitanimage-r2-c3.png");
    this.load.image("cloud_r2c4", "/sprites/云/splitanimage-r2-c4.png");
    this.load.image("cloud_r3c1", "/sprites/云/splitanimage-r3-c1.png");
    this.load.image("cloud_r3c2", "/sprites/云/splitanimage-r3-c2.png");
    this.load.image("cloud_r3c3", "/sprites/云/splitanimage-r3-c3.png");
    this.load.image("cloud_r3c4", "/sprites/云/splitanimage-r3-c4.png");
    this.load.image("cloud_r4c1", "/sprites/云/splitanimage-r4-c1.png");
    this.load.image("cloud_r4c2", "/sprites/云/splitanimage-r4-c2.png");
    this.load.image("cloud_r4c3", "/sprites/云/splitanimage-r4-c3.png");
    this.load.image("cloud_r4c4", "/sprites/云/splitanimage-r4-c4.png");
    this.load.image("cloud_r5c1", "/sprites/云/splitanimage-r5-c1.png");
    this.load.image("cloud_r5c2", "/sprites/云/splitanimage-r5-c2.png");
    this.load.image("cloud_r5c3", "/sprites/云/splitanimage-r5-c3.png");
    this.load.image("cloud_r5c4", "/sprites/云/splitanimage-r5-c4.png");
    // NPC programmer spritesheets
    this.load.spritesheet("programmer_idle", "/sprites/programmer_idle.png", { frameWidth: 342, frameHeight: 342 });
    this.load.spritesheet("programmer_interact1", "/sprites/programmer_interact1.png", { frameWidth: 342, frameHeight: 342 });
    this.load.spritesheet("programmer_interact2", "/sprites/programmer_interact2.png", { frameWidth: 256, frameHeight: 342 });
  }

  create() {
    this.isEntering = false;
    this.mapData = generateMap();
    this.walkableGrid = loadCollisionGrid();
    this.sfx = new SoundManager();

    this.physics.world.setBounds(0, 0, MAP_W, MAP_H);

    const mapImg = this.add.image(MAP_W / 2, MAP_H / 2, "map_ground");
    mapImg.setDisplaySize(MAP_W, MAP_H);
    mapImg.setDepth(0);

    // Day/night overlay (on top of map, below everything else)
    this.nightOverlay = this.add.rectangle(MAP_W / 2, MAP_H / 2, MAP_W, MAP_H, 0x0a0a2e, 0);
    this.nightOverlay.setDepth(200);
    this.updateDayNight();
    this.initLighting();

    this.placeBuildings();
    this.placeDecorations();
    this.placeMessageBoard();
    this.createHoverLabels();

    const savedPos = useGameStore.getState();
    const spawnX = savedPos.lastPlayerX ?? (this.mapData.playerSpawn.x * TILE_SIZE + TILE_SIZE / 2);
    const spawnY = savedPos.lastPlayerY ?? (this.mapData.playerSpawn.y * TILE_SIZE + TILE_SIZE / 2);
    this.player = new Player(this, spawnX, spawnY, (x, y) => this.isWalkable(x, y), this.sfx);

    this.cameras.main.setBounds(0, 0, MAP_W, MAP_H);
    this.cameras.main.startFollow(this.player.container, true, 0.08, 0.08);
    this.cameras.main.setZoom(1);

    // NPC programmer animations
    if (!this.anims.exists("npc_coder_idle")) {
      this.anims.create({ key: "npc_coder_idle", frames: this.anims.generateFrameNumbers("programmer_idle", { start: 0, end: 1 }), frameRate: 2, repeat: -1 });
      this.anims.create({ key: "npc_coder_interact1", frames: this.anims.generateFrameNumbers("programmer_interact1", { start: 0, end: 1 }), frameRate: 3, repeat: 0 });
      this.anims.create({ key: "npc_coder_interact2", frames: this.anims.generateFrameNumbers("programmer_interact2", { start: 0, end: 1 }), frameRate: 3, repeat: 0 });
    }
    this.spawnNPCs();

    // C key - toggle collision overlay
    window.addEventListener("keydown", (e: KeyboardEvent) => {
      if (e.key === "t" || e.key === "T") { this.cycleTimePhase(); return; }
      if (e.key === "c" || e.key === "C") { this.debugCollision = !this.debugCollision; this.updateCollisionOverlay(); return; }
    });

    this.interactKey = this.input.keyboard!.addKey("E");
    
    this.highlightGraphics = this.add.graphics();
    this.highlightGraphics.setDepth(200);
    this.debugGraphics = this.add.graphics();
    this.debugGraphics.setDepth(300);

    this.drawCollisionOverlay();
    this.createCloudShadows();
    this.createParticles();
    this.drawWaterOverlay();
    this.initWeather();

    window.addEventListener("keydown", (e: KeyboardEvent) => {
      if ((e.key === "e" || e.key === "E" || e.key === "Enter") && !this.isEntering) {
        if (this.nearLamp) {
          this.debugNight = !this.debugNight;
          this.updateDayNight();
          this.sfx.playDialogOpen();
        } else {
          this.enterBuilding();
        }
      }
    });

    useGameStore.getState().setGameReady(true);
  }

  private getBeijingHour(): number {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    return new Date(utc + (3600000 * 8)).getHours();
  }

  private cycleTimePhase() {
    this.timePhaseCycle = (this.timePhaseCycle + 1) % 9;
    this.debugNight = false;
    this.applyTimePhase();
  }

  private applyTimePhase() {
    const phases: [string, number, number, boolean][] = [
      ["Day", 0, 0x0a0a2e, false],
      ["Golden", 0.10, 0x442200, false],
      ["Sunset", 0.22, 0x331800, false],
      ["Twilight", 0.32, 0x1a1028, true],
      ["Early Night", 0.40, 0x0c0a30, true],
      ["Deep Night", 0.45, 0x0a0a2e, true],
      ["Pre-dawn", 0.30, 0x151530, true],
      ["Dawn", 0.18, 0x332222, false],
      ["Morning", 0.06, 0x221100, false],
    ];
    if (this.timePhaseCycle < 0) { this.updateDayNight(); return; }
    const [name, alpha, color, isNight] = phases[this.timePhaseCycle];
    this.isNight = isNight;
    this.nightOverlay.setFillStyle(color, alpha);
  }

  private updateDayNight() {
    if (this.timePhaseCycle >= 0) { this.applyTimePhase(); return; }
    if (this.debugNight) { this.nightOverlay.setFillStyle(0x0a0a2e, 0.45); this.isNight = true; return; }
    const hour = this.getBeijingHour();
    let alpha = 0;
    let color = 0x0a0a2e;

    if (hour >= 21 || hour < 5) {
      alpha = 0.45; color = 0x0a0a2e;
      this.isNight = true;
    } else if (hour >= 5 && hour < 6) {
      alpha = 0.30; color = 0x151530;
      this.isNight = true;
    } else if (hour >= 6 && hour < 7) {
      alpha = 0.18; color = 0x332222;
      this.isNight = false;
    } else if (hour >= 7 && hour < 8) {
      alpha = 0.06; color = 0x221100;
      this.isNight = false;
    } else if (hour >= 17 && hour < 18) {
      alpha = 0.10; color = 0x442200;
      this.isNight = false;
    } else if (hour >= 18 && hour < 19) {
      alpha = 0.22; color = 0x331800;
      this.isNight = false;
    } else if (hour >= 19 && hour < 20) {
      alpha = 0.32; color = 0x1a1028;
      this.isNight = true;
    } else if (hour >= 20 && hour < 21) {
      alpha = 0.40; color = 0x0c0a30;
      this.isNight = true;
    } else {
      alpha = 0; color = 0x0a0a2e;
      this.isNight = false;
    }
    this.nightOverlay.setFillStyle(color, alpha);
  }

  private initLighting() {
    // Generate light textures (ADD blend mode for realistic glow through darkness)
    const maxRadius = Math.max(5, 4) * TILE_SIZE * 1.7 * 1.0;
    const texSize = Math.ceil(maxRadius) * 2 + 20;

    // Building light pool texture
    const lightGfx = this.make.graphics({ x: 0, y: 0, add: false });
    const cx = texSize / 2, cy = texSize / 2;
    // Smooth radial gradient: 60 layers with quadratic falloff
    const layers = 60;
    for (let i = layers; i >= 0; i--) {
      const t = i / layers;
      const r = (texSize / 2 - 10) * t;
      // Quadratic ease-out: soft center, gradual fade to edge
      const a = 0.002 + Math.pow(1 - t, 2.5) * 0.07;
      lightGfx.fillStyle(0xffcc44, a);
      lightGfx.fillCircle(cx, cy, r);
    }
    lightGfx.generateTexture("light_pool", texSize, texSize);
    lightGfx.destroy();

    // Building lights
    this.lightGraphics = this.add.graphics();
    this.lightGraphics.setDepth(3);
    this.lightGraphics.setVisible(false);

    const buildingLights = [
      { x: 16.29, y: 7.57, w: 5, h: 4, s: 1.5 },
      { x: 31.73, y: 9.09, w: 4, h: 3, s: 1.7 },
      { x: 11.08, y: 19.48, w: 5, h: 4, s: 1.5 },
      { x: 31.06, y: 19.41, w: 4, h: 4, s: 1.5 },
      { x: 21.87, y: 28.77, w: 4, h: 3, s: 1.7 },
    ];

    this.buildingLightSprites = [];
    buildingLights.forEach((b) => {
      const bx = (b.x + b.w / 2) * TILE_SIZE;
      const by = (b.y + b.h / 2) * TILE_SIZE + 20;
      const radius = Math.max(b.w, b.h) * TILE_SIZE * b.s * 0.9;
      const spr = this.add.image(bx, by, "light_pool");
      spr.setDisplaySize(radius * 2, radius * 2);
      spr.setDepth(201);
      spr.setBlendMode("ADD");
      spr.setVisible(false);
      this.buildingLightSprites.push(spr);
    });

    // Small lamp light texture
    const lampGfx = this.make.graphics({ x: 0, y: 0, add: false });
    const ls = 120;
    const llayers = 60;
    for (let i = llayers; i >= 0; i--) {
      const t = i / llayers;
      const r = (ls / 2 - 5) * t;
      const a = 0.003 + Math.pow(1 - t, 2.5) * 0.06;
      lampGfx.fillStyle(0xffdd66, a);
      lampGfx.fillCircle(ls / 2, ls / 2, r);
    }
    lampGfx.generateTexture("lamp_pool", ls, ls);
    lampGfx.destroy();

    // Lamp light pools created in placeDecorations alongside lamp sprites
    this.lampLightGraphics = this.add.graphics();
    this.lampLightGraphics.setDepth(202);
    this.lampLightGraphics.setVisible(false);
    this.lampSprites = [];
  }


  private createCloudShadows() {
    const keys = [];
    for (let r = 1; r <= 5; r++) for (let c = 1; c <= 4; c++) keys.push("cloud_r" + r + "c" + c);

    const cloudDefs = [
      { x: 100, y: 100, scale: 0.25, alpha: 0.18, sx: 0.045, sy: 0.0045 },
      { x: 350, y: 120, scale: 0.55, alpha: 0.14, sx: 0.04, sy: 0.004 },
      { x: 600, y: 80, scale: 0.40, alpha: 0.16, sx: 0.05, sy: 0.005 },
      { x: 850, y: 140, scale: 0.30, alpha: 0.17, sx: 0.042, sy: 0.004 },
      { x: 1100, y: 100, scale: 0.50, alpha: 0.15, sx: 0.048, sy: 0.0045 },
      { x: 1400, y: 130, scale: 0.35, alpha: 0.18, sx: 0.043, sy: 0.004 },
      { x: 200, y: 350, scale: 0.60, alpha: 0.13, sx: 0.038, sy: 0.0035 },
      { x: 500, y: 380, scale: 0.28, alpha: 0.19, sx: 0.046, sy: 0.0045 },
      { x: 800, y: 340, scale: 0.70, alpha: 0.12, sx: 0.035, sy: 0.003 },
      { x: 1100, y: 370, scale: 0.45, alpha: 0.16, sx: 0.044, sy: 0.004 },
      { x: 1400, y: 360, scale: 0.32, alpha: 0.17, sx: 0.041, sy: 0.0035 },
      { x: 150, y: 580, scale: 0.50, alpha: 0.15, sx: 0.047, sy: 0.0045 },
      { x: 450, y: 550, scale: 0.38, alpha: 0.16, sx: 0.04, sy: 0.0035 },
      { x: 750, y: 590, scale: 0.65, alpha: 0.13, sx: 0.037, sy: 0.003 },
      { x: 1050, y: 560, scale: 0.25, alpha: 0.18, sx: 0.049, sy: 0.005 },
      { x: 1350, y: 580, scale: 0.55, alpha: 0.14, sx: 0.042, sy: 0.004 },
      { x: 300, y: 800, scale: 0.42, alpha: 0.15, sx: 0.045, sy: 0.004 },
      { x: 650, y: 820, scale: 0.58, alpha: 0.14, sx: 0.038, sy: 0.0035 },
      { x: 950, y: 790, scale: 0.35, alpha: 0.17, sx: 0.05, sy: 0.005 },
      { x: 1250, y: 810, scale: 0.48, alpha: 0.15, sx: 0.043, sy: 0.004 },
    ];

    cloudDefs.forEach((def) => {
      const key = keys[Math.floor(Math.random() * keys.length)];
      const img = this.add.image(def.x, def.y, key);
      img.setDepth(1);
      img.setScale(def.scale);
      img.setAlpha(def.alpha);
      img.setTint(0x333333);
      this.cloudShadows.push(img);
      this.cloudData.push({ x: def.x, y: def.y, speedX: def.sx, speedY: def.sy });
    });
  }

  private updateCloudShadows() {
    for (let i = 0; i < this.cloudShadows.length; i++) {
      const img = this.cloudShadows[i];
      const cd = this.cloudData[i];
      cd.x += cd.speedX;
      cd.y += cd.speedY;
      if (cd.x > MAP_W + 200) cd.x = -200;
      if (cd.x < -200) cd.x = MAP_W + 200;
      if (cd.y > MAP_H + 150) cd.y = -150;
      if (cd.y < -150) cd.y = MAP_H + 150;
      img.setPosition(cd.x, cd.y);
    }
  }

  private initWeather() {
    this.pickWeather();
    // Change weather every 120-300 seconds
    this.time.addEvent({
      delay: Phaser.Math.Between(120000, 300000),
      loop: true,
      callback: () => this.pickWeather(),
    });
  }

  private pickWeather() {
    // Cleanup old weather
    if (this.weatherEmitter) {
      this.weatherEmitter.destroy();
      this.weatherEmitter = null;
    }

    const r = Math.random();
    if (r < 0.4) {
      // 40% rain
      this.weatherType = "rain";
      this.weatherEmitter = this.createRain();
    } else if (r < 0.55) {
      // 15% snow
      this.weatherType = "snow";
      this.weatherEmitter = this.createSnow();
    } else {
      // 45% clear
      this.weatherType = "none";
    }
  }

  private createRain(): Phaser.GameObjects.Particles.ParticleEmitter {
    const gfx = this.make.graphics({ x: 0, y: 0 });
    gfx.fillStyle(0x8899cc, 1);
    gfx.fillRect(0, 0, 2, 8);
    gfx.generateTexture("rain_drop", 2, 8);
    gfx.destroy();

    const emitter = this.add.particles(0, 0, "rain_drop", {
      x: { min: -50, max: MAP_W + 50 },
      y: { min: -100, max: -10 },
      speedY: { min: 400, max: 700 },
      speedX: { min: -30, max: -10 },
      scale: { start: 1, end: 1 },
      alpha: { start: 0.5, end: 0.2 },
      lifespan: { min: 800, max: 1200 },
      frequency: 30,
      quantity: 2,
      blendMode: "NORMAL",
    });
    emitter.setDepth(201);
    return emitter;
  }

  private createSnow(): Phaser.GameObjects.Particles.ParticleEmitter {
    const gfx = this.make.graphics({ x: 0, y: 0 });
    gfx.fillStyle(0xffffff, 1);
    gfx.fillCircle(3, 3, 3);
    gfx.generateTexture("snow_flake", 6, 6);
    gfx.destroy();

    const emitter = this.add.particles(0, 0, "snow_flake", {
      x: { min: -50, max: MAP_W + 50 },
      y: { min: -20, max: -5 },
      speedY: { min: 20, max: 60 },
      speedX: { min: -15, max: 15 },
      scale: { start: 0.8, end: 0.3 },
      alpha: { start: 0.8, end: 0.1 },
      lifespan: { min: 4000, max: 8000 },
      frequency: 200,
      quantity: 1,
      blendMode: "NORMAL",
    });
    emitter.setDepth(201);
    return emitter;
  }

  private createHoverLabels() {
    BUILDINGS.forEach((b) => {
      const s = b.scale ?? BUILDING_SCALE;
      const px = (b.tileX + b.width / 2) * TILE_SIZE;
      const py = (b.tileY + b.height / 2) * TILE_SIZE;
      const displayH = b.height * TILE_SIZE * s;

      const bg = this.add.rectangle(0, 0, b.displayName.length * 10 + 12, 18, 0x000000, 0.7);
      bg.setStrokeStyle(1, 0xffffff, 0.3);
      const txt = this.add.text(0, 0, b.displayName, {
        fontSize: "10px", fontFamily: "monospace", color: "#ffdd88",
      });
      txt.setOrigin(0.5);
      const container = this.add.container(px, py - displayH / 2 - 20, [bg, txt]);
      container.setDepth(51);
      container.setVisible(false);
      this.hoverLabels.push(container);
    });
  }

  isWalkable(worldX: number, worldY: number): boolean {
    const col = Math.floor(worldX / CELL_SIZE);
    const row = Math.floor(worldY / CELL_SIZE);
    if (col < 0 || col >= HIRES_COLS || row < 0 || row >= HIRES_ROWS) return false;
    if (!this.walkableGrid[row][col]) return false;
    if (this.isBuildingCollision(worldX, worldY)) return false;
    if (this.isDecorationCollision(worldX, worldY)) return false;
    if (this.isNPCCollision(worldX, worldY)) return false;
    if (this.isNPCCollision(worldX, worldY)) return false;
    return true;
  }

  private getBuildingCollision(b: typeof BUILDINGS[0]): { bx: number; by: number; bw: number; bh: number; collLeft: number; collRight: number; collTop: number; collBottom: number } {
    const s = b.scale ?? BUILDING_SCALE;
    const bw = b.width * TILE_SIZE * s;
    const bh = b.height * TILE_SIZE * s;
    const bx = b.tileX * TILE_SIZE - (bw - b.width * TILE_SIZE) / 2;
    const by = b.tileY * TILE_SIZE - (bh - b.height * TILE_SIZE) / 2;
    let marginL = bw * 0.15;
    let marginR = bw * 0.15;
    let topFrac = 0.4;
    let botFrac = 0.9;
    // 题解之馆 (blog): widen both sides by 0.2
    if (b.id === "blog") { marginL -= bw * 0.1; marginR -= bw * 0.1; }
    // 关于我 (about): reduce right side by 0.2
    if (b.id === "about") { marginR += bw * 0.05; }
    // 项目工坊 (projects): extend left side outward by 0.2
    if (b.id === "projects") { botFrac = 0.78; marginL -= bw * 0.05; }
    return {
      bx, by, bw, bh,
      collLeft: bx + marginL,
      collRight: bx + bw - marginR,
      collTop: by + bh * topFrac,
      collBottom: by + bh * botFrac,
    };
  }

  private isBuildingCollision(px: number, py: number): boolean {
    for (const b of BUILDINGS) {
      const box = this.getBuildingCollision(b);
      if (px > box.collLeft && px < box.collRight && py > box.collTop && py < box.collBottom) {
        return true;
      }
    }
    return false;
  }

  private isNPCCollision(px: number, py: number): boolean {
    for (const npc of this.npcs) {
      const nx = npc.getPixelX();
      const ny = npc.getPixelY();
      if (Math.abs(px - nx) < 12 && py > ny - 20 && py < ny + 4) return true;
    }
    return false;
  }

  private isNPCCollision(px: number, py: number): boolean {
    for (const npc of this.npcs) {
      const nx = npc.getPixelX();
      const ny = npc.getPixelY();
      if (Math.abs(px - nx) < 12 && py > ny - 20 && py < ny + 4) return true;
    }
    return false;
  }

  private drawCollisionOverlay() {
    this.collisionOverlayGfx = this.add.graphics();
    this.collisionOverlayGfx.setDepth(4);
    this.collisionOverlayGfx.setVisible(false);
    this.updateCollisionOverlay();
  }

  private updateCollisionOverlay() {
    this.collisionOverlayGfx.clear();
    this.collisionOverlayGfx.setVisible(this.debugCollision);
    this.collisionOverlayLabels.forEach(l => l.destroy());
    this.collisionOverlayLabels = [];

    if (!this.debugCollision) return;

    // Draw NPC collision boxes
    for (const npc of this.npcs) {
      const nx = npc.getPixelX();
      const ny = npc.getPixelY();
      this.collisionOverlayGfx.fillStyle(0x00ff00, 0.4);
      this.collisionOverlayGfx.fillRect(nx - 12, ny - 20, 24, 24);
    }

    // Draw NPC collision boxes
    for (const npc of this.npcs) {
      const nx = npc.getPixelX();
      const ny = npc.getPixelY();
      this.collisionOverlayGfx.fillStyle(0x00ff00, 0.4);
      this.collisionOverlayGfx.fillRect(nx - 12, ny - 20, 24, 24);
    }

    // Draw building collision boxes
    for (const b of BUILDINGS) {
      const box = this.getBuildingCollision(b);
      this.collisionOverlayGfx.fillStyle(0xff6600, 0.4);
      this.collisionOverlayGfx.fillRect(box.collLeft, box.collTop, box.collRight - box.collLeft, box.collBottom - box.collTop);
    }

    for (let row = 0; row < HIRES_ROWS; row++) {
      for (let col = 0; col < HIRES_COLS; col++) {
        if (!this.walkableGrid[row][col]) {
          this.collisionOverlayGfx.fillStyle(0xff0000, 0.3);
          this.collisionOverlayGfx.fillRect(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        }
      }
    }
  }

  private placeBuildings() {
    BUILDINGS.forEach((b, i) => {
      const s = b.scale ?? BUILDING_SCALE;
      const px = (b.tileX + b.width / 2) * TILE_SIZE;
      const py = (b.tileY + b.height / 2) * TILE_SIZE;

      const sprite = this.add.image(px, py, b.spriteKey);
      sprite.setDepth(PLAYER_DEPTH + i);
      sprite.setDisplaySize(b.width * TILE_SIZE * s, b.height * TILE_SIZE * s);
      this.buildingSprites.push(sprite);

      const thresholdY = (b.tileY + b.height * s * 0.4) * TILE_SIZE;
      this.buildingBottomYs.push(thresholdY);
    });
  }

  private placeMessageBoard() {
    this.boardX = MAP_W / 2 + 29;
    this.boardY = MAP_H / 2 + 48;
    this.boardSprite = this.add.image(this.boardX, this.boardY, "board");
    this.boardSprite.setOrigin(0.5, 1);
    this.boardSprite.setDepth(70);
    this.boardSprite.setDisplaySize(96, 80);
  }

  private placeDecorations() {
    const DECORATIONS: DecorationDef[] = [
      // === LAMPS (scaled down to 0.5) ===
      // 5 building lamps (bottom-right corner of each building)
      { key: "lamp", x: 681, y: 434, scale: 0.5, collision: true, collisionRadius: 8, depthBase: 50 },
      { key: "lamp", x: 1143, y: 425, scale: 0.5, collision: true, collisionRadius: 8, depthBase: 50 },
      { key: "lamp", x: 515, y: 809, scale: 0.5, collision: true, collisionRadius: 8, depthBase: 50 },
      { key: "lamp", x: 1122, y: 781, scale: 0.5, collision: true, collisionRadius: 8, depthBase: 50 },
      { key: "lamp", x: 828, y: 1068, scale: 0.5, collision: true, collisionRadius: 8, depthBase: 50 },
      // 4 path lamps
      { key: "lamp", x: 640, y: 545, scale: 0.5, collision: true, collisionRadius: 8, depthBase: 50 },
      { key: "lamp", x: 960, y: 545, scale: 0.5, collision: true, collisionRadius: 8, depthBase: 50 },
      { key: "lamp", x: 736, y: 705, scale: 0.5, collision: true, collisionRadius: 8, depthBase: 50 },
      // removed: middle-lower-left lamp

      // === TREES (scaled down, bottom-anchored) ===
      { key: "tree_pine", x: 160, y: 240, scale: 0.70, collision: true, collisionRadius: 8, depthBase: 50 },
      { key: "tree_pine", x: 1440, y: 260, scale: 0.70, collision: true, collisionRadius: 8, depthBase: 50 },
      { key: "tree_cherry", x: 380, y: 160, scale: 0.65, collision: true, collisionRadius: 7, depthBase: 50 },
      { key: "tree_cherry", x: 1240, y: 180, scale: 0.65, collision: true, collisionRadius: 7, depthBase: 50 },
      { key: "tree_oak", x: 120, y: 500, scale: 0.5, collision: true, collisionRadius: 9, depthBase: 50 },
      { key: "tree_round", x: 140, y: 760, scale: 0.70, collision: true, collisionRadius: 7, depthBase: 50 },
      { key: "tree_oak", x: 1480, y: 540, scale: 0.75, collision: true, collisionRadius: 9, depthBase: 50 },
      { key: "tree_round", x: 1460, y: 780, scale: 0.70, collision: true, collisionRadius: 7, depthBase: 50 },
      { key: "tree_tall", x: 540, y: 440, scale: 0.70, collision: true, collisionRadius: 8, depthBase: 50 },
      { key: "tree_tall", x: 1060, y: 460, scale: 0.70, collision: true, collisionRadius: 8, depthBase: 50 },
      { key: "tree_small1", x: 700, y: 180, scale: 0.5, collision: true, collisionRadius: 7, depthBase: 50 },
      { key: "tree_small2", x: 900, y: 200, scale: 0.75, collision: true, collisionRadius: 7, depthBase: 50 },
      { key: "tree_cherry", x: 460, y: 1040, scale: 0.65, collision: true, collisionRadius: 7, depthBase: 50 },
      { key: "tree_cherry", x: 1160, y: 1020, scale: 0.65, collision: true, collisionRadius: 7, depthBase: 50 },
      { key: "tree_oak", x: 100, y: 1060, scale: 0.80, collision: true, collisionRadius: 10, depthBase: 50 },
      { key: "tree_oak", x: 1500, y: 1040, scale: 0.80, collision: true, collisionRadius: 10, depthBase: 50 },

      // === ROCKS ===
      { key: "rock1", x: 320, y: 420, scale: 0.5, collision: true, collisionRadius: 10, depthBase: 50 },
      { key: "rock2", x: 1280, y: 400, scale: 0.5, collision: true, collisionRadius: 8, depthBase: 50 },
      { key: "rock3", x: 520, y: 920, scale: 0.45, collision: true, collisionRadius: 7, depthBase: 50 },
      { key: "rock1", x: 1080, y: 900, scale: 0.45, collision: true, collisionRadius: 8, depthBase: 50 },

      // === GRASS / FLOWERS / PLANTS (no collision) ===
      { key: "grass1", x: 240, y: 360, scale: 0.5 },
      { key: "grass2", x: 1360, y: 380, scale: 0.5 },
      { key: "grass1", x: 800, y: 480, scale: 0.5 },
      { key: "grass2", x: 500, y: 600, scale: 0.5 },
      { key: "flower_red", x: 350, y: 390, scale: 0.5 },
      { key: "flower_yellow", x: 1240, y: 370, scale: 0.5 },
      { key: "flower_blue", x: 450, y: 520, scale: 0.5 },
      { key: "flower_orchid", x: 1140, y: 540, scale: 0.5 },
      { key: "flower_red", x: 220, y: 700, scale: 0.5 },
      { key: "flower_yellow", x: 1380, y: 720, scale: 0.5 },
      { key: "flower_blue", x: 620, y: 980, scale: 0.5 },
      { key: "flower_orchid", x: 980, y: 960, scale: 0.5 },
      { key: "flower_red", x: 600, y: 300, scale: 0.5 },
      { key: "flower_yellow", x: 1000, y: 600, scale: 0.5 },
      { key: "flower_blue", x: 300, y: 900, scale: 0.5 },
      { key: "flower_orchid", x: 1300, y: 900, scale: 0.5 },
      { key: "plant1", x: 280, y: 640, scale: 0.5 },
      { key: "plant2", x: 1320, y: 660, scale: 0.5 },
      { key: "plant3", x: 680, y: 400, scale: 0.5 },
      { key: "plant1", x: 920, y: 380, scale: 0.5 },
      { key: "plant2", x: 400, y: 300, scale: 0.5 },
      { key: "plant3", x: 1200, y: 280, scale: 0.5 },
      { key: "plant1", x: 160, y: 900, scale: 0.5 },
      { key: "plant2", x: 1440, y: 920, scale: 0.5 },
      { key: "grass_s1", x: 260, y: 300, scale: 0.5 },
      { key: "grass_s2", x: 1340, y: 320, scale: 0.5 },
      { key: "grass_s3", x: 580, y: 320, scale: 0.5 },
      { key: "grass_s4", x: 1020, y: 300, scale: 0.5 },
      { key: "grass_s1", x: 700, y: 700, scale: 0.5 },
      { key: "grass_s2", x: 900, y: 720, scale: 0.5 },
      { key: "grass_s3", x: 1100, y: 800, scale: 0.5 },
      { key: "grass_s4", x: 500, y: 820, scale: 0.5 },
      { key: "grass_s1", x: 150, y: 500, scale: 0.5 },
      { key: "grass_s2", x: 1450, y: 480, scale: 0.5 },
    ];

    DECORATIONS.forEach((def) => {
      // Skip if position is on a non-walkable tile
      const col = Math.floor(def.x / CELL_SIZE);
      const row = Math.floor(def.y / CELL_SIZE);
      if (col < 0 || col >= HIRES_COLS || row < 0 || row >= HIRES_ROWS) return;
      if (!this.walkableGrid[row][col]) return;

      const sprite = this.add.image(def.x, def.y, def.key);
      const s = def.scale ?? 1;
      sprite.setScale(s);

      // Bottom-anchor trees and lamps so collision aligns with base
      if (def.key === "lamp" || def.key.startsWith("tree")) {
        sprite.setOrigin(0.5, 1);
      }

      sprite.setDepth(def.depthBase ?? 10);

      // Bottom Y = sprite base position for depth sorting
      let bottomY = def.y;
      if (def.key === "lamp") bottomY = def.y + 5;
      else if (def.key.startsWith("tree")) bottomY = def.y + 4;
      else if (def.key.startsWith("rock")) bottomY = def.y;

      this.decorations.push({
        sprite,
        def,
        bottomY,
        swayOffset: Math.random() * Math.PI * 2,
      });

      // Auto-bind lamp glow pool (65px above lamp base = 0.8 lamp height)
      if (def.key === "lamp") {
        const glow = this.add.image(def.x, def.y - 65, "lamp_pool");
        glow.setDisplaySize(224, 224);
        glow.setDepth(202);
        glow.setBlendMode("ADD");
        glow.setVisible(false);
        this.lampSprites.push(glow);
      }
    });
  }

  private updateDecorationDepth() {
    const py = this.player.getPixelY();
    this.decorations.forEach((d) => {
      if (d.def.collision) {
        // Use collision center Y for occlusion decision
        const offset = d.def.key === "lamp" ? 25 : d.def.key.startsWith("tree") ? 30 : 10;
        const collisionY = d.def.y - offset;
        // Player below collision = player in front; player above = decoration in front
        d.sprite.setDepth(py < collisionY ? PLAYER_DEPTH + 10 : PLAYER_DEPTH - 10);
      }
    });
    // Message board depth (based on collision strip center)
    if (this.boardSprite) {
      const boardCollisionY = this.boardY - 25;
      this.boardSprite.setDepth(py < boardCollisionY ? PLAYER_DEPTH + 10 : PLAYER_DEPTH - 10);
    }
    this.updateOcclusion();
    // NPC depth sorting
    this.npcs.forEach((npc) => {
      const npcBottomY = npc.getPixelY();
      npc.container.setDepth(py < npcBottomY ? PLAYER_DEPTH + 10 : PLAYER_DEPTH - 10);
    });
    // NPC depth sorting
    this.npcs.forEach((npc) => {
      const npcBottomY = npc.getPixelY();
      npc.container.setDepth(py < npcBottomY ? PLAYER_DEPTH + 10 : PLAYER_DEPTH - 10);
    });


  }

  public isDecorationCollision(px: number, py: number): boolean {
    for (const d of this.decorations) {
      if (!d.def.collision) continue;
      const cx = d.def.x;
      const offset = d.def.key === "lamp" ? 25 : d.def.key.startsWith("tree") ? 30 : 10;
      const cy = d.def.y - offset;
      // Tall vertical rectangle (bottom half only)
      const hw = d.def.key.startsWith("tree") ? 6 : d.def.key === "lamp" ? 4 : 10;
      const hh = d.def.key.startsWith("tree") ? 12 : d.def.key === "lamp" ? 14 : 12;
      if (Math.abs(px - cx) < hw && py >= cy && py < cy + hh) return true;
    }
    // Message board collision (narrow lower strip)
    if (this.boardSprite) {
      if (Math.abs(px - this.boardX) < 30 && py > this.boardY - 35 && py < this.boardY - 15) {
        return true;
      }
    }
    return false;
  }

  private spawnNPCs() {
    NPC_DEFS.forEach((def) => {
      this.npcs.push(new NPC(this, def));
    });
  }

  private checkLampProximity() {
    this.nearLamp = false;
    const px = this.player.getPixelX();
    const py = this.player.getPixelY();
    for (const d of this.decorations) {
      if (d.def.key !== "lamp") continue;
      const dist = Phaser.Math.Distance.Between(px, py, d.def.x, d.def.y);
      if (dist < 40) { this.nearLamp = true; return; }
    }
  }

  private checkLampProximity() {
    this.nearLamp = false;
    const px = this.player.getPixelX();
    const py = this.player.getPixelY();
    for (const d of this.decorations) {
      if (d.def.key !== "lamp") continue;
      const dist = Phaser.Math.Distance.Between(px, py, d.def.x, d.def.y);
      if (dist < 40) { this.nearLamp = true; return; }
    }
  }

  private checkNpcProximity() {
    this.nearNpc = null;
    const px = this.player.getPixelX();
    const py = this.player.getPixelY();
    for (const npc of this.npcs) {
      const dist = Phaser.Math.Distance.Between(px, py, npc.getPixelX(), npc.getPixelY());
      if (dist < 50) {
        this.nearNpc = npc;
        break;
      }
    }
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

    if (!this.audioInited) {
      const initAudio = () => {
        this.audioInited = true;
        this.sfx.init();
        window.removeEventListener("keydown", initAudio);
      };
      window.addEventListener("keydown", initAudio);
    }

    this.player.update(_time, delta);
    this.checkNpcProximity();
    this.checkLampProximity();
    this.checkLampProximity();

    // Day/night (check every 60 frames ~1s)
    if (Math.floor(_time / 1000) % 60 === 0) {
      this.updateDayNight();
      // Toggle fireflies visibility based on night
      this.particles.forEach((p) => {
        if (p.active) p.setVisible(this.isNight);
      });
    }

    // Light pulse + visibility (subtle flicker 0.7-1.0)
    this.lightPulseTime += delta * 0.0005;
    const pulse = 0.6 + Math.sin(this.lightPulseTime) * 0.06 + Math.sin(this.lightPulseTime * 3.1) * 0.03;
    if (this.isNight) {
      this.lightGraphics.setVisible(true);
      this.lampLightGraphics.setVisible(true);
      const allSprites = [...this.buildingLightSprites, ...this.lampSprites];
      allSprites.forEach((s) => { s.setVisible(true); s.setAlpha(pulse); });
    } else {
      this.lightGraphics.setVisible(false);
      this.lampLightGraphics.setVisible(false);
      const allSprites = [...this.buildingLightSprites, ...this.lampSprites];
      allSprites.forEach((s) => s.setVisible(false));
    }

    // Animate decorations (gentle sway)
    this.decorations.forEach((d) => {
      if (d.def.key === "lamp") {
        d.sprite.setRotation(Math.sin(this.lightPulseTime + d.swayOffset) * 0.015);
      }
    });

    this.debugGraphics.clear();
    const px = this.player.getPixelX();
    const py = this.player.getPixelY();
    if (this.debugCollision) {
    const r = 8;

    this.debugGraphics.lineStyle(2, 0xffff00, 0.9);
    this.debugGraphics.strokeCircle(px, py, r);
    this.debugGraphics.lineStyle(1, 0xffff00, 0.6);
    this.debugGraphics.lineBetween(px - r, py, px + r, py);
    this.debugGraphics.lineBetween(px, py - r, px, py + r);

    // Draw board collision
    if (this.boardSprite) {
      this.debugGraphics.lineStyle(1.5, 0xff4444, 0.5);
      this.debugGraphics.strokeRect(this.boardX - 30, this.boardY - 35, 60, 20);
    }

    // Draw decoration collision shapes (tall rectangles for trees/lamps)
    this.decorations.forEach((d) => {
      if (!d.def.collision) return;
      const cx = d.def.x;
      const cy = d.def.y - (d.def.key === "lamp" ? 25 : d.def.key.startsWith("tree") ? 30 : 10);
      const hw = d.def.key.startsWith("tree") ? 6 : d.def.key === "lamp" ? 4 : 10;
      const hh = d.def.key.startsWith("tree") ? 12 : d.def.key === "lamp" ? 14 : 12;
      this.debugGraphics.lineStyle(1.5, 0xff4444, 0.5);
      this.debugGraphics.strokeRect(cx - hw, cy, hw * 2, hh);
    });

    const pts = [
      { x: px - r, y: py - r }, { x: px, y: py - r }, { x: px + r, y: py - r },
      { x: px - r, y: py },                         { x: px + r, y: py },
      { x: px - r, y: py + r }, { x: px, y: py + r }, { x: px + r, y: py + r },
    ];
    pts.forEach((p) => {
      const walkable = this.isWalkable(p.x, p.y);
      this.debugGraphics.fillStyle(walkable ? 0x00ff00 : 0xff0000, 0.9);
      this.debugGraphics.fillCircle(p.x, p.y, 2);
    });

    }
    this.pulseTime += delta * 0.003;
    this.updateCloudShadows();
    this.updateDecorationDepth();
    this.checkBuildingProximity();
    this.updateHoverLabels(px, py);

    const bDist = Phaser.Math.Distance.Between(px, py, this.boardX, this.boardY);
    const wasNearBoard = this.nearMessageBoard;
    this.nearMessageBoard = bDist < 48;
    if (this.nearMessageBoard && !wasNearBoard) {
      useGameStore.getState().setNearbyBuilding("board");
    } else if (!this.nearMessageBoard && wasNearBoard) {
      useGameStore.getState().setNearbyBuilding(null);
    }

    useGameStore.getState().savePlayerPosition(px, py);

    // N key handled via DOM listener

    if (this.interactKey && Phaser.Input.Keyboard.JustDown(this.interactKey)) {
      this.enterBuilding();
    }
  }

  private updateHoverLabels(px: number, py: number) {
    BUILDINGS.forEach((b, i) => {
      const label = this.hoverLabels[i];
      if (!label) return;
      const bx = (b.tileX + b.width / 2) * TILE_SIZE;
      const by = (b.tileY + b.height / 2) * TILE_SIZE;
      const dist = Phaser.Math.Distance.Between(px, py, bx, by);
      const s = b.scale ?? BUILDING_SCALE;
      const threshold = INTERACT_DISTANCE * s * 1.5;

      if (dist < threshold) {
        label.setVisible(true);
        // Bounce animation
        const bounce = Math.sin(this.pulseTime * 3) * 2;
        const displayH = b.height * TILE_SIZE * s;
        label.y = by - displayH / 2 - 18 + bounce;
      } else {
        label.setVisible(false);
      }
    });
  }

  private updateOcclusion() {
    const py = this.player.getPixelY();
    this.buildingSprites.forEach((sprite, i) => {
      sprite.setDepth(py < this.buildingBottomYs[i] ? PLAYER_DEPTH + 10 : PLAYER_DEPTH - 10);
    });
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
    if (this.nearLamp) { useGameStore.getState().setNearbyBuilding("lamp"); }
    if (this.nearLamp) { useGameStore.getState().setNearbyBuilding("lamp"); }
    if (nearestBuilding !== this.lastNearBuilding) {
      this.lastNearBuilding = nearestBuilding;
      useGameStore.getState().setNearbyBuilding(nearestBuilding);
    }
  }

  enterBuilding() {
    if (useGameStore.getState().npcDialogOpen) return;
    const now = Date.now();
    if (now - this.lastInteractTime < this.interactCooldown) return;
    this.lastInteractTime = now;

    if (this.nearNpc) {
      const store = useGameStore.getState();
      this.sfx.playDialogOpen();
      if (this.nearNpc.sprite && !this.nearNpc.animLocked) {
        this.nearNpc.animLocked = true;
        this.nearNpc.sprite.stop();
        this.nearNpc.sprite.off("animationcomplete");
        const animKey = Math.random() > 0.5 ? "npc_coder_interact1" : "npc_coder_interact2";
        this.nearNpc.sprite.play(animKey);
        this.nearNpc.sprite.once("animationcomplete", () => {
          if (this.nearNpc && this.nearNpc.sprite) {
            this.nearNpc.animLocked = false;
            this.nearNpc.sprite.play("npc_coder_idle");
          }
        });
      }
      store.openNpcDialog(this.nearNpc.def.name, this.nearNpc.getRandomDialogue());
      return;
    }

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
        this.sfx.playEnterBuilding();
        useGameStore.getState().startTransition(building.route, building.displayName);
      },
    });
  }
}


