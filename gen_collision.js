const { PNG } = require("pngjs");
const fs = require("fs");

const GRID_COLS = 200;
const GRID_ROWS = 160;
const CELL_W = 8;   // world pixels per cell
const CELL_H = 8;
const WORLD_W = 1600;
const WORLD_H = 1280;
const IMG_W = 1536;
const IMG_H = 1024;

const buf = fs.readFileSync("public/sprites/黑白地图7.png");
const png = PNG.sync.read(buf);

const grid = [];
let blocked = 0, walkable = 0;

// Scale factors: world -> image
const scaleX = IMG_W / WORLD_W;  // 0.96
const scaleY = IMG_H / WORLD_H;  // 0.8

for (let row = 0; row < GRID_ROWS; row++) {
  grid[row] = [];
  for (let col = 0; col < GRID_COLS; col++) {
    // World coordinates of this cell
    const worldSX = col * CELL_W;
    const worldEX = (col + 1) * CELL_W;
    const worldSY = row * CELL_H;
    const worldEY = (row + 1) * CELL_H;
    
    // Map to image coordinates
    const imgSX = Math.floor(worldSX * scaleX);
    const imgEX = Math.ceil(worldEX * scaleX);
    const imgSY = Math.floor(worldSY * scaleY);
    const imgEY = Math.ceil(worldEY * scaleY);

    let darkCount = 0, total = 0;
    for (let y = imgSY; y < imgEY; y++) {
      for (let x = imgSX; x < imgEX; x++) {
        if (y >= 0 && y < IMG_H && x >= 0 && x < IMG_W) {
          const idx = (y * IMG_W + x) * 4;
          const r = png.data[idx], g = png.data[idx + 1], b = png.data[idx + 2], a = png.data[idx + 3];
          if (a > 64 && (r + g + b) < 300) darkCount++;
          total++;
        }
      }
    }
    grid[row][col] = total > 0 && darkCount / total > 0.3;
    if (grid[row][col]) blocked++; else walkable++;
  }
}

let lines = [];
for (let row = 0; row < GRID_ROWS; row++) {
  let line = "";
  for (let col = 0; col < GRID_COLS; col++) line += grid[row][col] ? "0" : "1";
  lines.push('"' + line + '"');
}
const code = `// Hi-res collision grid (${GRID_COLS}x${GRID_ROWS}, ${CELL_W}px cells, scaled from ${IMG_W}x${IMG_H})
const COLLISION_RAW = [
  ${lines.join(",\n  ")}
];

export const HIRES_COLS = ${GRID_COLS};
export const HIRES_ROWS = ${GRID_ROWS};
export const CELL_SIZE = ${CELL_W};

export function loadCollisionGrid(): boolean[][] {
  return COLLISION_RAW.map(row => row.split("").map(c => c === "1"));
}
`;
fs.writeFileSync("src/game/CollisionData.ts", code);

let output = [];
for (let r = 0; r < GRID_ROWS; r++) {
  let line = String(r).padStart(3) + ": ";
  for (let c = 0; c < GRID_COLS; c++) line += grid[r][c] ? "@" : ".";
  output.push(line);
}
fs.writeFileSync("collision_map.txt", output.join("\n"));
console.log("Done: " + blocked + " blocked, " + walkable + " walkable");
