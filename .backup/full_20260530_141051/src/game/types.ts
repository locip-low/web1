// Tile types for the map
export enum TileType {
  GRASS = 0,
  PATH = 1,
  WATER = 2,
  BRIDGE = 3,
  PLAZA = 4,
  FLOWER = 5,
  STONE = 6,
}

// Building definition
export interface BuildingDef {
  id: string;
  name: string;
  displayName: string;
  tileX: number;
  tileY: number;
  width: number;
  height: number;
  color: number;
  roofColor: number;
  route: string;
  spriteKey: string;
  description: string;
  scale?: number;
}

// Game state shared with React
export interface GameState {
  playerX: number;
  playerY: number;
  nearbyBuilding: string | null;
  isInteracting: boolean;
  gameReady: boolean;
}

// Direction enum (4 cardinal + 4 diagonal)
export enum Direction {
  DOWN = 0,
  DOWN_LEFT = 1,
  LEFT = 2,
  UP_LEFT = 3,
  UP = 4,
  UP_RIGHT = 5,
  RIGHT = 6,
  DOWN_RIGHT = 7,
}

// Map constants
export const MAP_COLS = 50;
export const MAP_ROWS = 40;
export const TILE_SIZE = 32;

// Building interaction distance (in pixels)
export const INTERACT_DISTANCE = 48;

// Player sprite frame dimensions
export const PLAYER_FRAME_W = 95;
export const PLAYER_FRAME_H = 128;

// Decoration definition
export interface DecorationDef {
  key: string;
  x: number;
  y: number;
  scale?: number;
  collision?: boolean;
  collisionRadius?: number;
  depthBase?: number;
}