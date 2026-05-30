const { PNG } = require("pngjs");
const fs = require("fs");

const TILE_SIZE = 32;
const MAP_COLS = 50;
const MAP_ROWS = 40;
const IMG_W = 1536;
const IMG_H = 1024;

const buf = fs.readFileSync("public/sprites/map.png");
const png = PNG.sync.read(buf);

const pixelsPerTileX = IMG_W / MAP_COLS;
const pixelsPerTileY = IMG_H / MAP_ROWS;
const grid = [];

for (let row = 0; row < MAP_ROWS; row++) {
  grid[row] = [];
  for (let col = 0; col < MAP_COLS; col++) {
    const startX = Math.floor(col * pixelsPerTileX);
    const endX = Math.floor((col + 1) * pixelsPerTileX);
    const startY = Math.floor(row * pixelsPerTileY);
    const endY = Math.floor((row + 1) * pixelsPerTileY);
    let redCount = 0, totalCount = 0;
    const samples = 5;
    for (let sy = 0; sy < samples; sy++) {
      for (let sx = 0; sx < samples; sx++) {
        const px = Math.floor(startX + (endX - startX) * sx / (samples - 1));
        const py = Math.floor(startY + (endY - startY) * sy / (samples - 1));
        if (px >= 0 && px < IMG_W && py >= 0 && py < IMG_H) {
          const idx = (py * IMG_W + px) * 4;
          const r = png.data[idx], g = png.data[idx + 1], b = png.data[idx + 2], a = png.data[idx + 3];
          if (a > 128 && r > 180 && g < 100 && b < 100) redCount++;
          totalCount++;
        }
      }
    }
    grid[row][col] = totalCount > 0 && redCount / totalCount > 0.25;
  }
}

// Generate CollisionData.ts
let lines = [];
for (let row = 0; row < MAP_ROWS; row++) {
  let line = "";
  for (let col = 0; col < MAP_COLS; col++) line += grid[row][col] ? "0" : "1";
  lines.push('"' + line + '"');
}
let code = "const COLLISION_RAW = [\n  " + lines.join(",\n  ") + "\n];\n\nexport function loadCollisionGrid(): boolean[][] {\n  return COLLISION_RAW.map(row => row.split('').map(c => c === '1'));\n}\n";
fs.writeFileSync("src/game/CollisionData.ts", code);

// Visual map
let output = [];
output.push("    " + Array.from({length:25}, (_,c) => String(c).padStart(1)).join("") + " " + Array.from({length:25}, (_,c) => String(c+25).padStart(1)).join(""));
for (let r = 0; r < 40; r++) {
  let line = String(r).padStart(2) + ": ";
  for (let c = 0; c < 50; c++) line += grid[r][c] ? "#" : "@";
  output.push(line + " " + String(r));
}
output.push("\n--- BLOCKED PER ROW ---");
for (let r = 0; r < 40; r++) {
  let ranges = [], start = -1;
  for (let c = 0; c < 50; c++) {
    if (grid[r][c] && start === -1) start = c;
    if (!grid[r][c] && start !== -1) { ranges.push(start === c-1 ? String(start) : start + "-" + (c-1)); start = -1; }
  }
  if (start !== -1) ranges.push(start === 49 ? "49" : start + "-49");
  if (ranges.length > 0) output.push("  row " + String(r).padStart(2) + ": [" + ranges.join("], [") + "]");
}
fs.writeFileSync("collision_map.txt", output.join("\n"));

let blocked = 0;
for (let r = 0; r < 40; r++) for (let c = 0; c < 50; c++) if (grid[r][c]) blocked++;
console.log("Done:", blocked, "blocked");
