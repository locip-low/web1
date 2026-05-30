import { TileType, MAP_COLS, MAP_ROWS, BuildingDef } from './types';
import { BUILDINGS } from './Buildings';

export interface MapData {
  tiles: TileType[][];
  trees: { x: number; y: number; size: number }[];
  flowers: { x: number; y: number }[];
  playerSpawn: { x: number; y: number };
}

export function generateMap(): MapData {
  const tiles: TileType[][] = Array.from({ length: MAP_ROWS }, () =>
    Array(MAP_COLS).fill(TileType.GRASS)
  );

  // Define key positions
  const plazaCX = 25;
  const plazaCY = 20;
  const plazaR = 5;

  // 1. Draw central plaza
  for (let row = plazaCY - plazaR; row <= plazaCY + plazaR; row++) {
    for (let col = plazaCX - plazaR; col <= plazaCX + plazaR; col++) {
      if (row >= 0 && row < MAP_ROWS && col >= 0 && col < MAP_COLS) {
        const dx = col - plazaCX;
        const dy = row - plazaCY;
        if (dx * dx + dy * dy <= plazaR * plazaR) {
          tiles[row][col] = TileType.PLAZA;
        }
      }
    }
  }

  // 2. Draw river (horizontal, slightly wavy)
  const riverY = 17;
  for (let row = riverY - 1; row <= riverY + 1; row++) {
    for (let col = 0; col < MAP_COLS; col++) {
      if (row >= 0 && row < MAP_ROWS) {
        const wave = Math.sin(col * 0.15) * 1.5;
        const adjustedRow = Math.round(row + wave);
        if (adjustedRow >= 0 && adjustedRow < MAP_ROWS) {
          tiles[adjustedRow][col] = TileType.WATER;
        }
      }
    }
  }

  // 3. Draw bridge over river (aligned with plaza)
  const bridgeStart = plazaCX - 3;
  const bridgeEnd = plazaCX + 3;
  for (let col = bridgeStart; col <= bridgeEnd; col++) {
    if (col >= 0 && col < MAP_COLS) {
      for (let row = riverY - 1; row <= riverY + 1; row++) {
        if (row >= 0 && row < MAP_ROWS) {
          tiles[row][col] = TileType.BRIDGE;
        }
      }
    }
  }

  // 4. Draw paths from plaza to each building
  const pathStarts: { x: number; y: number }[] = [
    { x: plazaCX + plazaR, y: plazaCY - 2 },
    { x: plazaCX - plazaR, y: plazaCY - 2 },
    { x: plazaCX + plazaR, y: plazaCY + 2 },
    { x: plazaCX - plazaR, y: plazaCY + 2 },
    { x: plazaCX, y: plazaCY + plazaR },
  ];

  const pathEnds: { x: number; y: number }[] = BUILDINGS.map((b) => ({
    x: b.tileX + Math.floor(b.width / 2),
    y: b.tileY + b.height,
  }));

  pathStarts.forEach((start, i) => {
    if (i < pathEnds.length) {
      drawPath(tiles, start.x, start.y, pathEnds[i].x, pathEnds[i].y);
    }
  });

  // 5. Draw circular ring path
  const ringRX = 18;
  const ringRY = 13;
  for (let angle = 0; angle < Math.PI * 2; angle += 0.05) {
    const x = Math.round(plazaCX + ringRX * Math.cos(angle));
    const y = Math.round(plazaCY + ringRY * Math.sin(angle));
    if (x >= 0 && x < MAP_COLS && y >= 0 && y < MAP_ROWS) {
      if (tiles[y][x] === TileType.GRASS) {
        tiles[y][x] = TileType.PATH;
      }
    }
  }

  // 6. Place trees around borders and scattered
  const trees: { x: number; y: number; size: number }[] = [];

  // Border trees
  for (let row = 0; row < MAP_ROWS; row++) {
    for (let col = 0; col < MAP_COLS; col++) {
      const edgeDist = Math.min(col, MAP_COLS - col, row, MAP_ROWS - row);
      if (edgeDist <= 3 && tiles[row][col] === TileType.GRASS) {
        if (Math.random() < (edgeDist <= 1 ? 0.7 : 0.25)) {
          trees.push({ x: col, y: row, size: 0.6 + Math.random() * 0.5 });
        }
      }
    }
  }

  // Scattered trees
  const treeClusters = [
    { cx: 12, cy: 14 }, { cx: 36, cy: 14 },
    { cx: 14, cy: 32 }, { cx: 35, cy: 32 },
    { cx: 42, cy: 20 }, { cx: 8, cy: 22 },
  ];

  treeClusters.forEach(({ cx, cy }) => {
    for (let i = 0; i < 5; i++) {
      const tx = cx + Math.floor((Math.random() - 0.5) * 6);
      const ty = cy + Math.floor((Math.random() - 0.5) * 6);
      if (
        tx >= 0 && tx < MAP_COLS && ty >= 0 && ty < MAP_ROWS &&
        tiles[ty][tx] === TileType.GRASS
      ) {
        trees.push({ x: tx, y: ty, size: 0.5 + Math.random() * 0.6 });
      }
    }
  });

  // 7. Place flowers near plaza and paths
  const flowers: { x: number; y: number }[] = [];
  for (let row = plazaCY - plazaR - 2; row <= plazaCY + plazaR + 2; row++) {
    for (let col = plazaCX - plazaR - 2; col <= plazaCX + plazaR + 2; col++) {
      if (row >= 0 && row < MAP_ROWS && col >= 0 && col < MAP_COLS) {
        if (tiles[row][col] === TileType.GRASS && Math.random() < 0.1) {
          flowers.push({ x: col, y: row });
        }
      }
    }
  }

  return {
    tiles,
    trees,
    flowers,
    playerSpawn: { x: plazaCX - 1, y: plazaCY - 1 },
  };
}

function drawPath(
  tiles: TileType[][],
  x1: number, y1: number,
  x2: number, y2: number
) {
  let cx = x1;
  let cy = y1;
  const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) * 2;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const tx = Math.round(x1 + (x2 - x1) * t);
    const ty = Math.round(y1 + (y2 - y1) * t);

    if (tx >= 0 && tx < MAP_COLS && ty >= 0 && ty < MAP_ROWS) {
      if (
        tiles[ty][tx] === TileType.GRASS ||
        tiles[ty][tx] === TileType.PLAZA
      ) {
        tiles[ty][tx] = TileType.PATH;
      }
    }

    // Widen path to 2 tiles
    const wx = Math.round((x2 - x1) / (steps || 1));
    const wy = Math.round((y2 - y1) / (steps || 1));
    const perpX1 = tx - wy;
    const perpY1 = ty + wx;
    const perpX2 = tx + wy;
    const perpY2 = ty - wx;

    [
      [perpX1, perpY1],
      [perpX2, perpY2],
    ].forEach(([px, py]) => {
      if (px >= 0 && px < MAP_COLS && py >= 0 && py < MAP_ROWS) {
        if (tiles[py][px] === TileType.GRASS) {
          tiles[py][px] = TileType.PATH;
        }
      }
    });

    cx = tx;
    cy = ty;
  }
}
